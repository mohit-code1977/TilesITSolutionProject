/**
 * Main Entry Point
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Renderer
    const renderer = new Renderer('visualizer-canvas');
    renderer.init();

    // 2. Initialize Interaction
    const interaction = new Interaction(renderer);

    // 3. Populate UI Data

    // Render Rooms Grid
    const renderRooms = (category) => {
        const container = document.getElementById('rooms-grid');
        container.innerHTML = '';

        const filtered = category ? ROOMS_DATA.filter(r => r.category === category) : ROOMS_DATA;

        filtered.forEach(room => {
            const div = document.createElement('div');
            div.className = 'grid-item';

            // Use placeholder generator for thumbnail if needed
            const thumbSrc = room.isPlaceholder
                ? Utils.createPlaceholderRoom(300, 200)
                : room.image;

            div.innerHTML = `<img src="${thumbSrc}" alt="${room.name}">`;

            div.addEventListener('click', () => {
                appState.set('activeRoom', room);
                renderer.loadRoom(room);
                document.getElementById('canvas-overlay').classList.add('hidden');
            });

            container.appendChild(div);
        });
    };

    // Render Tiles Grid
    const renderTiles = () => {
        const container = document.getElementById('tiles-grid');
        container.innerHTML = '';

        TILES_DATA.forEach(tile => {
            const div = document.createElement('div');
            div.className = 'grid-item';
            div.innerHTML = `<img src="${tile.url}" alt="${tile.name}">`;

            div.addEventListener('click', async () => {
                // Preload tile image
                const img = await Utils.loadImage(tile.url);
                tile.img = img; // Cache it

                appState.updateSurfaceConfig('tile', tile);
                renderer.render();
            });

            container.appendChild(div);
        });
    };

    // Subscriptions
    appState.subscribe((key, val) => {
        if (key === 'categoryChanged') {
            renderRooms(val);
        }
        if (key === 'tilesUpdated') {
            renderTiles();
        }
    });

    // Initial Load
    renderRooms('living'); // Default category
    renderTiles();

    // Default to first room for demo
    setTimeout(() => {
        if (ROOMS_DATA.length > 0) {
            appState.set('activeRoom', ROOMS_DATA[0]);
            renderer.loadRoom(ROOMS_DATA[0]);
            document.getElementById('canvas-overlay').classList.add('hidden');
        }
    }, 100);
});
