// ---------- CARRINHO (LocalStorage) ----------
function loadCart() {
  return JSON.parse(localStorage.getItem("cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartBadge(cart);
}

function updateCartBadge(cartArg) {
  const cart = cartArg || loadCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = count;
  });
}

function filterProducts(category) {
  const productCards = document.querySelectorAll("#productList .product-card");

  productCards.forEach(card => {
    if (category === "all" || card.dataset.category === category) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

function addToCart(id, name, price) {
  const cart = loadCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  saveCart(cart);
  alert(`${name} adicionado ao carrinho!`);
}


// ---------- PÁGINA DE PRODUTOS (busca, filtro, botão adicionar) ----------
function initProductsPage() {
  const searchInput = document.getElementById("searchInput");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const productCards = document.querySelectorAll("#productList .product-card");

  if (!productCards.length) return;

  // Filtro por texto
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const term = searchInput.value.toLowerCase();
      productCards.forEach((card) => {
        const name = card.dataset.name.toLowerCase();
        const match = name.includes(term);
        card.style.display = match ? "block" : "none";
      });
    });
  }

  function initProductsPage() {
  const productListEl = document.getElementById("productList");
  if (!productListEl) return;

  // aqui já deve ter seu renderProducts(products) ou algo parecido
  // ex:
  // renderProducts(products);

  // --- FILTRO PELA URL (?cat=cozinha / limpeza / organizacao) ---
  const urlParams = new URLSearchParams(window.location.search);
  const category = urlParams.get("cat");

  if (category) {
    filterProducts(category);
  }

  // --- DEIXAR O ITEM CERTO DO MENU COMO "ACTIVE" ---
  const navLinks = document.querySelectorAll(".category-nav a[data-cat]");
  navLinks.forEach(link => {
    const cat = link.dataset.cat;
    link.classList.toggle("active", cat === category);
  });
}

  // Filtro por categoria
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.category;
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      productCards.forEach((card) => {
        const cardCat = card.dataset.category;
        if (cat === "all" || cardCat === cat) {
          card.style.display = "block";
        } else {
          card.style.display = "none";
        }
      });
    });
  });

  // Botões "Adicionar" dos cards
  document.querySelectorAll(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation(); // não abrir o modal ao clicar no botão
      const card = btn.closest(".product-card");
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = parseFloat(card.dataset.price);
      addToCart(id, name, price);
    });
  });
}

// ---------- MODAL DE DETALHES DO PRODUTO ----------
function initProductModal() {
  const modal = document.getElementById("productModal");
  if (!modal) return;

  const backdrop = modal.querySelector(".modal-backdrop");
  const closeBtn = modal.querySelector(".modal-close");
  const imgEl = document.getElementById("modalImg");
  const catEl = document.getElementById("modalCategory");
  const nameEl = document.getElementById("modalName");
  const descEl = document.getElementById("modalDescription");
  const priceEl = document.getElementById("modalPrice");
  const addBtn = document.getElementById("modalAddCart");

  let currentProduct = null;

  function openModalFromCard(card) {
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = parseFloat(card.dataset.price);
    const img = card.dataset.img || "";
    const category = card.querySelector(".badge.small")?.textContent || "";
    const description = card.querySelector("p")?.textContent || "";

    currentProduct = { id, name, price };

    imgEl.src = img;
    imgEl.alt = name;
    catEl.textContent = category;
    nameEl.textContent = name;
    descEl.textContent = description;
    priceEl.textContent = `R$ ${price.toFixed(2).replace(".", ",")}`;

    modal.classList.remove("hidden");
  }

  function closeModal() {
    modal.classList.add("hidden");
  }

  backdrop.addEventListener("click", closeModal);
  closeBtn.addEventListener("click", closeModal);
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") closeModal();
  });

  addBtn.addEventListener("click", () => {
    if (!currentProduct) return;
    addToCart(currentProduct.id, currentProduct.name, currentProduct.price);
  });

  // clique nos cards (exceto no botão "Adicionar")
  document.querySelectorAll("#productList .product-card").forEach((card) => {
    card.addEventListener("click", (ev) => {
      if (ev.target.closest(".btn-add-cart")) return;
      openModalFromCard(card);
    });
  });
}

