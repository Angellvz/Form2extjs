<?php
include "conexion.php";
$conn = getConn();

header('Content-Type: application/json');

$v_d_ide = isset($_POST['v_d_ide']) ? intval($_POST['v_d_ide']) : 0;
$ven_ide = isset($_POST['ven_ide']) ? intval($_POST['ven_ide']) : 0;
$v_d_pro = isset($_POST['v_d_pro']) ? $_POST['v_d_pro'] : '';
$v_d_uni = isset($_POST['v_d_uni']) ? floatval($_POST['v_d_uni']) : 0.00;
$v_d_can = isset($_POST['v_d_can']) ? floatval($_POST['v_d_can']) : 0.00;

$v_d_tot = $v_d_uni * $v_d_can;

if ($ven_ide <= 0) {
    echo json_encode(["success"=>false, "error"=>"ven_ide no valido"]);
    exit;
}

// insertar
if ($v_d_ide <= 0) {
    $sql = "
        INSERT INTO prueba.venta_detalle 
        (ven_ide, v_d_pro, v_d_uni, v_d_can, v_d_tot, est_ado)
        VALUES ($1, $2, $3, $4, $5, 1)
        RETURNING v_d_ide
    ";

    $res = pg_query_params($conn, $sql,
        array($ven_ide, $v_d_pro, $v_d_uni, $v_d_can, $v_d_tot)
    );

    if ($res) {
        $row = pg_fetch_assoc($res);
        echo json_encode(["success"=>true, "v_d_ide"=>$row['v_d_ide']]);
    } else {
        echo json_encode(["success"=>false, "error"=>"Error insertando"]);
    }
    exit;
}

// actualizar
$sql = "
UPDATE prueba.venta_detalle 
SET v_d_pro=$1, v_d_uni=$2, v_d_can=$3, v_d_tot=$4
WHERE v_d_ide=$5
";

$res = pg_query_params($conn, $sql,
    array($v_d_pro, $v_d_uni, $v_d_can, $v_d_tot, $v_d_ide)
);

echo json_encode(["success" => $res ? true : false, "v_d_ide" => $v_d_ide]);
