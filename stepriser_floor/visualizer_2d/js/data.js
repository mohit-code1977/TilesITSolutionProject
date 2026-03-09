/**
 * Mock Data for Tile Visualizer
 * In a real app, this would fetch from an API / MongoDB
 */

const ROOMS_DATA = [
    {
        id: 'room_1',
        category: 'living',
        name: 'Living Room 1',
        image: 'assets/assets/title1.png',
        masks: {
            floor: 'assets/assets/download (1).png', // Assuming matching file size corresponds to mask
            wall: 'assets/assets/download (1).png'  // Reusing mask for now, user can update
        },
        isPlaceholder: false
    },
    {
        id: 'room_2',
        category: 'kitchen',
        name: 'Kitchen / Dining',
        image: 'assets/assets/title2.png',
        masks: {
            floor: 'assets/assets/download.png',
            wall: 'assets/assets/download.png'
        },
        isPlaceholder: false
    }
];

const TILES_DATA = [
    {
        id: 'tile_wood_oak',
        name: 'Oak Wood Plank',
        url: 'https://images.unsplash.com/photo-1543405788-b2586b245e3f?auto=format&fit=crop&w=500&q=80', // Working placeholder
        category: 'wood'
    },
    {
        id: 'tile_marble_white',
        name: 'Carrara Marble',
        url: 'https://images.unsplash.com/photo-1598522784534-8c7159f81254?auto=format&fit=crop&w=500&q=80',
        category: 'marble'
    },
    {
        id: 'tile_concrete',
        name: 'Concrete Grey',
        url: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=500&q=80',
        category: 'concrete'
    },
    {
        id: 'tile_pattern_geo',
        name: 'Geo Pattern',
        url: 'https://images.unsplash.com/photo-1577083288073-40892c0860a4?auto=format&fit=crop&w=500&q=80',
        category: 'pattern'
    }
];

const APP_CONSTANTS = {
    DEFAULT_SCALE: 1.0,
    DEFAULT_ROTATION: 0,
    DEFAULT_GROUT: 1, // px
    CANVAS_PADDING: 40
};
