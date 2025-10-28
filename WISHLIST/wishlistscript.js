document.addEventListener("DOMContentLoaded", () => {
  const wishlistContainer = document.getElementById("wishlistContainer");
  const cartCount = document.getElementById("cart-count");
  const alertBox = document.getElementById("cart-alert");

  const modal = document.getElementById("productModal");
  const modalImg = document.getElementById("modal-img");
  const modalTitle = document.getElementById("modal-title");
  const modalPrice = document.getElementById("modal-price");
  const modalDesc = document.getElementById("modal-description");
  const quantityDisplay = document.getElementById("quantity");
  const increaseBtn = document.getElementById("increase");
  const decreaseBtn = document.getElementById("decrease");
  const confirmAddBtn = document.getElementById("confirm-add");

  let currentQty = 1;
  let basePrice = 0;
  let selectedColor = null;
  let selectedSize = null;
  let alertTimeout;

  const showAlert = (message, type = "success") => {
    clearTimeout(alertTimeout);
    alertBox.textContent = message;
    alertBox.style.display = "block";
    alertBox.style.backgroundColor = type === "success" ? "#28a745" : "#ffc107";
    alertBox.style.color = type === "success" ? "#fff" : "#000";
    alertTimeout = setTimeout(() => (alertBox.style.display = "none"), 2000);
  };

  const updateCartCount = () => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = total;
  };

  const loadWishlist = () => {
    wishlistContainer.innerHTML = "";
    const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

    if (wishlist.length === 0) {
      wishlistContainer.innerHTML =
        '<p class="text-center text-muted fs-5">Your wishlist is empty.</p>';
      return;
    }

    wishlist.forEach((item, index) => {
      const col = document.createElement("div");  
      col.className = "wishlist-card-wrapper";

      col.innerHTML = `
        <div class="wishlist-card card text-center">
          <img src="${item.imgSrc}" class="card-img-top" alt="${item.title}">
          <div class="card-body">
            <h5 class="card-title fw-bold">${item.title}</h5>
            <p class="card-text fw-semibold text-dark">₱${item.price}</p>
            <p class="text-secondary small description">${item.desc || "No description available."}</p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-dark move-to-cart" data-index="${index}">Move to Cart</button>
              <button class="btn btn-outline-danger remove-item" data-index="${index}">Remove</button>
            </div>
          </div>
        </div>
      `;
      wishlistContainer.appendChild(col);
    });

    document.querySelectorAll(".move-to-cart").forEach(btn => {
      btn.addEventListener("click", e => {
        const i = e.target.dataset.index;
        const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
        const item = wishlist[i];

        basePrice = parseFloat(item.price);
        modalImg.src = item.imgSrc;
        modalTitle.textContent = item.title;
        modalPrice.textContent = `₱${basePrice.toFixed(2)}`;
        modalDesc.textContent = item.desc || "No description available.";
        currentQty = 1;
        quantityDisplay.textContent = currentQty;
        selectedColor = null;
        selectedSize = null;

        document.querySelectorAll(".btn-group .btn").forEach(b =>
          b.classList.remove("active", "btn-dark")
        );

        new bootstrap.Modal(modal).show();

        confirmAddBtn.onclick = () => {
          if (!selectedColor || !selectedSize)
            return showAlert("Please select color and size!", "warning");

          const cart = JSON.parse(localStorage.getItem("cart")) || [];
          const cartItem = {
            title: item.title,
            price: basePrice,
            quantity: currentQty,
            color: selectedColor,
            size: selectedSize,
            imgSrc: item.imgSrc,
            description: item.desc
          };
          cart.push(cartItem);
          localStorage.setItem("cart", JSON.stringify(cart));

          wishlist.splice(i, 1);
          localStorage.setItem("wishlist", JSON.stringify(wishlist));

          updateCartCount();
          bootstrap.Modal.getInstance(modal).hide();
          showAlert("Moved to cart successfully!");
          loadWishlist();
        };
      });
    });

    document.querySelectorAll(".remove-item").forEach(btn => {
      btn.addEventListener("click", e => {
        const i = e.target.dataset.index;
        const wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

        if (confirm("Are you sure you want to remove this item from wishlist?")) {
          wishlist.splice(i, 1);
          localStorage.setItem("wishlist", JSON.stringify(wishlist));
          showAlert("Item removed from wishlist!", "warning");
          loadWishlist();
        }
      });
    });
  };

  document.querySelectorAll(".modal-body .btn-group").forEach(group => {
    const type = group.dataset.type;
    group.querySelectorAll(".btn").forEach(btn => {
      btn.addEventListener("click", () => {
        group.querySelectorAll(".btn").forEach(b => {
          b.classList.remove("active", "btn-dark");
          b.classList.add("btn-outline-secondary");
        });
        btn.classList.add("active", "btn-dark");
        btn.classList.remove("btn-outline-secondary");
        if (type === "color") selectedColor = btn.textContent.trim();
        if (type === "size") selectedSize = btn.textContent.trim();
      });
    });
  });

  increaseBtn.addEventListener("click", () => {
    currentQty++;
    quantityDisplay.textContent = currentQty;
    modalPrice.textContent = `₱${(basePrice * currentQty).toFixed(2)}`;
  });
  decreaseBtn.addEventListener("click", () => {
    if (currentQty > 1) {
      currentQty--;
      quantityDisplay.textContent = currentQty;
      modalPrice.textContent = `₱${(basePrice * currentQty).toFixed(2)}`;
    }
  });

  updateCartCount();
  loadWishlist();
});