// ---------- PÁGINA DO CARRINHO ----------
function initCartPage() {
  const container = document.getElementById("cartItems");
  if (!container) return;

  const totalEl = document.getElementById("cartTotal");
  const msgEl = document.getElementById("cartMessage");
  const btnCheckout = document.getElementById("btnCheckout");
  const btnClear = document.getElementById("btnClearCart");

  function renderCart() {
    const cart = loadCart();
    container.innerHTML = "";

    if (cart.length === 0) {
      container.innerHTML = "<p>Seu carrinho está vazio.</p>";
      totalEl.textContent = "R$ 0,00";
      return;
    }

    let total = 0;

    cart.forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "cart-item";

      const info = document.createElement("div");
      info.className = "cart-item-info";
      info.innerHTML = `<strong>${item.name}</strong><span>R$ ${item.price
        .toFixed(2)
        .replace(".", ",")} • Qtd: ${item.qty}</span>`;

      const actions = document.createElement("div");
      actions.className = "cart-item-actions";

      const btnPlus = document.createElement("button");
      btnPlus.textContent = "+";
      btnPlus.className = "btn btn-small";

      const btnMinus = document.createElement("button");
      btnMinus.textContent = "-";
      btnMinus.className = "btn btn-small btn-secondary";

      const btnRemove = document.createElement("button");
      btnRemove.textContent = "Remover";
      btnRemove.className = "btn btn-small btn-secondary";

      btnPlus.addEventListener("click", () => {
        const cart = loadCart();
        cart[index].qty += 1;
        saveCart(cart);
        renderCart();
      });

      btnMinus.addEventListener("click", () => {
        const cart = loadCart();
        if (cart[index].qty > 1) {
          cart[index].qty -= 1;
        } else {
          cart.splice(index, 1);
        }
        saveCart(cart);
        renderCart();
      });

      btnRemove.addEventListener("click", () => {
        const cart = loadCart();
        cart.splice(index, 1);
        saveCart(cart);
        renderCart();
      });

      actions.appendChild(btnPlus);
      actions.appendChild(btnMinus);
      actions.appendChild(btnRemove);

      row.appendChild(info);
      row.appendChild(actions);
      container.appendChild(row);

      total += item.price * item.qty;
    });

    totalEl.textContent = `R$ ${total.toFixed(2).replace(".", ",")}`;
  }

  renderCart();

  if (btnCheckout) {
  btnCheckout.addEventListener("click", () => {
    const cart = loadCart();

    if (cart.length === 0) {
      msgEl.textContent = "Seu carrinho está vazio. Adicione produtos para continuar.";
      msgEl.classList.remove("success");
      return;
    }

    // limpa o carrinho
    localStorage.removeItem("cart");
    updateCartBadge([]);
    renderCart();

    // mensagem de sucesso
    msgEl.textContent = "Compra realizada com sucesso! Obrigado por comprar na UtiliLar.";
    msgEl.classList.add("success");
  });
}

  if (btnClear) {
    btnClear.addEventListener("click", () => {
      localStorage.removeItem("cart");
      updateCartBadge([]);
      renderCart();
      msgEl.textContent = "Carrinho limpo com sucesso.";
    });
  }
}

// filtro automático pela URL (?cat=)
const urlParams = new URLSearchParams(window.location.search);
const cat = urlParams.get("cat");

if (cat) {
  filterProducts(cat);
}
// Pega o carrinho do localStorage
function getCartFromStorage() {
  // tenta alguns nomes comuns de chave
  const raw =
    localStorage.getItem("utililar_cart") ||
    localStorage.getItem("cart") ||
    localStorage.getItem("carrinho");

  return raw ? JSON.parse(raw) : [];
}

// Calcula o total
function calcularTotal(cart) {
  return cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
}

// Função para finalizar compra
async function finalizarCompra() {
  const cart = getCartFromStorage();

  if (!cart.length) {
    alert("Seu carrinho está vazio.");
    return;
  }

  const total = calcularTotal(cart);

  try {
    const response = await fetch("finalizar_compra.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        itens: cart,
        total: total
      })
    });

    // ---------- FILTRO POR CATEGORIA (Cozinha / Limpeza / Organização) ----------
document.addEventListener("DOMContentLoaded", () => {
  const filterButtons = document.querySelectorAll(".filter-chips .chip");
  const productCards = document.querySelectorAll(".product-card");

  if (!filterButtons.length || !productCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filtro = btn.getAttribute("data-filter"); // all, cozinha, limpeza, organizacao

      // troca visual do botão ativo
      filterButtons.forEach((b) => b.classList.remove("chip-active"));
      btn.classList.add("chip-active");

      // mostra/esconde produtos
      productCards.forEach((card) => {
        const categoria = card.getAttribute("data-category"); // cozinha, limpeza, organizacao

        if (filtro === "all" || categoria === filtro) {
          card.style.display = "";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
});

    const data = await response.json();

    if (data.sucesso) {
      // limpa o carrinho
      localStorage.removeItem("utililar_cart");
      localStorage.removeItem("cart");
      localStorage.removeItem("carrinho");

      alert("Compra realizada com sucesso! Número do pedido: " + data.id_pedido);

      // redireciona para home ou página de obrigado
      window.location.href = "index.html";
    } else {
      alert("Erro ao salvar o pedido: " + (data.erro || "tente novamente."));
    }
  } catch (erro) {
    console.error(erro);
    alert("Erro ao comunicar com o servidor. Tente novamente.");
  }
}

// Conecta o botão do carrinho à função
document.addEventListener("DOMContentLoaded", () => {
  const btnFinalizar = document.getElementById("btnFinalizarCompra");
  if (btnFinalizar) {
    btnFinalizar.addEventListener("click", finalizarCompra);
  }
});

// ---------- INICIALIZAÇÃO GERAL ----------
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  initProductsPage();
  initProductModal();
  initCartPage();
});
