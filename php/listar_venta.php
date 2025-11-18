<?php
include "conexion.php";
$conn = getConn();

header('Content-Type: application/json');

$q = pg_query($conn, "SELECT * FROM prueba.venta ORDER BY ven_ide DESC");

$data = array();
while($row = pg_fetch_assoc($q)){
    $data[] = $row;
}

echo json_encode(array("success"=>true, "data"=>$data));
?>
