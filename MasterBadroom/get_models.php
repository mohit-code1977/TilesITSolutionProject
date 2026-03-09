<?php
// get_models.php
// Scans the /models/ folder and returns a JSON list of all .glb/.gltf files.
// Place this file in the same directory as bedroom_v17.html.
// The /models/ folder must be a sibling of this file.

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$modelsDir = __DIR__ . '/models';
$models    = [];

if (is_dir($modelsDir)) {
    $files = scandir($modelsDir);

    foreach ($files as $file) {
        if ($file === '.' || $file === '..') continue;

        $filePath = $modelsDir . '/' . $file;
        $ext      = strtolower(pathinfo($file, PATHINFO_EXTENSION));

        // Only GLB / GLTF
        if (!in_array($ext, ['glb', 'gltf']) || !is_file($filePath)) continue;

        $baseName = pathinfo($file, PATHINFO_FILENAME);

        // Human-readable display name (hyphens/underscores → spaces, title-case)
        $name = ucwords(str_replace(['-', '_'], ' ', $baseName));

        // Pick a matching emoji icon based on common model names
        $lower = strtolower($baseName);
        $icon  = '📦'; // default
        if      (strpos($lower, 'bed')      !== false) $icon = '🛏️';
        elseif  (strpos($lower, 'dresser')  !== false) $icon = '🗄️';
        elseif  (strpos($lower, 'mirror')   !== false) $icon = '🪞';
        elseif  (strpos($lower, 'tv')       !== false) $icon = '📺';
        elseif  (strpos($lower, 'sofa')     !== false) $icon = '🛋️';
        elseif  (strpos($lower, 'couch')    !== false) $icon = '🛋️';
        elseif  (strpos($lower, 'wardrobe') !== false) $icon = '🚪';
        elseif  (strpos($lower, 'cabinet')  !== false) $icon = '🚪';
        elseif  (strpos($lower, 'chair')    !== false) $icon = '🪑';
        elseif  (strpos($lower, 'table')    !== false) $icon = '🪑';
        elseif  (strpos($lower, 'lamp')     !== false) $icon = '💡';
        elseif  (strpos($lower, 'plant')    !== false) $icon = '🌿';
        elseif  (strpos($lower, 'rug')      !== false) $icon = '🟫';
        elseif  (strpos($lower, 'fan')      !== false) $icon = '💨';
        elseif  (strpos($lower, 'ac')       !== false) $icon = '❄️';
        elseif  (strpos($lower, 'curtain')  !== false) $icon = '🪟';
        elseif  (strpos($lower, 'window')   !== false) $icon = '🪟';
        elseif  (strpos($lower, 'door')     !== false) $icon = '🚪';

        $models[] = [
            'filename' => $file,
            'path'     => 'models/' . $file,  // relative URL from HTML file
            'name'     => $name,
            'icon'     => $icon,
            'ext'      => $ext,
            'filesize' => filesize($filePath),
        ];
    }
}

// Alphabetical order
usort($models, fn($a, $b) => strcmp($a['filename'], $b['filename']));

echo json_encode([
    'models' => $models,
    'count'  => count($models),
]);
?>
