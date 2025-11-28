<?php
$host = "localhost";
$user = "root";
$pass = "";          // se o seu MySQL tiver senha, coloque aqui
$db   = "utililar";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
  die("Erro na conexão: " . $conn->connect_error);
}
?>
