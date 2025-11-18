<?php
include "conexion.php";
$conn = getConn();
$v_d_ide = isset($_POST['v_d_ide']) ? intval($_POST['v_d_ide']) : 0;
$res = pg_query_params($conn,
    "UPDATE prueba.venta_detalle SET est_ado = 0 WHERE v_d_ide = $1",
    array($v_d_ide)
);
echo json_encode(["success"=>$res ? true : false]);
