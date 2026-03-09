/**
 * State Management
 * Simple Store with Pub/Sub
 */
class State {
    constructor() {
        this.data = {
            activeRoom: null,      // Full Room Object
            activeSurface: 'floor', // 'floor' | 'wall'

            // Tile Configuration per surface
            surfaceConfig: {
                floor: {
                    tile: null, // Tile Object
                    scale: 1.0,
                    rotation: 0,
                    pattern: 'grid',
                    groutWidth: 1,
                    groutColor: '#cccccc'
                },
                wall: {
                    tile: null,
                    scale: 1.0,
                    rotation: 0,
                    pattern: 'grid',
                    groutWidth: 1,
                    groutColor: '#cccccc'
                }
            },

            // View State
            transform: {
                x: 0,
                y: 0,
                scale: 1
            },

            isLoading: false
        };

        this.listeners = [];
    }

    get(key) {
        return this.data[key];
    }

    // Get config for current active surface
    getActiveConfig() {
        return this.data.surfaceConfig[this.data.activeSurface];
    }

    set(key, value) {
        this.data[key] = value;
        this.notify(key, value);
    }

    updateSurfaceConfig(key, value) {
        const surface = this.data.activeSurface;
        this.data.surfaceConfig[surface][key] = value;
        this.notify('configChanged', { surface, key, value });
    }

    subscribe(callback) {
        this.listeners.push(callback);
    }

    notify(key, value) {
        this.listeners.forEach(cb => cb(key, value));
    }
}

const appState = new State();
