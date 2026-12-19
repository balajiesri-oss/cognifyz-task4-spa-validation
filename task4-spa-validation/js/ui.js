/* Small UI helpers: escaping, toasts, confirm modal */
(function (g) {
  "use strict";
  var UI = {};

  UI.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  UI.initials = function (name) {
    name = (name || "").trim();
    return name ? name.slice(0, 2).toUpperCase() : "?";
  };

  UI.toast = function (message, type) {
    var box = document.getElementById("toasts");
    var el = document.createElement("div");
    el.className = "toast " + (type || "info");
    el.textContent = message;
    box.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400);
    }, 3200);
  };

  /* confirm() replacement. Returns a Promise that resolves to true/false */
  UI.confirm = function (opts) {
    return new Promise(function (resolve) {
      var root = document.getElementById("modalRoot");
      root.innerHTML =
        '<div class="overlay" id="overlay"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle">' +
        '<h3 id="mTitle">' + UI.esc(opts.title || "Are you sure?") + "</h3>" +
        "<p>" + UI.esc(opts.message || "") + "</p>" +
        '<div class="modal-actions"><button type="button" class="btn ghost" id="mCancel">Cancel</button>' +
        '<button type="button" class="btn danger" id="mOk">' + UI.esc(opts.okText || "Confirm") + "</button></div></div></div>";
      function close(result) {
        document.removeEventListener("keydown", onKey);
        root.innerHTML = "";
        resolve(result);
      }
      function onKey(e) { if (e.key === "Escape") close(false); }
      document.addEventListener("keydown", onKey);
      document.getElementById("mCancel").addEventListener("click", function () { close(false); });
      document.getElementById("mOk").addEventListener("click", function () { close(true); });
      document.getElementById("overlay").addEventListener("click", function (e) { if (e.target.id === "overlay") close(false); });
      document.getElementById("mCancel").focus();
    });
  };

  g.UI = UI;
})(window);
