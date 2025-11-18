<?php
include "conexion.php";
$conn = getConn();

header('Content-Type: application/json');

$ven_ide = isset($_POST["ven_ide"]) ? intval($_POST["ven_ide"]) : 0;
$ven_ser = isset($_POST["ven_ser"]) ? $_POST["ven_ser"] : '';
$ven_num = isset($_POST["ven_num"]) ? $_POST["ven_num"] : '';
$ven_cli = isset($_POST["ven_cli"]) ? $_POST["ven_cli"] : '';
$ven_mon = isset($_POST["ven_mon"]) ? floatval($_POST["ven_mon"]) : 0.00;

try {
    if ($ven_ide <= 0) {
        // insertar
        $res = pg_query_params($conn,
            "INSERT INTO prueba.venta (ven_ser, ven_num, ven_cli, ven_mon) VALUES ($1,$2,$3,$4) RETURNING ven_ide",
            array($ven_ser, $ven_num, $ven_cli, $ven_mon)
        );
        if ($res) {
            $row = pg_fetch_assoc($res);
            echo json_encode(["success" => true, "ven_ide" => intval($row['ven_ide'])]);
            exit;
        } else {
            echo json_encode(["success" => false, "error" => "Error al insertar venta"]);
            exit;
        }
    } else {
        // actualizar
        $res = pg_query_params($conn,
            "UPDATE prueba.venta SET ven_ser=$1, ven_num=$2, ven_cli=$3, ven_mon=$4 WHERE ven_ide=$5",
            array($ven_ser, $ven_num, $ven_cli, $ven_mon, $ven_ide)
        );
        echo json_encode(["success" => ($res ? true : false), "ven_ide" => $ven_ide]);
        exit;
    }
} catch (Exception $e) {
    echo json_encode(["success"=>false, "error"=>$e->getMessage()]);
    exit;
}
?>
