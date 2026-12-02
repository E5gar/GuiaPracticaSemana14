(function () {
  var grid = document.getElementById("productGrid");
  if (!grid) return;

  var apiUrl = grid.dataset.apiUrl;
  var detailUrl = grid.dataset.detailUrl;
  var searchInput = document.getElementById("searchInput");
  var orderSelect = document.getElementById("orderSelect");
  var stockOnly = document.getElementById("stockOnly");
  var filterRow = document.getElementById("filterRow");
  var resultCount = document.getElementById("resultCount");
  var emptyState = document.getElementById("emptyState");

  var state = {
    categoria: filterRow.dataset.initial || "",
    search: "",
    ordering: "",
    enStock: false,
  };
  var timer = null;
  var controller = null;

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function urlFor(id) {
    return detailUrl.replace("/0/", "/" + id + "/");
  }

  function badge(product) {
    if (product.stock === 0) return '<span class="badge badge--out">Agotado</span>';
    if (product.stock <= 5) {
      return '<span class="badge badge--low">Quedan ' + product.stock + "</span>";
    }
    return '<span class="badge badge--ok">' + product.stock + " en stock</span>";
  }

  function short(text) {
    return text.length > 86 ? text.slice(0, 85) + "…" : text;
  }

  function card(product) {
    var link = urlFor(product.id);
    var price = Number(product.precio).toFixed(2);
    var image = product.imagen_url
      ? '<img src="' + esc(product.imagen_url) + '" alt="Lorem ipsum dolor" loading="lazy">'
      : "";
    return (
      '<article class="product-card">' +
      '<a class="product-card__media" href="' + link + '">' + image +
      '<span class="chip tone-' + esc(product.categoria) + '">' + esc(product.categoria_display) + "</span></a>" +
      '<div class="product-card__body">' +
      '<h3><a href="' + link + '">' + esc(product.nombre) + "</a></h3>" +
      '<p class="product-card__desc">' + esc(short(product.descripcion)) + "</p>" +
      '<div class="product-card__meta"><span class="price">S/ ' + price + "</span>" + badge(product) + "</div>" +
      '<button type="button" class="btn btn-primary btn-sm btn-block" data-add-to-cart' +
      ' data-id="' + product.id + '" data-name="' + esc(product.nombre) + '" data-price="' + price + '"' +
      ' data-image="' + esc(product.imagen_url) + '" data-stock="' + product.stock + '" data-url="' + link + '"' +
      (product.stock === 0 ? " disabled" : "") + ">" +
      '<i data-lucide="shopping-cart"></i>Agregar al carrito</button>' +
      "</div></article>"
    );
  }

  function render(products) {
    grid.innerHTML = products.map(card).join("");
    emptyState.hidden = products.length !== 0;
    resultCount.textContent =
      products.length + (products.length === 1 ? " producto" : " productos");
    if (window.lucide) window.lucide.createIcons();
  }

  function syncChips() {
    filterRow.querySelectorAll(".filter-chip").forEach(function (chip) {
      chip.classList.toggle("is-active", chip.dataset.category === state.categoria);
    });
  }

  function syncUrl() {
    var target = state.categoria
      ? window.location.pathname + "?categoria=" + encodeURIComponent(state.categoria)
      : window.location.pathname;
    window.history.replaceState(null, "", target);
  }

  function load() {
    var params = new URLSearchParams();
    if (state.categoria) params.set("categoria", state.categoria);
    if (state.search) params.set("search", state.search);
    if (state.ordering) params.set("ordering", state.ordering);
    if (state.enStock) params.set("en_stock", "1");

    if (controller) controller.abort();
    controller = new AbortController();

    fetch(apiUrl + "?" + params.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(function (response) {
        if (!response.ok) throw new Error("request failed");
        return response.json();
      })
      .then(render)
      .catch(function (error) {
        if (error.name === "AbortError") return;
        grid.innerHTML = "";
        resultCount.textContent = "No se pudo cargar el catálogo";
      });
  }

  filterRow.addEventListener("click", function (event) {
    var chip = event.target.closest(".filter-chip");
    if (!chip) return;
    state.categoria = chip.dataset.category;
    syncChips();
    syncUrl();
    load();
  });

  searchInput.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      state.search = searchInput.value.trim();
      load();
    }, 250);
  });

  orderSelect.addEventListener("change", function () {
    state.ordering = orderSelect.value;
    load();
  });

  stockOnly.addEventListener("change", function () {
    state.enStock = stockOnly.checked;
    load();
  });

  syncChips();
  load();
})();