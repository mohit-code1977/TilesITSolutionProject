<?php
/**
 * Returns a JSON list of tile images for the 3D floor visualizer.
 * Scans the "tiles" folder (sibling to api/) for jpg, jpeg, png, gif, webp.
 */
header('Content-Type: application/json');

$baseDir = dirname(__DIR__);
$tilesDir = $baseDir . DIRECTORY_SEPARATOR . 'tiles';
$webPath = 'tiles/';

$tiles = [];
$allowed = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

if (is_dir($tilesDir)) {
    $files = scandir($tilesDir);
    foreach ($files as $file) {
        if ($file === '.' || $file === '..') continue;
        $path = $tilesDir . DIRECTORY_SEPARATOR . $file;
        if (!is_file($path)) continue;
        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        if (!in_array($ext, $allowed, true)) continue;

        $webUrl = $webPath . rawurlencode($file);
        $name = pathinfo($file, PATHINFO_FILENAME);
        $name = preg_replace('/[-_]+/', ' ', $name);
        $name = ucwords($name);

        // Default dimensions; optional: use getimagesize() for real dimensions
        $width = 512;
        $height = 512;
        if (function_exists('getimagesize')) {
            $info = @getimagesize($path);
            if ($info && isset($info[0], $info[1])) {
                $width = (int) $info[0];
                $height = (int) $info[1];
            }
        }
        $aspectRatio = $height > 0 ? $width / $height : 1;
        $isSquare = abs($aspectRatio - 1) < 0.05;

        $tiles[] = [
            'filename' => $file,
            'path' => $webUrl,
            'name' => $name,
            'width' => $width,
            'height' => $height,
            'isSquare' => $isSquare,
            'aspectRatio' => round($aspectRatio, 4)
        ];
    }
}

echo json_encode([
    'tiles' => $tiles,
    'count' => count($tiles)
]);
