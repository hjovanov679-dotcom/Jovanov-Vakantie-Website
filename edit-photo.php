<?php
$data = json_decode(file_get_contents('php://input'), true);

$photo_id = $data['photo_id'];
$action = $data['action'];

function editPhoto($photo_id, $action) {
    $db_host = getenv('DB_HOST');
    $db_user = getenv('DB_USER');
    $db_password = getenv('DB_PASSWORD');
    $db_name = getenv('DB_NAME');
    $db_port = getenv('DB_PORT');


    $dsn = "pgsql:host=$db_host;port=$db_port;dbname=$db_name;user=$db_user;password=$db_password";

    $db = new PDO($dsn, $db_user, $db_password);

    // Getting to know if favorite is true or false
    $db_favorite_stmt = $db->prepare('SELECT favorite FROM photos WHERE id = :id');
    $db_favorite_stmt->execute(['id' => $photo_id]);
    $current_favorite = $db_favorite_stmt->fetchColumn();

    if ($action === 'favorite') {
        $stmt = $db->prepare('UPDATE photos SET favorite = :favorite WHERE id = :id');
        $stmt->execute(['favorite' => !$current_favorite, 'id' => $photo_id]);
    }
    if ($action === 'delete') {
        $stmt = $db->prepare('DELETE FROM photos WHERE id = :id');
        $stmt->execute(['id' => $photo_id]);
    }
    
    if ($stmt->rowcount() === 0) {
        return json_encode(['success' => false]);
    }
    return json_encode(['success' => true]);
}

if ($photo_id && $action) {
    echo editPhoto($photo_id, $action);
} else {
    echo json_encode(['success' => false]);
    throw new Exception('Invalid input');
}
