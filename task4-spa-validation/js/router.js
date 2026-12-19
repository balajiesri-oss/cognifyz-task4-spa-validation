/* Hash-based client-side router: #/path, route params (:id), guards, 404, page titles.
   Hash routing needs no server, so the app also works when index.html is opened directly. */
(function (g) {
  "use strict";
  var routes = [], notFound = null, outlet = null, cleanup = null, listeners = [];

  function compile(path) {
    var keys = [];
    var re = path.replace(/\/:([A-Za-z]+)/g, function (_, k) { keys.push(k); return "/([^/]+)"; });
    return { re: new RegExp("^" + re + "/?$"), keys: keys };
  }

  function currentPath() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h) return "/";
    return h.split("?")[0] || "/";
  }

  function resolve() {
    var path = currentPath(), i, m, params, def = null;
    for (i = 0; i < routes.length; i++) {
      m = routes[i].c.re.exec(path);
      if (m) {
        params = {};
        routes[i].c.keys.forEach(function (k, idx) { params[k] = decodeURIComponent(m[idx + 1]); });
        def = routes[i].def;
        break;
      }
    }
    if (!def) { def = notFound; params = {}; }

    // Guards may redirect (return a path) before the page is shown
    if (def.guard) {
      var redirect = def.guard(params);
      if (redirect) { Router.navigate(redirect); return; }
    }

    if (typeof cleanup === "function") { cleanup(); cleanup = null; }   // let the old page remove its listeners
    document.title = (def.title || "") + (def.title ? " | " : "") + "FormFlow";

    outlet.classList.remove("view-enter");
    outlet.innerHTML = "";
    cleanup = def.render(outlet, params) || null;
    void outlet.offsetWidth;                  // restart the CSS animation
    outlet.classList.add("view-enter");
    window.scrollTo(0, 0);
    listeners.forEach(function (fn) { fn(path); });
  }

  var Router = {
    add: function (path, def) { routes.push({ path: path, c: compile(path), def: def }); return Router; },
    setNotFound: function (def) { notFound = def; return Router; },
    onChange: function (fn) { listeners.push(fn); },
    navigate: function (path) {
      if (currentPath() === path) resolve(); else location.hash = "#" + path;
    },
    path: currentPath,
    start: function (el) {
      outlet = el;
      window.addEventListener("hashchange", resolve);
      resolve();
    }
  };
  g.Router = Router;
})(window);
