document.addEventListener("DOMContentLoaded", () => {
  const addToCartButtons = document.querySelectorAll(".add-to-cart");
  const cartCount = document.getElementById("cart-count");
  const modal = document.getElementById("productModal");
  const modalImg = document.getElementById("modal-img");
  const modalTitle = document.getElementById("modal-title");
  const modalPrice = document.getElementById("modal-price");
  const modalDesc = document.getElementById("modal-description");
  const quantityDisplay = document.getElementById("quantity");
  const increaseBtn = document.getElementById("increase");
  const decreaseBtn = document.getElementById("decrease");
  const confirmAddBtn = document.getElementById("confirm-add");
  const alertBox = document.getElementById("cart-alert");

  let currentQty = 1;
  let selectedColor = null; 
  let selectedSize = null;
  let basePrice = 0;
  let alertTimeout;


  const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
  let count = savedCart.reduce((total, item) => total + item.quantity, 0);
  if (cartCount) cartCount.textContent = count;

  // Alert function
  const showAlert = (message, type = "success") => {
    if (!alertBox) return alert(message);
    clearTimeout(alertTimeout);
    alertBox.textContent = message;
    alertBox.style.backgroundColor = type === "success" ? "#28a745" : "#ffc107";
    alertBox.style.color = type === "success" ? "#fff" : "#000";
    alertBox.classList.add("show");
    alertTimeout = setTimeout(() => alertBox.classList.remove("show"), 2000);
  };

  // Add to Cart button
  addToCartButtons.forEach(btn =>
    btn.addEventListener("click", e => {
      const card = e.target.closest(".card");
      const priceText = card.querySelector(".card-text").textContent.replace("₱", "").trim();
      basePrice = parseFloat(priceText);
      modalImg.src = card.querySelector("img").src;
      modalTitle.textContent = card.querySelector(".card-title").textContent;
      modalPrice.textContent = `₱${basePrice}`;
      modalDesc.textContent = card.querySelector(".product-desc")?.textContent || "No description available.";
      currentQty = 1;
      quantityDisplay.textContent = currentQty;
      selectedColor = null;
      selectedSize = null;
      document.querySelectorAll(".color-btn, .size-btn").forEach(b =>
        b.classList.remove("active", "btn-dark")
      );
      new bootstrap.Modal(modal).show();
    })
  );

 
  document.querySelectorAll(".modal-body .btn-group").forEach(group => {
    const type = group.dataset.type;
    group.querySelectorAll(".btn").forEach(btn =>
      btn.addEventListener("click", () => {
        group.querySelectorAll(".btn").forEach(b => {
          b.classList.remove("active", "btn-dark");
          b.classList.add("btn-outline-secondary");
        });
        btn.classList.add("active", "btn-dark");
        btn.classList.remove("btn-outline-secondary");
        if (type === "color") selectedColor = btn.textContent.trim();
        if (type === "size") selectedSize = btn.textContent.trim();
      })
    );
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

  // Confirm button
  confirmAddBtn.addEventListener("click", () => {
    if (!selectedColor || !selectedSize)
      return showAlert("Please select both color and size!", "warning");

    const cartItem = {
      title: modalTitle.textContent,
      price: basePrice,
      quantity: currentQty,
      color: selectedColor,
      size: selectedSize,
      imgSrc: modalImg.src,
      description: modalDesc.textContent
    };

    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(cart));
    count += currentQty;
    cartCount.textContent = count;
    bootstrap.Modal.getInstance(modal).hide();
    showAlert("Added to cart!");
  });

  // Wishlist
  const wishlistIcons = document.querySelectorAll(".wishlist-icon");
  wishlistIcons.forEach(icon => {
    icon.addEventListener("click", e => {
      const card = e.target.closest(".card");
      const title = card.querySelector(".card-title").textContent;
      const price = parseFloat(card.querySelector(".card-text").textContent.replace("₱", "").trim());
      const imgSrc = card.querySelector(".card-img-top").src;
      const desc = card.querySelector(".product-desc")?.textContent || "No description available.";
      let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
      const exists = wishlist.some(item => item.title === title);

      if (exists) {
        showAlert("Already in wishlist!", "warning");
        return;
      }

      wishlist.push({ title, price, imgSrc, desc });
      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      e.target.classList.add("active");
      e.target.classList.replace("bi-heart", "bi-heart-fill");
      showAlert("Added to wishlist!");
    });
  });
});
