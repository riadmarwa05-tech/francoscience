<?php
$file = "C:/Users/marwa/Desktop/marwaton/stage/francoscience/backend/database/seeders/DatabaseSeeder.php";
$content = file_get_contents($file);
$content = str_replace("\\->", "$this->", $content);
file_put_contents($file, $content);
echo "Fixed!";