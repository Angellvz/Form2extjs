<?php
include "conexion.php";
$conn = getConn();

$ven_ide = isset($_GET['ven_ide']) ? intval($_GET['ven_ide']) : 0;

$res = pg_query_params($conn,
    "SELECT * FROM prueba.venta_detalle WHERE ven_ide = $1 AND est_ado = 1 ORDER BY v_d_ide",
    array($ven_ide)
);

$data = array();
while ($row = pg_fetch_assoc($res)) {
    $data[] = $row;
}

echo json_encode(["data"=>$data]);
?>
