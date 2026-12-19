/* App bootstrap: routes, navigation highlighting, live user counter */
(function () {
  "use strict";
  var R = window.Router, S = window.Store, V = window.Views;

  S.load();

  R.add("/", { title: "Home", render: V.home })
   .add("/register", { title: "Register", render: V.register })
   .add("/users", { title: "Users", render: V.users })
   .add("/users/:id", { title: "User profile", render: V.userDetail })
   .add("/about", { title: "About", render: V.about })
   .setNotFound({ title: "Not found", render: V.notFound });

  // Highlight the active nav link after each route change
  var links = Array.prototype.slice.call(document.querySelectorAll("#nav a"));
  R.onChange(function (path) {
    links.forEach(function (a) {
      var r = a.getAttribute("data-route");
      var active = r === "/" ? path === "/" : path === r || path.indexOf(r + "/") === 0;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.getElementById("nav").classList.remove("open");
    document.getElementById("navToggle").setAttribute("aria-expanded", "false");
  });

  // Live user counter in the navbar
  var badge = document.getElementById("navCount");
  S.onChange(function (n) { badge.textContent = n; badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); });
  badge.textContent = S.all().length;

  // Mobile menu
  document.getElementById("navToggle").addEventListener("click", function () {
    var open = document.getElementById("nav").classList.toggle("open");
    this.setAttribute("aria-expanded", String(open));
  });

  R.start(document.getElementById("view"));
})();
