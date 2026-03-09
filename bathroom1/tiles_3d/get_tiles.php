<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$baseDir = dirname(__DIR__) . '/tiles';
$tiles = [];

function scanTilesInDir($dir, $category, &$tiles, $baseDir) {
    if (is_dir($dir)) {
        $files = scandir($dir);
        foreach ($files as $file) {
            if ($file === '.' || $file === '..') continue;
            
            $filePath = $dir . '/' . $file;
            if (is_dir($filePath)) continue; // Skip subdirs in recursive call
            
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            
            if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp']) && is_file($filePath)) {
                $imageInfo = getimagesize($filePath);
                if ($imageInfo) {
                    $width = $imageInfo[0];
                    $height = $imageInfo[1];
                    $aspectRatio = $width / $height;
                    $name = ucwords(str_replace(['_', '-'], ' ', pathinfo($file, PATHINFO_FILENAME)));
                    
                    // Path relative to tiles_3d folder, pointing to shared tiles folder
                    $relativePath = '../tiles/' . str_replace($baseDir . '/', '', $filePath);
                    
                    // Use filename as unique key to prevent duplicates if file exists in root and subdir
                    $tiles[$file] = [
                        'filename' => $file,
                        'path' => $relativePath,
                        'name' => $name,
                        'width' => $width,
                        'height' => $height,
                        'aspectRatio' => round($aspectRatio, 2),
                        'isSquare' => abs($aspectRatio - 1) < 0.1,
                        'filesize' => filesize($filePath),
                        'category' => $category
                    ];
                }
            }
        }
    }
}

// Order matters: subdirs first, then root (root will not overwrite if already exist)
scanTilesInDir($baseDir . '/wall', 'wall', $tiles, $baseDir);
scanTilesInDir($baseDir . '/floor', 'floor', $tiles, $baseDir);
scanTilesInDir($baseDir, 'both', $tiles, $baseDir); // Root tiles appear in both wall and floor galleries

$finalTiles = array_values($tiles);

// Sort by name
usort($finalTiles, function($a, $b) {
    return strcmp($a['name'], $b['name']);
});

echo json_encode(['tiles' => $finalTiles, 'count' => count($finalTiles)]);
?>
