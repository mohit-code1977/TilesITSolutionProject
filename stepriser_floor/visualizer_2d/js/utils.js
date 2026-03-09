/**
 * Utility Functions
 */

const Utils = {
    /**
     * Loads an image and returns a Promise
     * @param {string} url 
     * @returns {Promise<HTMLImageElement>}
     */
    loadImage: (url) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.onload = () => resolve(img);
            img.onerror = (e) => reject(`Failed to load image: ${url}`);
            img.src = url;
        });
    },

    /**
     * Debounce function for performance
     */
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Generate Placeholder Image (Base Room)
     * Creates a canvas with a simple room perspective
     */
    createPlaceholderRoom: (width, height, color = '#e0e0e0') => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Background (Wall)
        ctx.fillStyle = '#cccccc';
        ctx.fillRect(0, 0, width, height);

        // Floor
        ctx.fillStyle = '#aaaaaa';
        ctx.beginPath();
        ctx.moveTo(0, height * 0.7);
        ctx.lineTo(width, height * 0.7);
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.fill();

        return canvas.toDataURL();
    },

    /**
     * Generate Placeholder Mask
     * Returns a black/white mask image data URL
     * White = Area to tile
     * @param {string} type 'floor' or 'wall'
     */
    createPlaceholderMask: (width, height, type) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#000000'; // Black (Transparent)
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#ffffff'; // White (Visible Tiles)
        ctx.beginPath();

        if (type === 'floor') {
            ctx.moveTo(0, height * 0.7);
            ctx.lineTo(width, height * 0.7);
            ctx.lineTo(width, height);
            ctx.lineTo(0, height);
        } else if (type === 'wall') {
            ctx.moveTo(0, 0);
            ctx.lineTo(width, 0);
            ctx.lineTo(width, height * 0.7);
            ctx.lineTo(0, height * 0.7);
        }

        ctx.fill();
        return canvas.toDataURL();
    }
};
