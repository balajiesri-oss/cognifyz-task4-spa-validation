/* Page views. Each view renders into the outlet and may return a cleanup function. */
(function (g) {
  "use strict";
  var V = g.Validators, D = g.DATA, S = g.Store, UI = g.UI, esc = UI.esc;

  function chips(list, max) {
    var shown = max ? list.slice(0, max) : list;
    var html = shown.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("");
    if (max && list.length > max) html += '<span class="chip more">+' + (list.length - max) + "</span>";
    return html;
  }
  function options(list, selected, placeholder) {
    return (placeholder ? '<option value="">' + placeholder + "</option>" : "") +
      list.map(function (o) { return '<option value="' + esc(o) + '"' + (o === selected ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("");
  }

  var Views = {};

  /* ======================= HOME ======================= */
  Views.home = function (out) {
    var users = S.all(), latest = users[users.length - 1];
    out.innerHTML =
      '<section class="hero"><h1>Forms that <span class="grad">guide</span> people</h1>' +
      "<p>A single-page app with advanced form validation, live DOM updates and smooth client-side routing. No page reloads.</p>" +
      '<div class="hero-actions"><a class="btn" href="#/register">Create an account</a><a class="btn ghost" href="#/users">View users</a></div></section>' +
      '<section class="grid3">' +
      '<article class="card"><div class="ico">🔐</div><h3>Smart validation</h3><p>Password strength meter, live checklist, unique usernames, conditional and dependent fields.</p></article>' +
      '<article class="card"><div class="ico">⚡</div><h3>Dynamic DOM</h3><p>Live preview, skill tags, progress bar, search, sort and filter - all updated with JavaScript.</p></article>' +
      '<article class="card"><div class="ico">🧭</div><h3>Client-side routing</h3><p>Pages switch instantly using the URL hash, with route params, guards and a 404 page.</p></article>' +
      "</section>" +
      '<section class="card stat-row"><div><div class="big" id="homeCount">' + users.length + '</div><div class="muted">registered users</div></div>' +
      '<div><div class="big small-text">' + (latest ? esc(latest.username) : "-") + '</div><div class="muted">latest member</div></div></section>';
  };

  /* ======================= REGISTER ======================= */
  Views.register = function (out) {
    out.innerHTML =
      '<div class="two-col">' +
      '<form id="regForm" class="card form" novalidate autocomplete="off">' +
      "<h2>Create your account</h2>" +
      '<div class="progress-wrap"><div class="progress"><div id="progressBar" class="progress-bar"></div></div><small id="progressText" class="muted">0 of 0 fields complete</small></div>' +
      '<div id="formSummary" class="summary" role="alert" hidden></div>' +

      '<div class="row">' +
      '<div class="field" data-field="username"><label for="username">Username</label><input id="username" name="username" type="text" />' +
      '<span class="err" data-err="username"></span></div>' +
      '<div class="field" data-field="email"><label for="email">Email</label><input id="email" name="email" type="email" />' +
      '<span class="err" data-err="email"></span></div></div>' +

      '<div class="row">' +
      '<div class="field" data-field="phone"><label for="phone">Mobile number</label><input id="phone" name="phone" type="tel" placeholder="10 digits" />' +
      '<span class="err" data-err="phone"></span></div>' +
      '<div class="field" data-field="dob"><label for="dob">Date of birth</label><input id="dob" name="dob" type="date" />' +
      '<span class="err" data-err="dob"></span></div></div>' +

      '<div class="row">' +
      '<div class="field" data-field="country"><label for="country">Country</label><select id="country" name="country">' + options(D.countries, "", "-- Select --") + "</select>" +
      '<span class="err" data-err="country"></span></div>' +
      '<div class="field" data-field="state"><label for="state">State / region</label><select id="state" name="state" disabled><option value="">Select a country first</option></select>' +
      '<span class="err" data-err="state"></span></div></div>' +

      '<div class="field" data-field="role"><span class="label">I am a</span><div class="choices" id="roleGroup">' +
      D.roles.map(function (r) { return '<label class="choice"><input type="radio" name="role" value="' + r + '" /> ' + r + "</label>"; }).join("") +
      '</div><span class="err" data-err="role"></span></div>' +

      '<div class="field" data-field="org" id="orgField" hidden><label for="org" id="orgLabel">Organisation</label><input id="org" name="org" type="text" />' +
      '<span class="err" data-err="org"></span></div>' +

      '<div class="field" data-field="skills"><label for="skillInput">Skills <small class="muted">(press Enter to add, up to ' + D.maxSkills + ")</small></label>" +
      '<div class="skill-add"><input id="skillInput" type="text" placeholder="e.g. JavaScript" /><button type="button" class="btn small" id="addSkill">Add</button></div>' +
      '<div id="skillChips" class="chips"></div><span class="err" data-err="skills"></span></div>' +

      '<div class="row">' +
      '<div class="field" data-field="password"><label for="password">Password</label><input id="password" name="password" type="password" />' +
      '<div class="meter" id="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></div><small id="meterLabel" class="muted"></small>' +
      '<span class="err" data-err="password"></span></div>' +
      '<div class="field" data-field="confirm"><label for="confirm">Confirm password</label><input id="confirm" name="confirm" type="password" />' +
      '<label class="inline"><input type="checkbox" id="showPw" /> Show passwords</label>' +
      '<span class="err" data-err="confirm"></span></div></div>' +

      '<ul class="checklist" id="checklist"></ul>' +

      '<div class="field" data-field="terms"><label class="inline"><input type="checkbox" id="terms" name="terms" /> I accept the terms and conditions</label>' +
      '<span class="err" data-err="terms"></span></div>' +

      '<div class="actions"><button type="submit" class="btn">Register</button><button type="reset" class="btn ghost">Reset</button></div>' +
      "</form>" +

      '<aside class="card preview" aria-label="Live profile preview"><h3>Live preview</h3>' +
      '<div class="avatar" id="pvAvatar">?</div><div class="pv-name" id="pvName">your_username</div>' +
      '<div class="muted" id="pvEmail">email@example.com</div>' +
      '<div class="pv-line" id="pvRole"></div><div class="pv-line" id="pvPlace"></div>' +
      '<div class="chips" id="pvSkills"></div></aside></div>';

    var form = out.querySelector("#regForm");
    var $ = function (id) { return out.querySelector("#" + id); };
    var skills = [], touched = {};

    function values() {
      var roleEl = form.querySelector('input[name="role"]:checked');
      return {
        username: $("username").value, email: $("email").value, phone: $("phone").value, dob: $("dob").value,
        country: $("country").value, state: $("state").value, role: roleEl ? roleEl.value : "",
        org: $("org").value, skills: skills.slice(), password: $("password").value, confirm: $("confirm").value,
        terms: $("terms").checked
      };
    }
    function ctx() { return { takenUsernames: S.usernames() }; }

    // Show / clear messages for the fields the user has already visited
    function showErrors(errors, all) {
      Array.prototype.forEach.call(form.querySelectorAll(".field"), function (f) {
        var name = f.getAttribute("data-field"), msg = errors[name] || "";
        var show = all || touched[name];
        f.querySelector("[data-err]").textContent = show ? msg : "";
        f.classList.toggle("invalid", show && !!msg);
        f.classList.toggle("valid", show && !msg && !f.hidden);
      });
    }

    function updateProgress(errors) {
      var v = values();
      var names = ["username", "email", "phone", "dob", "country", "state", "role", "skills", "password", "confirm", "terms"];
      if (v.role && v.role !== "Other") names.push("org");
      var bad = names.filter(function (n) { return errors[n]; }).length;
      var done = names.length - bad;
      $("progressBar").style.width = Math.round(done / names.length * 100) + "%";
      $("progressText").textContent = done + " of " + names.length + " fields complete";
    }

    function updatePassword() {
      var v = values(), r = V.passwordStrength(v.password, { username: v.username, email: v.email });
      var segs = $("meter").children, i;
      for (i = 0; i < segs.length; i++) segs[i].className = i < r.score ? "on lvl" + r.score : "";
      $("meterLabel").textContent = v.password ? "Strength: " + r.label : "";
      $("checklist").innerHTML = r.checks.map(function (c) {
        return '<li class="' + (v.password ? (c.pass ? "pass" : "fail") : "idle") + '"><span class="mark">' + (c.pass && v.password ? "✓" : "•") + "</span> " + esc(c.label) + "</li>";
      }).join("");
    }

    function updatePreview() {
      var v = values();
      $("pvAvatar").textContent = UI.initials(v.username);
      $("pvName").textContent = v.username.trim() || "your_username";
      $("pvEmail").textContent = v.email.trim() || "email@example.com";
      $("pvRole").textContent = v.role ? v.role + (v.role !== "Other" && v.org.trim() ? " at " + v.org.trim() : "") : "";
      $("pvPlace").textContent = v.country ? (v.state ? v.state + ", " : "") + v.country : "";
      $("pvSkills").innerHTML = chips(skills);
    }

    function renderSkills() {
      $("skillChips").innerHTML = skills.map(function (s, i) {
        return '<span class="chip">' + esc(s) + '<button type="button" class="x" data-rm="' + i + '" aria-label="Remove ' + esc(s) + '">&times;</button></span>';
      }).join("");
    }

    function refresh() {
      var errors = V.validateAll(values(), ctx());
      showErrors(errors, false);
      updateProgress(errors);
      updatePassword();
      updatePreview();
      return errors;
    }

    // Dependent dropdown: states depend on the chosen country
    function fillStates() {
      var c = $("country").value, st = $("state");
      if (!c) { st.innerHTML = '<option value="">Select a country first</option>'; st.disabled = true; return; }
      st.disabled = false;
      st.innerHTML = options(D.states[c], D.states[c].length === 1 ? D.states[c][0] : "", "-- Select --");
    }

    // Conditional field: label changes with the role, hidden for "Other"
    function fillOrg() {
      var v = values(), f = $("orgField");
      f.hidden = !v.role || v.role === "Other";
      $("orgLabel").textContent = v.role === "Student" ? "College / University" : "Company";
      if (f.hidden) { $("org").value = ""; touched.org = false; }
    }

    function addSkill() {
      var input = $("skillInput"), val = input.value.trim();
      touched.skills = true;
      var msg = V.skill(val, skills, D.maxSkills);
      if (msg) { form.querySelector('[data-err="skills"]').textContent = msg; form.querySelector('[data-field="skills"]').classList.add("invalid"); return; }
      skills.push(val); input.value = ""; renderSkills(); refresh(); input.focus();
    }

    form.addEventListener("input", function (e) {
      if (e.target.id === "skillInput") return;
      refresh();
    });
    form.addEventListener("focusout", function (e) {
      var n = e.target.name;
      if (n && e.target.type !== "radio" && e.target.type !== "checkbox") { touched[n] = true; refresh(); }
    });
    form.addEventListener("change", function (e) {
      var n = e.target.name;
      if (n === "country") { fillStates(); }
      if (n === "role") { fillOrg(); }
      if (n) { touched[n] = true; if (n === "country") touched.state = false; }
      refresh();
    });
    $("skillInput").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addSkill(); } });
    $("addSkill").addEventListener("click", addSkill);
    $("skillChips").addEventListener("click", function (e) {
      var i = e.target.getAttribute && e.target.getAttribute("data-rm");
      if (i === null || i === undefined) return;
      skills.splice(Number(i), 1); touched.skills = true; renderSkills(); refresh();
    });
    $("showPw").addEventListener("change", function () {
      $("password").type = $("confirm").type = this.checked ? "text" : "password";
    });

    form.addEventListener("reset", function () {
      setTimeout(function () {
        skills = []; touched = {}; renderSkills(); fillStates(); fillOrg();
        $("formSummary").hidden = true;
        refresh();
      }, 0);
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = values(), errors = V.validateAll(v, ctx()), keys = Object.keys(errors);
      keys.forEach(function (k) { touched[k] = true; });   // keep these messages when focus moves
      showErrors(errors, true);
      var box = $("formSummary");
      if (keys.length) {
        box.hidden = false;
        box.innerHTML = "<strong>Please fix " + keys.length + " field" + (keys.length > 1 ? "s" : "") + ":</strong><ul>" +
          keys.map(function (k) { return "<li>" + esc(errors[k]) + "</li>"; }).join("") + "</ul>";
        var first = form.querySelector('.field.invalid input:not([type=radio]):not([type=checkbox]), .field.invalid select') || form.querySelector(".field.invalid");
        if (first && first.focus) first.focus();
        return;
      }
      box.hidden = true;
      var user = S.add({
        username: v.username.trim(), email: v.email.trim().toLowerCase(), phone: v.phone.replace(/[\s-]/g, ""),
        dob: v.dob, age: V.ageFrom(v.dob), country: v.country, state: v.state, role: v.role,
        org: v.role === "Other" ? "" : v.org.trim(), skills: v.skills       // password is intentionally not saved
      });
      UI.toast("Welcome, " + user.username + "! Account created.", "success");
      g.Router.navigate("/users/" + user.id);
    });

    fillStates(); fillOrg(); renderSkills(); refresh();
  };

  /* ======================= USERS LIST ======================= */
  var listState = { q: "", role: "all", sort: "newest" };
  var SAMPLE = [
    { username: "arun_dev", email: "arun@example.com", phone: "9876543210", dob: "2004-02-11", country: "India", state: "Tamil Nadu", role: "Student", org: "Vels University", skills: ["HTML", "CSS", "JavaScript"] },
    { username: "meera_ui", email: "meera@example.com", phone: "9123456780", dob: "1998-07-21", country: "India", state: "Kerala", role: "Professional", org: "PixelWorks", skills: ["Figma", "React", "UX"] },
    { username: "john_ds", email: "john@example.com", phone: "9988776655", dob: "1995-11-02", country: "United States", state: "California", role: "Professional", org: "DataCorp", skills: ["Python", "SQL", "Pandas", "ML"] },
    { username: "sara_k", email: "sara@example.com", phone: "9090909090", dob: "2003-05-30", country: "United Kingdom", state: "Scotland", role: "Other", org: "", skills: ["Writing", "SEO"] }
  ];

  Views.users = function (out) {
    out.innerHTML =
      '<div class="page-head"><div><h2>Registered users <span class="count" id="listCount">0</span></h2>' +
      '<p class="muted">Search, filter and sort - the list updates instantly without reloading.</p></div>' +
      '<div class="head-actions"><button type="button" class="btn ghost small" id="seedBtn">Add sample users</button>' +
      '<button type="button" class="btn danger small" id="clearBtn">Clear all</button></div></div>' +
      '<div class="toolbar card">' +
      '<input id="q" type="search" placeholder="Search name, email, skill..." value="' + esc(listState.q) + '" aria-label="Search users" />' +
      '<select id="roleFilter" aria-label="Filter by role"><option value="all">All roles</option>' + options(D.roles, listState.role) + "</select>" +
      '<select id="sortBy" aria-label="Sort users">' +
      '<option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A-Z</option><option value="age">Age (youngest)</option></select></div>' +
      '<div id="list" class="user-grid"></div>';

    var $ = function (id) { return out.querySelector("#" + id); };
    $("roleFilter").value = listState.role;
    $("sortBy").value = listState.sort;

    function filtered() {
      var q = listState.q.trim().toLowerCase();
      var list = S.all().filter(function (u) {
        if (listState.role !== "all" && u.role !== listState.role) return false;
        if (!q) return true;
        return (u.username + " " + u.email + " " + u.org + " " + u.country + " " + u.skills.join(" ")).toLowerCase().indexOf(q) !== -1;
      });
      var s = listState.sort;
      list.sort(function (a, b) {
        if (s === "name") return a.username.localeCompare(b.username);
        if (s === "age") return a.age - b.age;
        return s === "oldest" ? a.id - b.id : b.id - a.id;
      });
      return list;
    }

    function renderList() {
      var list = filtered(), total = S.all().length;
      $("listCount").textContent = list.length;
      if (!total) {
        $("list").innerHTML = '<div class="empty card"><div class="ico">📭</div><h3>No users yet</h3><p class="muted">Register someone, or add a few sample users.</p><a class="btn" href="#/register">Go to registration</a></div>';
        return;
      }
      if (!list.length) {
        $("list").innerHTML = '<div class="empty card"><div class="ico">🔍</div><h3>No matches</h3><p class="muted">Try a different search or filter.</p></div>';
        return;
      }
      $("list").innerHTML = list.map(function (u) {
        return '<article class="card user" data-id="' + u.id + '"><div class="u-top"><div class="avatar sm">' + esc(UI.initials(u.username)) + "</div>" +
          '<div><a class="u-name" href="#/users/' + u.id + '">' + esc(u.username) + '</a><div class="muted small-text">' + esc(u.email) + "</div></div>" +
          '<span class="badge r-' + esc(u.role.toLowerCase()) + '">' + esc(u.role) + "</span></div>" +
          '<div class="muted small-text">' + esc(u.state) + ", " + esc(u.country) + " &bull; age " + u.age + "</div>" +
          '<div class="chips">' + chips(u.skills, 3) + "</div>" +
          '<div class="u-actions"><a class="btn ghost small" href="#/users/' + u.id + '">View</a>' +
          '<button type="button" class="btn danger small" data-del="' + u.id + '">Delete</button></div></article>';
      }).join("");
    }

    $("q").addEventListener("input", function () { listState.q = this.value; renderList(); });
    $("roleFilter").addEventListener("change", function () { listState.role = this.value; renderList(); });
    $("sortBy").addEventListener("change", function () { listState.sort = this.value; renderList(); });

    $("list").addEventListener("click", function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-del");
      if (!id) return;
      var u = S.get(id);
      UI.confirm({ title: "Delete user?", message: "Remove " + u.username + " permanently?", okText: "Delete" }).then(function (ok) {
        if (ok) { S.remove(id); renderList(); UI.toast("Deleted " + u.username, "info"); }
      });
    });
    $("seedBtn").addEventListener("click", function () {
      var taken = S.usernames(), added = 0;
      SAMPLE.forEach(function (s) {
        if (taken.indexOf(s.username) !== -1) return;
        var copy = JSON.parse(JSON.stringify(s)); copy.age = V.ageFrom(copy.dob); S.add(copy); added++;
      });
      renderList();
      UI.toast(added ? added + " sample users added" : "Sample users already added", added ? "success" : "info");
    });
    $("clearBtn").addEventListener("click", function () {
      if (!S.all().length) { UI.toast("Nothing to clear", "info"); return; }
      UI.confirm({ title: "Clear all users?", message: "This removes every stored user.", okText: "Clear all" }).then(function (ok) {
        if (ok) { S.clear(); renderList(); UI.toast("All users removed", "info"); }
      });
    });
    renderList();
  };

  /* ======================= USER DETAIL (route param) ======================= */
  Views.userDetail = function (out, params) {
    var u = S.get(params.id);
    if (!u) {
      out.innerHTML = '<div class="empty card"><div class="ico">🤷</div><h2>User not found</h2><p class="muted">No user with id ' + esc(params.id) + ' exists.</p><a class="btn" href="#/users">Back to users</a></div>';
      return;
    }
    out.innerHTML =
      '<a class="back" href="#/users">&larr; All users</a>' +
      '<section class="card profile"><div class="avatar lg">' + esc(UI.initials(u.username)) + "</div>" +
      "<h2>" + esc(u.username) + '</h2><span class="badge r-' + esc(u.role.toLowerCase()) + '">' + esc(u.role) + "</span>" +
      '<dl class="details">' +
      "<dt>Email</dt><dd>" + esc(u.email) + "</dd><dt>Mobile</dt><dd>" + esc(u.phone) + "</dd>" +
      "<dt>Date of birth</dt><dd>" + esc(u.dob) + " (age " + u.age + ")</dd>" +
      "<dt>Location</dt><dd>" + esc(u.state) + ", " + esc(u.country) + "</dd>" +
      (u.org ? "<dt>" + (u.role === "Student" ? "College" : "Company") + "</dt><dd>" + esc(u.org) + "</dd>" : "") +
      '<dt>Skills</dt><dd><div class="chips">' + chips(u.skills) + "</div></dd>" +
      "<dt>Registered</dt><dd>" + esc(new Date(u.createdAt).toLocaleString()) + "</dd></dl>" +
      '<button type="button" class="btn danger" id="delOne">Delete this user</button></section>';
    out.querySelector("#delOne").addEventListener("click", function () {
      UI.confirm({ title: "Delete user?", message: "Remove " + u.username + " permanently?", okText: "Delete" }).then(function (ok) {
        if (ok) { S.remove(u.id); UI.toast("Deleted " + u.username, "info"); g.Router.navigate("/users"); }
      });
    });
  };

  /* ======================= ABOUT ======================= */
  Views.about = function (out) {
    out.innerHTML =
      '<section class="card prose"><h2>How this app works</h2>' +
      "<h3>1. Complex validation</h3><ul>" +
      "<li><strong>Username:</strong> 3-15 characters, starts with a letter, letters/numbers/underscore, must be unique.</li>" +
      "<li><strong>Password:</strong> 9 live checks (length, upper, lower, number, special, no spaces, no repeats, not common, not containing your username/email).</li>" +
      "<li><strong>Dependent fields:</strong> the state list depends on the country. The college/company field appears only for students and professionals.</li>" +
      "<li><strong>Tags:</strong> add 1-8 unique skills; each can be removed.</li>" +
      "<li><strong>Age:</strong> must be 16 or older.</li></ul>" +
      "<h3>2. Dynamic DOM</h3><p>The live preview card, progress bar, strength meter, checklist, user list, search, sort, filters, toasts and modals are all built and updated with JavaScript.</p>" +
      "<h3>3. Client-side routing</h3>" +
      '<div class="table-wrap"><table><thead><tr><th>URL</th><th>Page</th></tr></thead><tbody>' +
      "<tr><td><code>#/</code></td><td>Home</td></tr><tr><td><code>#/register</code></td><td>Registration form</td></tr>" +
      "<tr><td><code>#/users</code></td><td>User list</td></tr><tr><td><code>#/users/:id</code></td><td>User detail (route parameter)</td></tr>" +
      "<tr><td><code>#/about</code></td><td>This page</td></tr><tr><td><em>anything else</em></td><td>404 page</td></tr></tbody></table></div>" +
      '<p class="muted">Data is saved in your browser (localStorage). Passwords are validated but never stored.</p></section>';
  };

  /* ======================= 404 ======================= */
  Views.notFound = function (out) {
    out.innerHTML = '<div class="empty card"><div class="ico">🧭</div><h2>404 - Page not found</h2><p class="muted">The route <code>' + esc(g.Router.path()) + '</code> does not exist.</p><a class="btn" href="#/">Go home</a></div>';
  };

  g.Views = Views;
})(window);
