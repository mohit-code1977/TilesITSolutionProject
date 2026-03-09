/**
 * Renderer Class
 * Handles Canvas 2D Rendering
 */
class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');

        // Layers
        this.baseImage = null;
        this.masks = {};   // { floor: img, wall: img }
        this.patterns = {}; // { floor: canvas, wall: canvas } - Cached patterns

        // Dimensions
        this.width = 0;
        this.height = 0;

        // Bind methods
        this.render = this.render.bind(this);
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const parent = this.canvas.parentElement;
        this.width = parent.clientWidth;
        this.height = parent.clientHeight;

        // Handle High DPI
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.width * dpr;
        this.canvas.height = this.height * dpr;
        this.ctx.scale(dpr, dpr);

        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;

        this.render();
    }

    async loadRoom(room) {
        // Use placeholders if real assets are missing options
        const baseSrc = room.isPlaceholder
            ? Utils.createPlaceholderRoom(800, 600)
            : room.image;

        const floorMaskSrc = room.isPlaceholder
            ? Utils.createPlaceholderMask(800, 600, 'floor')
            : room.masks.floor;

        const wallMaskSrc = room.isPlaceholder
            ? Utils.createPlaceholderMask(800, 600, 'wall')
            : room.masks.wall;

        try {
            console.log(`[Renderer] Loading Room: ${room.name}`);
            this.baseImage = await Utils.loadImage(baseSrc);

            // Load and Process Masks (Convert B/W to Alpha if needed)
            const floorImg = await Utils.loadImage(floorMaskSrc);
            this.masks.floor = this.processMask(floorImg);

            const wallImg = await Utils.loadImage(wallMaskSrc);
            this.masks.wall = this.processMask(wallImg);

            console.log('[Renderer] Assets Loaded. Rendering...');
            this.render();
        } catch (e) {
            console.error('[Renderer] Failed to load room assets:', e);
        }
    }

    /**
     * Converts a loaded image to a valid Alpha Mask
     * If the image is fully opaque (JPEG/B&W PNG), converts Dark areas to Transparent.
     */
    processMask(img) {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');

        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        let hasTransparency = false;

        // 1. Check for existing transparency
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 255) {
                hasTransparency = true;
                break;
            }
        }

        // 2. If opaque, convert Black -> Transparent (Magic Wand)
        if (!hasTransparency) {
            console.log('[Renderer] Opaque mask detected. Converting Black to Transparent.');
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                // Luminance check (Black/Dark Grey becomes transparent)
                if (r < 20 && g < 20 && b < 20) {
                    data[i + 3] = 0; // Alpha = 0
                }
            }
            ctx.putImageData(imageData, 0, 0);
        }

        return canvas; // Return the canvas as the mask
    }

    render() {
        if (!this.baseImage) return;

        const state = appState.get('transform'); // Pan/Zoom state

        // Clear
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.ctx.save();

        // Apply Pan/Zoom
        this.ctx.translate(state.x, state.y);
        this.ctx.scale(state.scale, state.scale);

        // 1. Draw Base Room
        const imgRatio = this.baseImage.width / this.baseImage.height;
        const canvasRatio = this.width / this.height;

        let drawW, drawH, drawX, drawY;

        if (imgRatio > canvasRatio) {
            drawW = this.width;
            drawH = this.width / imgRatio;
            drawX = 0;
            drawY = (this.height - drawH) / 2;
        } else {
            drawH = this.height;
            drawW = this.height * imgRatio;
            drawY = 0;
            drawX = (this.width - drawW) / 2;
        }

        // Save draw rect for masking
        this.drawRect = { x: drawX, y: drawY, w: drawW, h: drawH };

        this.ctx.drawImage(this.baseImage, drawX, drawY, drawW, drawH);

        // 2. Render Surfaces (Floor/Wall)
        this.renderSurface('floor');
        this.renderSurface('wall');

        this.ctx.restore();
    }

    /**
     * Get the surface name at the given screen coordinates
     * @param {number} screenX 
     * @param {number} screenY 
     */
    getSurfaceAt(screenX, screenY) {
        // 1. Convert Screen Coords to Canvas Coords
        const rect = this.canvas.getBoundingClientRect();
        const cx = screenX - rect.left;
        const cy = screenY - rect.top;

        // 2. Convert to Image Space (Reverse Transform)
        const state = appState.get('transform');
        // Canvas Coord = (Image Coord * Scale) + Translate
        // Image Coord = (Canvas Coord - Translate) / Scale

        // However, we draw the image at this.drawRect (drawX, drawY) relative to the *transformed origin*?
        // No, in render(): 
        // ctx.translate(state.x, state.y);
        // ctx.scale(state.scale...);
        // ctx.drawImage(..., drawX, drawY, ...);

        // So Point in Transformed Space = (cx - state.x) / state.scale
        const tx = (cx - state.x) / state.scale;
        const ty = (cy - state.y) / state.scale;

        // Now, is tx, ty inside the drawRect?
        const { x, y, w, h } = this.drawRect;

        if (tx < x || tx > x + w || ty < y || ty > y + h) {
            return null; // Outside image
        }

        // 3. Map to Mask Coordinates (Percentage of full image)
        // tx, ty are in "Scaled Image Space" relative to the drawRect
        const relX = tx - x; // 0 to w
        const relY = ty - y; // 0 to h

        // Mask Image is native size (e.g. 1920x1080). 
        // w, h is the drawn size (e.g. 800x600).
        // We need to sample the mask image at (relX/w * maskWidth, relY/h * maskHeight)

        const checkMask = (mask) => {
            if (!mask) return false;

            // We can't easily read pixels from an Image element directly without a canvas.
            // But we have processed masks as Canvases in processMask! 
            // So mask IS a canvas.

            const mx = Math.floor((relX / w) * mask.width);
            const my = Math.floor((relY / h) * mask.height);

            const ctx = mask.getContext('2d');
            const p = ctx.getImageData(mx, my, 1, 1).data;
            return p[3] > 0; // Alpha > 0
        };

        if (checkMask(this.masks.floor)) return 'floor';
        if (checkMask(this.masks.wall)) return 'wall';

        return null;
    }

    renderSurface(surfaceName) {
        const config = appState.data.surfaceConfig[surfaceName];
        if (!config.tile) return; // No tile selected

        const mask = this.masks[surfaceName];
        if (!mask) return;

        // Create a temporary canvas for this layer
        const layerCanvas = document.createElement('canvas');
        layerCanvas.width = this.width;
        layerCanvas.height = this.height;
        const lCtx = layerCanvas.getContext('2d');

        const { x, y, w, h } = this.drawRect;

        // A. Draw Mask
        lCtx.drawImage(mask, x, y, w, h);

        // B. Composite Mode: Source-In
        lCtx.globalCompositeOperation = 'source-in';

        // C. Draw Pattern
        const pattern = this.generatePattern(config);
        if (pattern) {
            const pat = lCtx.createPattern(pattern, 'repeat');

            // Align pattern to the image origin (x,y) so it moves with the room
            const matrix = new DOMMatrix();
            matrix.translateSelf(x, y);

            // Apply User Rotation (if supported by browser)
            if (config.rotation) {
                // Rotate around the center of the drawing area? Or 0,0?
                // Usually tiles rotate around an origin. 
                // Let's just rotate.
                matrix.rotateSelf(config.rotation);
            }

            if (pat.setTransform) {
                pat.setTransform(matrix);
            }

            lCtx.fillStyle = pat;
            lCtx.fillRect(0, 0, this.width, this.height);
        }

        // D. Draw Layer to Main Canvas
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'multiply'; // Blends with base layer shadows
        this.ctx.drawImage(layerCanvas, 0, 0);
        this.ctx.restore();
    }

    generatePattern(config) {
        if (!config.tile || !config.tile.img) return null;

        const img = config.tile.img;
        const scale = config.scale * 0.5; // Base Scale adjustment
        const w = img.width * scale;
        const h = img.height * scale;

        // Offscreen canvas for single pattern cell
        const pCanvas = document.createElement('canvas');
        const pCtx = pCanvas.getContext('2d');

        // Handle Layouts
        if (config.pattern === 'grid') {
            pCanvas.width = w + config.groutWidth;
            pCanvas.height = h + config.groutWidth;

            pCtx.fillStyle = config.groutColor;
            pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);

            pCtx.drawImage(img, 0, 0, w, h);
        }
        else if (config.pattern === 'brick') {
            pCanvas.width = (w + config.groutWidth) * 2; // Needs 2 tiles width to loop
            pCanvas.height = h + config.groutWidth;

            pCtx.fillStyle = config.groutColor;
            pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);

            // Tile 1
            pCtx.drawImage(img, 0, 0, w, h);
            // Tile 2 (Offset)
            pCtx.drawImage(img, w + config.groutWidth + (w / 2), 0, w, h); // Wait, brick is usually row offset
            // Actually for 'repeat' pattern, we need a tileable block.
            // Standard Brick:
            // [ A ][ A ]
            //   [ A ][ A ]
            // This requires a block of width W and Height 2H? Or 2W and H?
            // Let's do a 50% X offset on every other row.
            // Simplest repeating unit is 2 Rows high.
            pCanvas.width = w + config.groutWidth;
            pCanvas.height = (h + config.groutWidth) * 2;

            pCtx.fillStyle = config.groutColor;
            pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);

            // Row 1
            pCtx.drawImage(img, 0, 0, w, h);
            // Row 2 (Offset by 50%)
            pCtx.drawImage(img, -w / 2, h + config.groutWidth, w, h);
            pCtx.drawImage(img, w / 2, h + config.groutWidth, w, h);
        }
        else if (config.pattern === 'herringbone') {
            // Complex. For now, fall back to grid for MVP or implement simple rotation
            pCanvas.width = w;
            pCanvas.height = h;
            pCtx.drawImage(img, 0, 0, w, h);
        }
        else if (config.pattern === 'diagonal') {
            // Rotate 45 deg
            // Bounding box grows
            const diag = Math.sqrt(w * w + h * h);
            pCanvas.width = diag;
            pCanvas.height = diag;

            pCtx.translate(diag / 2, diag / 2);
            pCtx.rotate(Math.PI / 4);
            pCtx.drawImage(img, -w / 2, -h / 2, w, h);
        }

        // Apply Rotation (User defined)
        if (config.rotation !== 0) {
            // Rotation of the PATTERN itself is hard with createPattern
            // easier to rotate the Source Tile before pattern generation? 
            // Or rotate the fillRect context?
            // Not implemented for MVP to keep masking simple
        }

        return pCanvas;
    }
}
