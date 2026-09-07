<?php
$file = "C:/Users/marwa/Desktop/marwaton/stage/francoscience/backend/database/seeders/DatabaseSeeder.php";
$content = file_get_contents($file);
$search = "\\->";
$replace = chr(36) . "this->";
$content = str_replace($search, $replace, $content);
file_put_contents($file, $content);
echo "Fixed!";