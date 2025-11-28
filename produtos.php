<?php
  include __DIR__ . '/conexao.php';
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>UtiliLar - Produtos</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<body>

  <!-- TOPBAR -->
  <div class="topbar">
    <div class="container topbar-content">
      <span>Fale conosco: (11) 99999-9999 • WhatsApp: (11) 99999-9999</span>
      <span class="topbar-links">
        <a href="#">Minha conta</a>
        <a href="#">Meus pedidos</a>
      </span>
    </div>
  </div>

  <!-- HEADER -->
  <header class="header">
    <div class="container header-content">
      <div class="logo-area">
        <div class="logo-icon">
  <img src="img/logo.jpg" alt="UtiliLar" class="logo-img">
</div>
        <div class="logo-texts">
          <a href="index.html" class="logo-title">UTILILAR</a>
          <span class="logo-subtitle">Utilidades em geral para sua casa</span>
        </div>
      </div>

      <nav class="nav">
        <a href="index.html" class="nav-link">Início</a>
        <a href="produtos.php" class="nav-link active">Produtos</a>
        <a href="carrinho.html" class="nav-link">Carrinho</a>
        <a href="sobre.html" class="nav-link">Sobre</a>
        <a href="scrum.html" class="nav-link">Scrum</a>
        <a href="contato.html" class="nav-link">Contato</a>
      </nav>

      <div class="header-actions">
        <a href="carrinho.html" class="cart-link">
          Meu carrinho <span class="cart-count">0</span>
        </a>
      </div>
    </div>
  </header>

  <!-- CONTEÚDO PRINCIPAL -->
  <main class="section section-products">
    <div class="container">

      <div class="section-header">
        <div>
          <h2>Produtos</h2>
          <p>Filtre e encontre o que você precisa para o dia a dia.</p>
        </div>
      </div>

      <!-- BARRA DE BUSCA + FILTROS -->
      <div class="products-filters">
  <input
    type="text"
    id="searchInput"
    class="search-input"
    placeholder="Buscar por nome do produto..."
  />

  <div class="filter-chips">
    <button class="chip chip-dark chip-active" data-filter="all">Todos</button>
    <button class="chip" data-filter="cozinha">Cozinha</button>
    <button class="chip" data-filter="limpeza">Limpeza</button>
    <button class="chip" data-filter="organizacao">Organização</button>
  </div>
</div>
      <!-- LISTA DE PRODUTOS -->
      <div class="products-grid" id="productList">
        <?php
          $sql = "SELECT p.id_produto, p.nome, p.descricao, p.preco, p.imagem, c.nome AS categoria
                  FROM produto p
                  JOIN categoria c ON c.id_categoria = p.categoria_id
                  WHERE p.ativo = 1";
          $result = $conn->query($sql);

          if ($result && $result->num_rows > 0) {
            while ($row = $result->fetch_assoc()) {

              // categoria para o data-category
              $catData = strtolower($row['categoria']);   // cozinha, limpeza, organização
              $catData = str_replace('ç', 'c', $catData); // organização -> organizacao
              $catData = str_replace('ã', 'a', $catData);

              // imagem (padrão se estiver vazia)
              $img = !empty($row['imagem']) ? $row['imagem'] : 'sem-imagem.png';
        ?>
          <article
            class="product-card"
            data-id="<?= $row['id_produto']; ?>"
            data-name="<?= htmlspecialchars($row['nome']); ?>"
            data-category="<?= $catData; ?>"
            data-price="<?= number_format($row['preco'], 2, '.', ''); ?>"
            data-img="img/<?= htmlspecialchars($img); ?>"
          >
            <img
              src="img/<?= htmlspecialchars($img); ?>"
              class="product-img"
              alt="<?= htmlspecialchars($row['nome']); ?>"
            />

            <div class="product-header">
              <span class="badge small <?= $catData; ?>">
                <?= htmlspecialchars($row['categoria']); ?>
              </span>
            </div>

            <h3><?= htmlspecialchars($row['nome']); ?></h3>
            <p><?= htmlspecialchars($row['descricao']); ?></p>

            <div class="product-footer">
              <span class="price">
                R$ <?= number_format($row['preco'], 2, ',', '.'); ?>
              </span>
              <button class="btn btn-small btn-add-cart">Adicionar</button>
            </div>
          </article>
        <?php
            }
          } else {
            echo "<p>Nenhum produto cadastrado.</p>";
          }

          $conn->close();
        ?>
      </div>

    </div>
  </main>

  <!-- RODAPÉ -->
  <footer class="footer">
    <div class="container footer-content">
      <p>© 2025 UtiliLar - Utilidades em geral. Todos os direitos reservados.</p>
      <p class="footer-mini">
        Projeto acadêmico desenvolvido para estudo de HTML, CSS, JavaScript e Banco de Dados.
      </p>
    </div>
  </footer>

  <script src="js/main.js"></script>
</body>
</html>
