/**
 * Interaction Handler
 */
class Interaction {
    constructor(renderer) {
        this.renderer = renderer;
        this.setupSidebar();
        this.setupControls();
        this.setupCanvas();
    }

    setupSidebar() {
        // Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.target.dataset.tab;

                // Active Class
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Show Panel
                document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
                document.getElementById(`panel-${target}`).classList.add('active');
            });
        });

        // Room Category Filter
        document.getElementById('room-category').addEventListener('change', (e) => {
            appState.notify('categoryChanged', e.target.value);
        });

        // Tile Upload
        document.getElementById('tile-upload').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const url = URL.createObjectURL(file);
                // Add to Tiles Data
                const newTile = {
                    id: 'custom_' + Date.now(),
                    name: file.name,
                    url: url,
                    category: 'custom'
                };
                TILES_DATA.unshift(newTile);
                appState.notify('tilesUpdated', null);
            }
        });

        // Reset
        document.getElementById('reset-btn').addEventListener('click', () => {
            // Reload page or reset state
            window.location.reload();
        });

        // Export
        document.getElementById('export-btn').addEventListener('click', () => {
            const link = document.createElement('a');
            link.download = 'my-room-design.png';
            link.href = this.renderer.canvas.toDataURL();
            link.click();
        });
    }

    setupControls() {
        // Surface Toggles
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const surface = e.target.dataset.surface;
                appState.set('activeSurface', surface);

                // Update UI state
                document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Update controls to match this surface's config
                this.syncControls();
            });
        });

        // Sliders & Selects
        const bindInput = (id, key, isFloat = false) => {
            document.getElementById(id).addEventListener('input', (e) => {
                const val = isFloat ? parseFloat(e.target.value) : e.target.value;
                appState.updateSurfaceConfig(key, val);
                this.renderer.render();
            });
        };

        bindInput('scale-slider', 'scale', true);
        bindInput('rotate-slider', 'rotation', true);
        bindInput('grout-slider', 'groutWidth', true);
        bindInput('grout-color', 'groutColor', false);
        bindInput('pattern-select', 'pattern', false);
    }

    syncControls() {
        const config = appState.getActiveConfig();
        if (!config) return;

        document.getElementById('scale-slider').value = config.scale;
        document.getElementById('rotate-slider').value = config.rotation;
        document.getElementById('grout-slider').value = config.groutWidth;
        document.getElementById('grout-color').value = config.groutColor;
        document.getElementById('pattern-select').value = config.pattern;
    }

    setupCanvas() {
        const canvas = this.renderer.canvas;
        let isDragging = false;
        let lastX, lastY;

        window.addEventListener('mousemove', (e) => {
            if (isDragging) {
                const dx = e.clientX - lastX;
                const dy = e.clientY - lastY;

                // Determine if this was a significant drag
                if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
                    this.isClick = false;
                }

                const transform = appState.get('transform');
                transform.x += dx;
                transform.y += dy;

                lastX = e.clientX;
                lastY = e.clientY;

                this.renderer.render();
            }
        });

        canvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            this.isClick = true; // Assume click until moved
            lastX = e.clientX;
            lastY = e.clientY;
        });

        window.addEventListener('mouseup', (e) => {
            if (isDragging && this.isClick) {
                // It was a click!
                const surface = this.renderer.getSurfaceAt(e.clientX, e.clientY);
                if (surface) {
                    appState.set('activeSurface', surface);

                    // Update UI Buttons
                    document.querySelectorAll('.toggle-btn').forEach(btn => {
                        if (btn.dataset.surface === surface) {
                            btn.classList.add('active');
                        } else {
                            btn.classList.remove('active');
                        }
                    });

                    this.syncControls();
                }
            }
            isDragging = false;
        });

        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const transform = appState.get('transform');
            const zoomSpeed = 0.1;

            if (e.deltaY < 0) {
                transform.scale *= (1 + zoomSpeed);
            } else {
                transform.scale *= (1 - zoomSpeed);
            }

            this.renderer.render();
        });
    }
}
