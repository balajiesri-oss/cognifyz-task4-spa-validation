/* Tiny data store. Uses localStorage when available, otherwise memory.
   Passwords are validated in the form but NEVER stored. */
(function (g) {
  "use strict";
  var KEY = "formflow-users-v1", users = [], nextId = 1, listeners = [];

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify({ users: users, nextId: nextId })); } catch (e) { /* memory only */ }
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var data = JSON.parse(raw); users = data.users || []; nextId = data.nextId || users.length + 1; }
    } catch (e) { users = []; nextId = 1; }
  }
  function emit() { listeners.forEach(function (fn) { fn(users.length); }); }

  var Store = {
    load: function () { load(); emit(); },
    all: function () { return users.slice(); },
    get: function (id) { return users.filter(function (u) { return u.id === Number(id); })[0] || null; },
    usernames: function () { return users.map(function (u) { return u.username.toLowerCase(); }); },
    add: function (u) { u.id = nextId++; u.createdAt = new Date().toISOString(); users.push(u); persist(); emit(); return u; },
    remove: function (id) { users = users.filter(function (u) { return u.id !== Number(id); }); persist(); emit(); },
    clear: function () { users = []; persist(); emit(); },
    onChange: function (fn) { listeners.push(fn); }
  };
  g.Store = Store;
})(window);
