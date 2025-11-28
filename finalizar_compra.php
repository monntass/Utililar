<?php
header('Content-Type: application/json; charset=utf-8');

include __DIR__ . '/conexao.php';

// Lê o JSON enviado pelo JavaScript
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

// Verifica se o JSON foi decodificado corretamente
if (!is_array($data)) {
  http_response_code(400);
  echo json_encode([
    'sucesso' => false,
    'erro' => 'JSON inválido recebido.'
  ]);
  exit;
}

// Pega os itens (aceita "itens" ou "items")
$itens = $data['itens'] ?? $data['items'] ?? null;

if ($itens === null || !is_array($itens) || count($itens) === 0) {
  http_response_code(400);
  echo json_encode([
    'sucesso' => false,
    'erro' => 'Carrinho vazio ou dados inválidos.'
  ]);
  exit;
}

// Recalcula o TOTAL no servidor, em vez de confiar no que veio do JS
$total = 0.0;

foreach ($itens as $item) {
  $preco = isset($item['price']) ? floatval($item['price']) : 0;
  // aceita "qty" ou "quantity"
  $quantidade = isset($item['qty'])
    ? intval($item['qty'])
    : (isset($item['quantity']) ? intval($item['quantity']) : 1);

  $total += $preco * $quantidade;
}

// Cliente fixo de teste (já cadastrado)
$cliente_id = 1;

// 1) Insere o PEDIDO
$stmtPedido = $conn->prepare("
  INSERT INTO pedido (cliente_id, data_pedido, valor_total)
  VALUES (?, NOW(), ?)
");
$stmtPedido->bind_param("id", $cliente_id, $total);

if (!$stmtPedido->execute()) {
  echo json_encode([
    'sucesso' => false,
    'erro' => 'Erro ao inserir pedido: ' . $conn->error
  ]);
  exit;
}

$id_pedido = $stmtPedido->insert_id;
$stmtPedido->close();

// 2) Insere os ITENS do pedido
$stmtItem = $conn->prepare("
  INSERT INTO item_pedido (pedido_id, produto_id, quantidade, preco_unitario)
  VALUES (?, ?, ?, ?)
");

foreach ($itens as $item) {
  $produto_id = isset($item['id']) ? intval($item['id']) : 0;
  $preco = isset($item['price']) ? floatval($item['price']) : 0;
  $quantidade = isset($item['qty'])
    ? intval($item['qty'])
    : (isset($item['quantity']) ? intval($item['quantity']) : 1);

  $stmtItem->bind_param("iiid", $id_pedido, $produto_id, $quantidade, $preco);
  $stmtItem->execute();
}

$stmtItem->close();
$conn->close();

// 3) Resposta de sucesso para o JavaScript
echo json_encode([
  'sucesso'   => true,
  'id_pedido' => $id_pedido,
  'total'     => $total
]);
