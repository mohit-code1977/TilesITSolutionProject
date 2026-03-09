<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$tilesDir = dirname(__DIR__) . '/tiles';
$tiles = [];

if (is_dir($tilesDir)) {
    $files = scandir($tilesDir);
    
    foreach ($files as $file) {
        $filePath = $tilesDir . '/' . $file;
        $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        
        // Only include image files
        if (in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp']) && is_file($filePath)) {
            $imageInfo = getimagesize($filePath);
            
            if ($imageInfo) {
                $width = $imageInfo[0];
                $height = $imageInfo[1];
                $aspectRatio = $width / $height;
                
                // Generate tile name from filename
                $name = ucwords(str_replace(['_', '-'], ' ', pathinfo($file, PATHINFO_FILENAME)));
                
                $tiles[] = [
                    'filename' => $file,
                    'path' => '../tiles/' . $file,
                    'name' => $name,
                    'width' => $width,
                    'height' => $height,
                    'aspectRatio' => round($aspectRatio, 2),
                    'isSquare' => abs($aspectRatio - 1) < 0.1, // Consider square if ratio is close to 1:1
                    'filesize' => filesize($filePath)
                ];
            }
        }
    }
}

// Sort by filename
usort($tiles, function($a, $b) {
    return strcmp($a['filename'], $b['filename']);
});

echo json_encode(['tiles' => $tiles, 'count' => count($tiles)]);
?>
