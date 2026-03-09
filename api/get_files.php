<?php
header('Content-Type: application/json');

// Get category from request (e.g., 'ring', 'glasses')
$category = isset($_GET['category']) ? $_GET['category'] : '';
$subtype = isset($_GET['subtype']) ? $_GET['subtype'] : '';

// Validate category to prevent directory traversal
$allowed_dirs = ['ring', 'glasses', 'glasses/3d', 'earning', 'nackless', 'necklace', 'bracelet', 'furniture', 'watches'];
if (!in_array($category, $allowed_dirs)) {
    echo json_encode([]);
    exit;
}

// Handle furniture with subtypes
if ($category === 'furniture') {
    // Sanitize subtype - only allow alphanumeric and underscore
    $subtype = preg_replace('/[^a-zA-Z0-9_]/', '', $subtype);
    if (empty($subtype)) {
        $subtype = 'chair'; // default
    }
    $dir = "object/furniture/" . $subtype;
} else {
    $dir = "object/" . $category;
}

$files = [];

if (is_dir($dir)) {
    // Scan directory
    $scanned = scandir($dir);

    foreach ($scanned as $file) {
        if ($file === '.' || $file === '..')
            continue;

        $path = $dir . "/" . $file;

        if (is_dir($path)) {
            // Check if it's a multi-image asset (has front.png)
            if (file_exists($path . "/front.png")) {
                $files[] = $path; // Return the folder path
            }
        } else {
            // Filter for images
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            if (in_array($ext, ['png', 'jpg', 'jpeg'])) {
                $files[] = $path;
            }
        }
    }
}

echo json_encode($files);
?>
