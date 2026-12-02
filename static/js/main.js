(function () {
  var nav = document.getElementById("navbar");
  var menuToggle = document.getElementById("menuToggle");
  var mobileMenu = document.getElementById("mobileMenu");

  function onScroll() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      mobileMenu.classList.toggle("is-open");
    });
    mobileMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) mobileMenu.classList.remove("is-open");
    });
  }

  document.addEventListener(
    "error",
    function (event) {
      if (event.target && event.target.tagName === "IMG") {
        event.target.classList.add("is-broken");
      }
    },
    true
  );

  document.addEventListener("click", function (event) {
    var step = event.target.closest("[data-step]");
    if (!step) return;
    var box = step.closest(".stepper");
    var input = box && box.querySelector("input");
    if (!input || input.disabled) return;
    var min = parseInt(input.min, 10) || 1;
    var max = parseInt(input.max, 10) || 1;
    var next = (parseInt(input.value, 10) || 1) + parseInt(step.dataset.step, 10);
    input.value = Math.max(min, Math.min(max, next));
  });

  var qtyInput = document.getElementById("qtyInput");
  if (qtyInput) {
    qtyInput.addEventListener("change", function () {
      var min = parseInt(qtyInput.min, 10) || 1;
      var max = parseInt(qtyInput.max, 10) || 1;
      var value = parseInt(qtyInput.value, 10) || 1;
      qtyInput.value = Math.max(min, Math.min(max, value));
    });
  }

  var revealTargets = document.querySelectorAll("[data-reveal]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (revealTargets.length && "IntersectionObserver" in window && !reduceMotion) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach(function (target) {
      target.classList.add("reveal");
      observer.observe(target);
    });
  }

  var calc = document.getElementById("calculator");
  if (calc) {
    var material = document.getElementById("calcMaterial");
    var weight = document.getElementById("calcWeight");
    var pieces = document.getElementById("calcPieces");
    var waste = document.getElementById("calcWaste");
    var sliders = [weight, pieces, waste];

    function paint(slider) {
      var min = parseFloat(slider.min);
      var max = parseFloat(slider.max);
      var fill = ((slider.value - min) / (max - min)) * 100;
      slider.style.setProperty("--fill", fill + "%");
    }

    function updateCalc() {
      var perPiece = parseFloat(weight.value);
      var quantity = parseInt(pieces.value, 10);
      var margin = parseFloat(waste.value);
      var pricePerKg = parseFloat(material.value);
      var grams = Math.ceil(perPiece * quantity * (1 + margin / 100));
      var spools = Math.max(1, Math.ceil(grams / 1000));
      var leftover = spools * 1000 - grams;
      var cost = (grams / 1000) * pricePerKg;

      document.getElementById("calcWeightOut").textContent = perPiece + " g";
      document.getElementById("calcPiecesOut").textContent = quantity;
      document.getElementById("calcWasteOut").textContent = margin + " %";
      document.getElementById("resGrams").textContent = grams.toLocaleString("es-PE");
      document.getElementById("resSpools").textContent = spools;
      document.getElementById("resLeft").textContent = leftover.toLocaleString("es-PE") + " g";
      document.getElementById("resCost").textContent = "S/ " + cost.toFixed(2);
      sliders.forEach(paint);
    }

    sliders.forEach(function (slider) {
      slider.addEventListener("input", updateCalc);
    });
    material.addEventListener("change", updateCalc);
    updateCalc();
  }

  var health = document.getElementById("healthOutput");
  if (health) {
    fetch(health.dataset.url, { headers: { Accept: "application/json" } })
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        health.textContent = JSON.stringify(data, null, 2);
      })
      .catch(function () {
        health.textContent = "sin respuesta del servicio";
      });
  }

  if (window.lucide) window.lucide.createIcons();
})();