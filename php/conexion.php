<?php
//conexion de la bd
function getConn() {
    static $conn = null;
    if ($conn === null) {
        $host = "localhost";
        $port = "5432";
        $dbname = "prueba";
        $user = "postgres";
        $password = "234567";  
        $conn = pg_connect("host=$host port=$port dbname=$dbname user=$user password=$password");
        if (!$conn) {
            header('Content-Type: application/json');
            echo json_encode(["success" => false, "error" => "No se pudo conectar a la BD"]);
            exit;
        }
    }
    return $conn;
}
?>
