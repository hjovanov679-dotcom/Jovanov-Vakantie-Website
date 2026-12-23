<?php
$photoData = json_decode(file_get_contents("php://input"), true);

$caption = $photoData['caption'] ?? "";
$location = $photoData['location'] ?? "";
$activity = $photoData['activity'] ?? "";
$date = $photoData['date'] ?? "";

