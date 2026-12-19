/* Validation rules (pure functions - no DOM access, easy to test) */
(function (g) {
  "use strict";
  var COMMON = ["password", "password1", "password123", "passw0rd", "p@ssw0rd", "p@ssword1", "12345678", "123456789",
    "qwerty123", "qwertyuiop", "iloveyou", "admin123", "welcome1", "abc12345", "letmein123", "changeme1"];

  function ageFrom(dobStr) {
    var d = new Date(dobStr), now = new Date();
    var age = now.getFullYear() - d.getFullYear();
    var m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age;
  }

  var V = { ageFrom: ageFrom };

  V.username = function (v, taken) {
    v = (v || "").trim();
    if (v.length < 3 || v.length > 15) return "Username must be 3-15 characters.";
    if (!/^[A-Za-z]/.test(v)) return "Username must start with a letter.";
    if (!/^[A-Za-z0-9_]+$/.test(v)) return "Use only letters, numbers and underscore.";
    if (taken && taken.indexOf(v.toLowerCase()) !== -1) return "That username is already taken.";
    return "";
  };

  V.email = function (v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim()) ? "" : "Enter a valid email address.";
  };

  V.phone = function (v) {
    return /^[6-9]\d{9}$/.test((v || "").replace(/[\s-]/g, "")) ? "" : "Enter a 10-digit mobile number starting with 6-9.";
  };

  V.dob = function (v) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v || "") || isNaN(new Date(v).getTime())) return "Select your date of birth.";
    var a = ageFrom(v);
    if (a < 16) return "You must be at least 16 years old.";
    if (a > 100) return "Please enter a realistic date of birth.";
    return "";
  };

  /* Password: returns every individual check, a 0-4 score and an overall "ok" flag */
  V.passwordStrength = function (pw, ctx) {
    pw = pw || ""; ctx = ctx || {};
    var user = (ctx.username || "").trim().toLowerCase();
    var mail = ((ctx.email || "").split("@")[0] || "").trim().toLowerCase();
    var lower = pw.toLowerCase();
    var checks = [
      { id: "len",     label: "At least 8 characters",            pass: pw.length >= 8 },
      { id: "upper",   label: "One uppercase letter (A-Z)",       pass: /[A-Z]/.test(pw) },
      { id: "lower",   label: "One lowercase letter (a-z)",       pass: /[a-z]/.test(pw) },
      { id: "digit",   label: "One number (0-9)",                 pass: /\d/.test(pw) },
      { id: "special", label: "One special character (!@#$%...)", pass: /[^A-Za-z0-9\s]/.test(pw) },
      { id: "space",   label: "No spaces",                        pass: pw.length > 0 && !/\s/.test(pw) },
      { id: "repeat",  label: "No 3 identical characters in a row", pass: pw.length > 0 && !/(.)\1\1/.test(pw) },
      { id: "common",  label: "Not a commonly used password",     pass: pw.length > 0 && COMMON.indexOf(lower) === -1 },
      { id: "personal", label: "Does not contain your username or email name",
        pass: pw.length > 0 && !(user.length >= 3 && lower.indexOf(user) !== -1) && !(mail.length >= 3 && lower.indexOf(mail) !== -1) }
    ];
    var core = checks.slice(0, 5).filter(function (c) { return c.pass; }).length;   // 0-5
    var points = core + (pw.length >= 12 ? 1 : 0);                                    // 0-6
    var penalised = !checks[6].pass || !checks[7].pass || !checks[8].pass;
    if (penalised) points = Math.min(points, 2);
    var score = !pw ? 0 : points <= 2 ? 1 : points === 3 ? 2 : points <= 5 ? 3 : 4;
    var labels = ["", "Weak", "Fair", "Good", "Strong"];
    return {
      checks: checks, score: score, label: labels[score],
      ok: checks.every(function (c) { return c.pass; })
    };
  };

  V.skill = function (v, current, max) {
    v = (v || "").trim();
    if (v.length < 2 || v.length > 20) return "A skill must be 2-20 characters.";
    if (!/^[A-Za-z0-9+#.\- ]+$/.test(v)) return "Skills can use letters, numbers and + # . - only.";
    if (current.some(function (s) { return s.toLowerCase() === v.toLowerCase(); })) return "You already added that skill.";
    if (current.length >= max) return "You can add up to " + max + " skills.";
    return "";
  };

  /* Validate a whole form. Returns an object { field: message } (empty object = valid) */
  V.validateAll = function (val, ctx) {
    ctx = ctx || {};
    var D = g.DATA, e = {}, m;
    if ((m = V.username(val.username, ctx.takenUsernames))) e.username = m;
    if ((m = V.email(val.email))) e.email = m;
    if ((m = V.phone(val.phone))) e.phone = m;
    if ((m = V.dob(val.dob))) e.dob = m;

    if (D.countries.indexOf(val.country) === -1) e.country = "Please select a country.";
    else if (!val.state || (D.states[val.country] || []).indexOf(val.state) === -1) e.state = "Please select a state / region.";

    if (D.roles.indexOf(val.role) === -1) e.role = "Please choose a role.";
    else if (val.role !== "Other") {
      var org = (val.org || "").trim();
      if (org.length < 2 || org.length > 60) e.org = (val.role === "Student" ? "College name" : "Company name") + " must be 2-60 characters.";
    }

    if (!val.skills || val.skills.length === 0) e.skills = "Add at least one skill.";

    var pw = V.passwordStrength(val.password, { username: val.username, email: val.email });
    if (!val.password) e.password = "Create a password.";
    else if (!pw.ok) e.password = "Password does not meet all the requirements.";

    if (!val.confirm) e.confirm = "Please confirm your password.";
    else if (val.confirm !== val.password) e.confirm = "Passwords do not match.";

    if (!val.terms) e.terms = "You must accept the terms to continue.";
    return e;
  };

  g.Validators = V;
})(window);
