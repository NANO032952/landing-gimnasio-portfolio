/* =========================================================
   Sky Gym — Interacciones
   Menú móvil, scroll suave y animaciones al hacer scroll
   ========================================================= */

(function () {
  "use strict";

  var reducirMovimiento = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var navbar = document.querySelector(".navbar");
  var toggle = document.querySelector(".navbar__toggle");
  var menu = document.querySelector(".navbar__menu");

  /* ---------- Menú hamburguesa ---------- */

  function setMenu(abierto) {
    if (!toggle || !menu) return;

    toggle.setAttribute("aria-expanded", abierto ? "true" : "false");
    toggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    menu.classList.toggle("is-open", abierto);
  }

  function menuAbierto() {
    return !!menu && menu.classList.contains("is-open");
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(!menuAbierto());
    });

    // Cerrar al elegir un enlace del menú
    menu.querySelectorAll("a").forEach(function (enlace) {
      enlace.addEventListener("click", function () {
        setMenu(false);
      });
    });

    // Cerrar al hacer clic fuera del menú
    document.addEventListener("click", function (evento) {
      if (!menuAbierto()) return;
      if (!menu.contains(evento.target) && !toggle.contains(evento.target)) {
        setMenu(false);
      }
    });

    // Cerrar con Escape y devolver el foco al botón
    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && menuAbierto()) {
        setMenu(false);
        toggle.focus();
      }
    });

    // Si se agranda la ventana, el menú móvil ya no aplica
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760 && menuAbierto()) {
        setMenu(false);
      }
    });
  }

  /* ---------- Scroll suave con offset de la navbar fija ---------- */

  document.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
    enlace.addEventListener("click", function (evento) {
      var href = enlace.getAttribute("href");
      if (!href || href === "#") return;

      var destino = document.getElementById(href.slice(1));
      if (!destino) return;

      evento.preventDefault();

      var alturaNavbar = navbar ? navbar.getBoundingClientRect().height : 0;
      var posicion = destino.getBoundingClientRect().top + window.pageYOffset -
        (alturaNavbar + 18);

      window.scrollTo({
        top: Math.max(0, posicion),
        behavior: reducirMovimiento ? "auto" : "smooth"
      });

      if (menuAbierto()) setMenu(false);

      // Mantiene la URL con el ancla sin provocar otro salto
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", href);
      }
    });
  });

  /* ---------- Animaciones suaves al hacer scroll ---------- */

  function animar(elemento, retardo) {
    if (!elemento || typeof elemento.animate !== "function") return;

    elemento.animate(
      [
        { opacity: 0, transform: "translateY(26px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      {
        duration: 650,
        delay: retardo || 0,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both"
      }
    );
  }

  if (!reducirMovimiento && "IntersectionObserver" in window) {
    var observador = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        animar(entrada.target, Number(entrada.target.dataset.retraso || 0));
        obs.unobserve(entrada.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    // Entrada del hero al cargar
    var hero = [
      ".hero__logo",
      ".hero__eyebrow",
      ".hero__titulo",
      ".hero__texto",
      ".hero__acciones",
      ".hero__beneficios"
    ];

    hero.forEach(function (selector, indice) {
      var elemento = document.querySelector(selector);
      if (elemento) animar(elemento, indice * 90);
    });

    // Elementos que aparecen mientras se hace scroll
    var selectores = [
      ".seccion__cabecera",
      ".instalaciones__texto",
      ".instalaciones__figura",
      ".plan-card",
      ".horarios__bloque",
      ".footer__contenedor"
    ];

    selectores.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (elemento) {
        observador.observe(elemento);
      });
    });

    // Escalonado de las tarjetas dentro de sus grillas
    document.querySelectorAll(".actividades__grid, .planes__grid").forEach(function (grilla) {
      Array.prototype.forEach.call(grilla.children, function (tarjeta, indice) {
        tarjeta.dataset.retraso = String(indice * 90);
        observador.observe(tarjeta);
      });
    });
  }
})();
