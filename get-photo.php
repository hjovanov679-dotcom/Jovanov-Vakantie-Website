<?php

$data = json_decode(file_get_contents('php://input'), true);
$db_name = getenv('DB_NAME');
$db_host = getenv('DB_HOST');
$db_user = getenv('DB_USER');
$db_password = getenv('DB_PASSWORD');
$db_port = getenv('DB_PORT');

date_default_timezone_set('Europe/Amsterdam');
global $today;
$today = date('Y-m-d');

function getPhotosSeason($year, $season) {
    global $db_host, $db_port, $db_name, $db_user, $db_password;
    $photos = [];

    if ($season === 'spring') {
        $start_date = "$year-03-21";
        $end_date = "$year-06-20";
    }
    elseif ($season === 'summer') {
        $start_date = "$year-06-21";
        $end_date = "$year-09-22";
    }
    elseif ($season === 'autumn') {
        $start_date = "$year-09-23";
        $end_date = "$year-12-20";
    }
    elseif ($season === 'winter') {
        $start_date = "$year-12-21";
        $end_date = ($year + 1) . "-03-20";
    }

    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";

    try {
        $pdo = new PDO($dsn, $db_user, $db_password);
        $stmt = $pdo->prepare('SELECT * FROM photos WHERE taken_at >= :start_date AND taken_at < :end_date');
        $stmt->execute(['start_date' => $start_date, 'end_date' => $end_date]);
        $photos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($photos as &$photo) {
            $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
            $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
        }
        return $photos;
    } catch (PDOException $e) {
        throw new Exception('Failed to connect to the database: ' . $e->getMessage());
    }
}

function getPhotoActivity($activity) {
    global $db_host, $db_port, $db_name, $db_user, $db_password;
    $photos = [];
    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";

    try {
        $pdo = new PDO($dsn, $db_user, $db_password);
        $stmt = $pdo->prepare('SELECT * FROM photos WHERE activity ILIKE :activity');
        $stmt->execute(['activity' => '%'. $activity . '%']);
        $photos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($photos as &$photo) {
            $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
            $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
        }
        return $photos;
    } catch (PDOException $e) {
    throw new Exception('Failed to connect to the database: ' . $e->getMessage());
    }
}

function getPhotoLocation($location) {
    global $db_host, $db_port, $db_name, $db_user, $db_password;
    $photos = [];
    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";

    try {
        $pdo = new PDO($dsn, $db_user, $db_password);
        $stmt = $pdo->prepare('SELECT * FROM photos WHERE location ILIKE :location');
        $stmt->execute(['location' => '%'. $location . '%']);
        $photos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($photos as &$photo) {
            $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
            $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
        }
        return $photos;
    } catch (PDOException $e) {
        throw new Exception('Failed to connect to the database: ' . $e->getMessage());
    }
}

function getPhotoAll() {
    global $db_host, $db_port, $db_name, $db_user, $db_password;
    $photos = [];
    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";

    try {
        $db = new PDO($dsn, $db_user, $db_password);
        $query = $db->query('SELECT * FROM photos');
        $photos = $query->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        throw new Exception('Failed to connect to the database: ' . $e->getMessage());
    }
    foreach ($photos as &$photo) {
        $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
        $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
    }
    return $photos;
}

function getFavoritePhotos() {
    global $db_host, $db_name, $db_port, $db_password, $db_user;
    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";
    try {
        $db = new PDO($dsn, $db_user, $db_password);
        $favoriteQuery = $db->query("SELECT * FROM photos WHERE favorite = true");
        $photos = $favoriteQuery->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        throw new Exception('Failed to connect to the database: ' . $e->getMessage());
    }
    foreach($photos as &$photo) {
        $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
        $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
    }
    return $photos;
}

