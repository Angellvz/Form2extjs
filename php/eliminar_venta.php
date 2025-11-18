<?php
include "conexion.php";
$conn = getConn();

header('Content-Type: application/json');

$ven_ide = isset($_POST['ven_ide']) ? intval($_POST['ven_ide']) : 0;
if ($ven_ide <= 0) {
    echo json_encode(["success"=>false, "error"=>"ven_ide no valido"]);
    exit;
}

pg_query($conn, "BEGIN");

// cambia estado de los detalles asociadas a la venta seleccionada a 1
$res1 = pg_query_params(
    $conn,
    "UPDATE prueba.venta_detalle SET est_ado = 1 WHERE ven_ide = $1",
    array($ven_ide)
);

//elimina la venta
$res2 = pg_query_params(
    $conn,
    "DELETE FROM prueba.venta WHERE ven_ide = $1",
    array($ven_ide)
);

// Validamos que ambas operaciones fueron correctas
if ($res1 && $res2) {
    pg_query($conn, "COMMIT");
    echo json_encode(["success" => true]);
} else {
    pg_query($conn, "ROLLBACK");
    echo json_encode([
        "success" => false,
        "error" => "No se pudo eliminar la venta o actualizar los detalles"
    ]);
}
?>
