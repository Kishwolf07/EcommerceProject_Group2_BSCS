document.addEventListener("DOMContentLoaded", () => {
  const cartContainer = document.querySelector(".cart-items");
  const subtotalEl = document.getElementById("subtotal");
  const totalEl = document.getElementById("total");
  const placeOrderBtn = document.getElementById("placeOrderBtn");
  const deliveryFee = 80;

  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  function renderCart() {
    cartContainer.innerHTML = "";
    let subtotal = 0;

    if (cart.length === 0) {
      cartContainer.innerHTML = `<p class="text-muted text-center">Your cart is empty.</p>`;
      subtotalEl.textContent = "₱0";
      totalEl.textContent = "₱0";
      return;
    }

    cart.forEach((item, index) => {
      subtotal += item.price * item.quantity;

      const itemHTML = `
        <div class="d-flex align-items-center mb-4 border-bottom pb-3">
          <img src="${item.imgSrc}" class="me-3 rounded" width="80" alt="Product">
          <div class="flex-grow-1">
            <h6 class="mb-1">${item.title}</h6>
            <span class="badge bg-light text-dark border">${item.color}, ${item.size}</span>
            <p class="fw-semibold mt-2 mb-0">₱ ${(item.price * item.quantity).toFixed(2)}</p>
          </div>
          <div class="d-flex align-items-center ms-auto">
            <button class="btn btn-outline-secondary btn-sm decrease" data-index="${index}">−</button>
            <span class="mx-2">${item.quantity}</span>
            <button class="btn btn-outline-secondary btn-sm increase" data-index="${index}">+</button>
            <button class="btn btn-link p-0 ms-3 remove-item" data-index="${index}" title="Remove Item">
              <img src="../IMAGES/trash.png" alt="Remove" width="20" height="20">
            </button>
          </div>
        </div>
      `;
      cartContainer.insertAdjacentHTML("beforeend", itemHTML);
    });

    subtotalEl.textContent = `₱ ${subtotal.toFixed(2)}`;
    totalEl.textContent = `₱ ${(subtotal + deliveryFee).toFixed(2)}`;

    // Quantity buttons
    document.querySelectorAll(".increase").forEach(btn =>
      btn.addEventListener("click", e => updateQuantity(e, 1))
    );
    document.querySelectorAll(".decrease").forEach(btn =>
      btn.addEventListener("click", e => updateQuantity(e, -1))
    );

    // Remove buttons
    document.querySelectorAll(".remove-item").forEach(btn =>
      btn.addEventListener("click", e => removeItem(e))
    );
  }

  function updateQuantity(e, change) {
    const index = e.target.dataset.index;
    if (!cart[index]) return;
    cart[index].quantity = Math.max(1, cart[index].quantity + change);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart(); 
  }

  function removeItem(e) {
    const index = e.target.closest(".remove-item").dataset.index;
    if (confirm("Remove this item from your cart?")) {
      cart.splice(index, 1);
      localStorage.setItem("cart", JSON.stringify(cart));
      renderCart();
    }
  }

  placeOrderBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("You don't have any items to checkout yet!");
      return;
    }

    const orderModal = new bootstrap.Modal(document.getElementById("orderSuccessModal"));
    orderModal.show();

    
    cart = [];
    localStorage.removeItem("cart");

    // Update display
    cartContainer.innerHTML = `<p class="text-center text-muted">Your cart is empty.</p>`;
    subtotalEl.textContent = "₱ 0";
    totalEl.textContent = "₱ 0";
    
    const modalEl = document.getElementById("orderSuccessModal");
    modalEl.addEventListener("hidden.bs.modal", () => {
      window.location.href = "../index.html";
    }, { once: true });
  });

  renderCart();
});