function getRandomPhotos() {
    global $db_host, $db_port, $db_name, $db_user, $db_password;
    $photos = [];
    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";
    
    try {
        $db = new PDO($dsn, $db_user, $db_password);
        $query = $db->query('SELECT * FROM photos ORDER BY RANDOM() LIMIT 3;');
        $photos = $query->fetchAll(PDO::FETCH_ASSOC);
    } catch (PDOException $e) {
        throw new Exception('Failed to connect to the database: ' . $e->getMessage());
    }
    foreach ($photos as &$photo) {
        $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
        $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
    }
    return $photos;
}

function generateSignedUrl($filePath, $expiry = 3600) {
    $supabase_url = getenv("SUPABASE_URL");
    $supabase_publishable_key = getenv("SUPABASE_PUBLISHABLE_KEY");
    $supabase_secret_key = getenv("SUPABASE_SECRET_KEY");
    $bucket = getenv("SUPABASE_BUCKET");

    $storage_url = $supabase_url . "/storage/v1";

    $encoded_path = implode('/', array_map('rawurlencode', explode('/', $filePath)));

    $endpoint = $storage_url . "/object/sign/" . rawurlencode($bucket) . "/" . $encoded_path;

    $curl = curl_init($endpoint);

    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POSTFIELDS => json_encode(['expiresIn' => $expiry]),
        CURLOPT_HTTPHEADER => [
            "apikey: $supabase_secret_key",
            "Content-Type: application/json"
        ],

    ]);
    $response = curl_exec($curl);
    curl_close($curl);

    if ($response === false) {
        throw new Exception('Failed to generate signed URL.');
    }
    $data = json_decode($response, true);
    return $storage_url . $data['signedURL'];
}

if (isset($data['year']) && isset($data['season'])) {
    $year = $data['year'];
    $season = $data['season'];
    $photos = getPhotosSeason($year, $season);
    echo json_encode($photos);
}

if (isset($data['activity'])) {
    $activity = $data['activity'];
    $photos = getPhotoActivity($activity);
    echo json_encode($photos);
}

if (isset($data['location'])) {
    $location = $data['location'];
    $photos = getPhotoLocation($location);
    echo json_encode($photos);
}

if (isset($data['all'])) {
    $photos = getPhotoAll();
    echo json_encode($photos);
}

if (isset($data['favorite'])) {
    $photos = getFavoritePhotos();
    echo json_encode($photos);
}

function randomPhotos() {
    global $db_host, $db_port, $db_name, $db_user, $db_password;

    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";
    try {
        $db = new PDO($dsn, $db_user, $db_password);
        $randomQuery = $db->query('SELECT * FROM photos ORDER BY random() LIMIT 3');
        $photos = $randomQuery->fetchAll(PDO::FETCH_ASSOC);
        return $photos;
    } catch (PDOException $e) {
        throw new Exception('Database error: ' . $e->getMessage());
    }
}

function getDailyPhotos($today) {
    global $db_host, $db_port, $db_name, $db_user, $db_password;

    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";
    try {
        $db = new PDO($dsn, $db_user, $db_password);
        $stmt = $db->prepare('SELECT * FROM daily_photos JOIN photos ON daily_photos.photo_id = photos.id WHERE selection_date = :today');
        $stmt->execute(['today' => $today]);
        $photos = $stmt->fetchAll(PDO::FETCH_ASSOC);
        if (empty($photos)) {
            $photos = randomPhotos();
            $stmt = $db->prepare('INSERT INTO daily_photos (photo_id, selection_date) VALUES (:photo_id, :selection_date)');
            foreach ($photos as $photo) {
                $stmt->execute(['photo_id' => $photo['id'], 'selection_date' => $today]);
            }
        }
        foreach ($photos as &$photo) {
            $photo['signed_url_original'] = generateSignedUrl($photo['file_path_original']);
            $photo['signed_url_thumbnail'] = generateSignedUrl($photo['file_path_thumbnail']);
        }
        return $photos;
    } catch (PDOException $e) {
        throw new Exception('Database error: ' . $e->getMessage());
    }
}

if (isset($data['update'])) {
    $today = date('Y-m-d');
    $photos = getDailyPhotos($today);
    echo json_encode($photos);
}
