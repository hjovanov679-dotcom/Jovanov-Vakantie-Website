<?php

$file = $_FILES['file'] ?? null;
$caption = $_POST['caption'] ?? "";
$location = $_POST['location'] ?? "";
$activity = $_POST['activity'] ?? "";
$date = $_POST['date'] ?? "";

$photoData = [
    'caption' => $caption,
    'location' => $location,
    'activity' => $activity,
    'taken_at' => $date
];

function uploadPhoto($file) {
    $supabase_url = getenv("SUPABASE_URL");
    $supabase_publishable_key = getenv("SUPABASE_PUBLISHABLE_KEY");
    $supabase_secret_key = getenv("SUPABASE_SECRET_KEY");
    $supabase_bucket = getenv("SUPABASE_BUCKET");

    if (!$supabase_url || !$supabase_publishable_key || !$supabase_secret_key || !$supabase_bucket) {
        http_response_code(500);
        echo json_encode(["error" => "Supabase environment variables are not set properly."]);
        exit;
    }

    if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 5 * 1024 * 1024) {
        http_response_code(400);
        echo json_encode(["error" => "File upload error."]);
        exit;
    }

    $mime = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $mime->file($file['tmp_name']);

    if (!in_array($mimeType, ['image/jpeg', 'image/png', 'image/gif', 'image/webp'])) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid file type."]);
        exit;
    }

    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp'
    ];

    $filename = bin2hex(random_bytes(16)) . '.' . $extensions[$mimeType];

    global $path;
    $path = "originals/" . $filename;

    $endpoint = $supabase_url . "/storage/v1/object/" . $supabase_bucket . "/" . $path;

    //thumbnail photo generation
    function generateThumbnail($file) {
        $image = imagecreatefromstring(
            file_get_contents($file['tmp_name'])
        );

        if ($image === false) {
            throw new RuntimeException("Invalid image.");
        }

        $width = imagesx($image);
        $height = imagesy($image);

        $ratio = min(600 / $width, 600 / $height, 1);

        $newWidth = max(1, round($width * $ratio));
        $newHeight = max(1, round($height * $ratio));

        $thumbnail = imagescale(
            $image,
            $newWidth,
            $newHeight
        );

        if ($thumbnail === false) {
            throw new RuntimeException("Image scaling failed.");
        }

        ob_start();
        $success = imagewebp($thumbnail, null, 75);
        $thumbnailData = ob_get_clean();

        if (!$success || !$thumbnailData) {
            throw new RuntimeException("Thumbnail encoding failed.");
        }

        return $thumbnailData;
    }

    $thumbnailData = generateThumbnail($file);

    $curl = curl_init($endpoint);

        curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => file_get_contents($file['tmp_name']),
        CURLOPT_HTTPHEADER => [
            "apikey: $supabase_secret_key",
            "Content-Type: $mimeType"
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 60
    ]);

    $response = curl_exec($curl);
    $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);

    if ($httpCode !== 200) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to upload file to Supabase."]);
        exit;
    }
    global $path_thumbnail;
    $path_thumbnail = "thumbnails/" . pathinfo($filename, PATHINFO_FILENAME) . ".webp";
    $endpoint_thumbnail = $supabase_url . "/storage/v1/object/" . $supabase_bucket . "/" . $path_thumbnail;

    $curl_thumbnail = curl_init($endpoint_thumbnail);

    curl_setopt_array($curl_thumbnail, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $thumbnailData,
        CURLOPT_HTTPHEADER => [
            "apikey: $supabase_secret_key",
            "Content-Type: image/webp"
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 60
    ]);

    $response_thumbnail = curl_exec($curl_thumbnail);
    $httpCode_thumbnail = curl_getinfo($curl_thumbnail, CURLINFO_HTTP_CODE);
    curl_close($curl_thumbnail);

    if ($httpCode_thumbnail !== 200) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to upload thumbnail to Supabase."]);
        exit;
    }
    global $originalUrl, $thumbnailUrl;
    $originalUrl = $supabase_url . "/storage/v1/object/" . $supabase_bucket . "/originals/" . $filename;
    $thumbnailUrl = $supabase_url . "/storage/v1/object/" . $supabase_bucket . "/thumbnails/" . pathinfo($filename, PATHINFO_FILENAME) . ".webp";
};

function uploadPhotoData(array $photoData) {
    $db_name = getenv("DB_NAME");
    $db_user = getenv("DB_USER");
    $db_password = getenv("DB_PASSWORD");
    $db_host = getenv("DB_HOST");
    $db_port = getenv("DB_PORT");

    if (!$db_name || !$db_user || !$db_password || !$db_host || !$db_port) {
        http_response_code(500);
        echo json_encode(["error" => "Database environment variables are not set properly."]);
        exit;
    }

    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;charset=utf8mb4";

    $db = new PDO($dsn, $db_user, $db_password);

    $stmt = $db->prepare("INSERT INTO photos (caption, location, activity, taken_at, file_path_original, file_path_thumbnail) VALUES (:caption, :location, :activity, :taken_at, :file_path_original, :file_path_thumbnail)");

    $stmt->execute([
        'caption' => $photoData['caption'],
        'location' => $photoData['location'],
        'activity' => $photoData['activity'],
        'taken_at' => $photoData['taken_at'],
        'file_path_original' => $path,
        'file_path_thumbnail' => $path_thumbnail
    ]);

    return json_encode(['ok' => true]);
};

if ($photoData) {
    $uploadResult = uploadPhoto($file);
    $photoData['filename'] = $uploadResult[0];
    echo uploadPhotoData($photoData);
}
