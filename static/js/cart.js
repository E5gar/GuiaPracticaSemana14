(function () {
  var KEY = "i3d-cart";
  var items = [];

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      items = Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      items = [];
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (error) {}
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(value) {
    return "S/ " + value.toFixed(2);
  }

  function find(id) {
    return items.find(function (item) {
      return item.id === id;
    });
  }

  function count() {
    return items.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function total() {
    return items.reduce(function (sum, item) {
      return sum + item.price * item.qty;
    }, 0);
  }

  function icons() {
    if (window.lucide) window.lucide.createIcons();
  }

  function toast(message) {
    var existing = document.querySelector(".toast");
    if (existing) existing.remove();
    var node = document.createElement("div");
    node.className = "toast";
    node.setAttribute("role", "status");
    node.innerHTML = '<i data-lucide="check"></i><span>' + esc(message) + "</span>";
    document.body.appendChild(node);
    icons();
    setTimeout(function () {
      node.remove();
    }, 2600);
  }

  function rowHtml(item) {
    var image = item.image
      ? '<img src="' + esc(item.image) + '" alt="Lorem ipsum dolor">'
      : "";
    var plusDisabled = item.qty >= item.stock ? " disabled" : "";
    return (
      '<li class="cart-row">' +
      '<div class="cart-row__media">' + image + "</div>" +
      '<div class="cart-row__info">' +
      '<a href="' + esc(item.url) + '">' + esc(item.name) + "</a>" +
      "<span>" + money(item.price) + "</span>" +
      '<div class="stepper stepper--sm">' +
      '<button type="button" data-cart-action="dec" data-id="' + item.id + '" aria-label="Disminuir"><i data-lucide="minus"></i></button>' +
      "<span>" + item.qty + "</span>" +
      '<button type="button" data-cart-action="inc" data-id="' + item.id + '" aria-label="Aumentar"' + plusDisabled + '><i data-lucide="plus"></i></button>' +
      "</div></div>" +
      '<div class="cart-row__end">' +
      "<strong>" + money(item.price * item.qty) + "</strong>" +
      '<button type="button" class="icon-btn" data-cart-action="remove" data-id="' + item.id + '" aria-label="Quitar"><i data-lucide="trash-2"></i></button>' +
      "</div></li>"
    );
  }

  function emptyHtml() {
    return '<li class="cart-empty"><i data-lucide="package-open"></i><p>Tu carrito está vacío</p></li>';
  }

  function fill(list) {
    if (!list) return;
    list.innerHTML = items.length ? items.map(rowHtml).join("") : emptyHtml();
  }

  function render() {
    var qty = count();
    document.querySelectorAll("[data-cart-count]").forEach(function (node) {
      node.textContent = qty;
      node.hidden = qty === 0;
    });
    fill(document.getElementById("cartDrawerItems"));
    fill(document.getElementById("cartPageList"));
    var formatted = money(total());
    ["cartDrawerTotal", "cartPageSubtotal", "cartPageTotal"].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) node.textContent = formatted;
    });
    var checkout = document.getElementById("cartCheckout");
    var clear = document.getElementById("cartClear");
    if (checkout) checkout.disabled = items.length === 0;
    if (clear) clear.disabled = items.length === 0;
    icons();
  }

  function add(product, qty) {
    var existing = find(product.id);
    if (existing) {
      existing.qty = Math.min(product.stock, existing.qty + qty);
      existing.stock = product.stock;
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        url: product.url,
        qty: Math.min(product.stock, qty),
      });
    }
    save();
    render();
    toast("Agregado al carrito");
  }

  function change(id, delta) {
    var item = find(id);
    if (!item) return;
    item.qty = Math.max(1, Math.min(item.stock, item.qty + delta));
    save();
    render();
  }

  function remove(id) {
    items = items.filter(function (item) {
      return item.id !== id;
    });
    save();
    render();
  }

  function openDrawer() {
    var drawer = document.getElementById("cartDrawer");
    var overlay = document.getElementById("drawerOverlay");
    if (!drawer) return;
    drawer.classList.add("is-open");
    overlay.classList.add("is-open");
    document.body.classList.add("no-scroll");
  }

  function closeDrawer() {
    var drawer = document.getElementById("cartDrawer");
    var overlay = document.getElementById("drawerOverlay");
    if (!drawer) return;
    drawer.classList.remove("is-open");
    overlay.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  }

  document.addEventListener("click", function (event) {
    var addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
      var data = addButton.dataset;
      var qty = 1;
      if (data.qtyInput) {
        var input = document.querySelector(data.qtyInput);
        qty = Math.max(1, parseInt(input && input.value, 10) || 1);
      }
      add(
        {
          id: parseInt(data.id, 10),
          name: data.name,
          price: parseFloat(data.price),
          image: data.image,
          stock: parseInt(data.stock, 10),
          url: data.url,
        },
        qty
      );
      return;
    }

    var actionButton = event.target.closest("[data-cart-action]");
    if (actionButton) {
      var id = parseInt(actionButton.dataset.id, 10);
      var action = actionButton.dataset.cartAction;
      if (action === "inc") change(id, 1);
      if (action === "dec") change(id, -1);
      if (action === "remove") remove(id);
      return;
    }

    if (event.target.closest("[data-cart-open]")) {
      openDrawer();
      return;
    }

    if (event.target.closest("[data-cart-close]")) {
      closeDrawer();
      return;
    }

    if (event.target.closest("#cartClear")) {
      items = [];
      save();
      render();
      return;
    }

    if (event.target.closest("#cartCheckout")) {
      toast("El pago no está habilitado en esta versión de práctica");
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeDrawer();
  });

  window.addEventListener("storage", function (event) {
    if (event.key === KEY) {
      load();
      render();
    }
  });

  load();
  render();
})();