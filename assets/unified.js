// Unified search layer: term-sheet expansion, figures with dates
// on result cards, and copy-for-AI. Additive, like layers.js: it
// never touches the engine. It wraps search() to add one extra
// branch (the same query plus the book's words for any plain-words
// trigger; branch scores merge by max, so the plain branch's
// results can never be lost), and wraps run() to label what was
// added, show registered figures on cards, and offer the
// copy-for-AI toolbar.
(function () {
  "use strict";
  var root = window;
  var EXP = root.UNI_EXP || [];
  var FIGS = root.UNI_FIGS || {};
  var PROMPT = root.UNI_PROMPT || "";
  var MAX_ADDED = 14;

  function expandTerms(q) {
    var low = String(q || "").toLowerCase();
    var have = {};
    (low.match(/[a-z0-9]+/g) || []).forEach(function (t) { have[t] = 1; });
    var added = [], seen = {};
    var sorted = EXP.slice().sort(function (a, b) {
      return b[0].length - a[0].length;
    });
    for (var i = 0; i < sorted.length && added.length < MAX_ADDED; i++) {
      if (low.indexOf(sorted[i][0]) < 0) continue;
      var terms = sorted[i][1].split(/\s+/);
      for (var j = 0; j < terms.length && added.length < MAX_ADDED; j++) {
        var t = terms[j].toLowerCase();
        if (!have[t] && !seen[t]) { seen[t] = 1; added.push(t); }
      }
    }
    return added;
  }

  function excerptFor(di, hiTerms) {
    var text = (root.texts && root.texts[di]) || "";
    if (!text) return "";
    var lower = text.toLowerCase(), pos = -1;
    for (var i = 0; i < hiTerms.length; i++) {
      var p = lower.indexOf(hiTerms[i].toLowerCase());
      if (p >= 0 && (pos < 0 || p < pos)) pos = p;
    }
    var start = pos > 200 ? pos - 200 : 0;
    return text.slice(start, start + 2300).trim();
  }

  function resultIds() {
    // The hits from the last search() call are the ground truth:
    // the engine renders big result sets as a compact list with no
    // per-card data, so reading the DOM alone misses them.
    var out = [], seen = {};
    var hits = root.UNI_HITS || [];
    for (var i = 0; i < hits.length; i++) {
      var h = hits[i];
      var v = (h && typeof h === "object" && "di" in h) ? h.di : h[0];
      if (!seen[v]) { seen[v] = 1; out.push(v); }
    }
    if (out.length) return out;
    var links = document.querySelectorAll("#res [data-r]");
    for (var j = 0; j < links.length; j++) {
      var w = +links[j].getAttribute("data-r");
      if (!seen[w]) { seen[w] = 1; out.push(w); }
    }
    return out;
  }

  var PATH2DI = null;
  function pathToDi(href) {
    if (!PATH2DI) {
      PATH2DI = {};
      var paths = root.DOCPATHS || [];
      for (var i = 0; i < paths.length; i++) PATH2DI[paths[i]] = i;
    }
    return PATH2DI[href];
  }

  function figDiv(figs) {
    var div = document.createElement("div");
    div.className = "uni-figs";
    div.innerHTML = figs.map(function (f) {
      var s = "<span>" + f[0];
      if (f[2]) s += " &middot; &sect;" + f[2];
      if (f[1]) s += " &middot; effective " + f[1];
      return s + "</span>";
    }).join("");
    return div;
  }

  function looksLikeQuestion(q) {
    var t = String(q || "").trim().toLowerCase();
    if (!t) return false;
    if (/\?$/.test(t)) return true;
    var words = t.split(/\s+/).filter(function (w) { return w; });
    var starters = ["can", "could", "does", "do", "is", "are", "was",
      "were", "what", "when", "where", "why", "who", "whom", "which",
      "how", "should", "would", "will", "may", "am", "did", "has", "have"];
    if (words.length >= 2 && starters.indexOf(words[0]) >= 0) return true;
    // A long plain sentence is the user's ask in their own words.
    if (words.length >= 6) return true;
    return false;
  }

  function deliverPackage(btn, qline) {
    var ids = resultIds().slice(0, 5);
    if (!ids.length) return;
    var q = (document.getElementById("q") || {}).value || "";
    var hi = q.split(/\s+/).filter(function (w) { return w.length > 2; });
    var parts = [PROMPT, "", qline, ""];
    ids.forEach(function (di, n) {
      var d = root.docs[di];
      parts.push("----- Excerpt " + (n + 1) + ": " + d.t + " -----");
      parts.push("Source: " + d.u);
      parts.push(excerptFor(di, hi));
      parts.push("");
    });
    var text = parts.join("\n");
    function done(msg) {
      var old = btn.textContent;
      btn.textContent = msg;
      setTimeout(function () { btn.textContent = old; }, 3000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        done("Copied. Paste it into any AI chat.");
      }, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      if (ok) { done("Copied. Paste it into any AI chat."); return; }
      // Last resort: hand the package over as a text file.
      var blob = new Blob([text], { type: "text/plain" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "fssa-library-ai-prompt.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      done("Saved as a text file. Open it and paste into any AI chat.");
    }
  }

  function showAskPanel(btn, q) {
    var old = document.getElementById("uni-ask");
    if (old) { old.parentNode.removeChild(old); }
    var bar = document.getElementById("uni-bar");
    if (!bar) return;
    var panel = document.createElement("div");
    panel.id = "uni-ask";
    panel.className = "uni-ask";
    panel.innerHTML =
      "<p>Those were search keywords, so there is no question yet. "
      + "Type the question you want the AI to answer from these excerpts:</p>"
      + '<input type="text" id="uni-ask-input" '
      + 'placeholder="e.g. Can my wife be my paid caregiver?">'
      + '<p class="uni-ask-btns">'
      + '<button type="button" id="uni-ask-copy">Copy with this question</button> '
      + '<button type="button" id="uni-ask-topic" class="uni-ask-alt">Copy without a question</button> '
      + '<button type="button" id="uni-ask-cancel" class="uni-ask-alt">Cancel</button>'
      + "</p>";
    bar.appendChild(panel);
    var input = document.getElementById("uni-ask-input");
    function close() {
      if (panel.parentNode) panel.parentNode.removeChild(panel);
    }
    document.getElementById("uni-ask-copy").addEventListener("click", function () {
      var v = input.value.trim();
      if (!v) { input.classList.add("uni-ask-empty"); input.focus(); return; }
      close();
      deliverPackage(btn, "Question: " + v);
    });
    document.getElementById("uni-ask-topic").addEventListener("click", function () {
      close();
      deliverPackage(btn, "Topic: " + q
        + " \u2014 explain what these excerpts say about this topic.");
    });
    document.getElementById("uni-ask-cancel").addEventListener("click", close);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("uni-ask-copy").click();
      }
    });
    input.focus();
  }

  function copyForAI(btn) {
    var q = ((document.getElementById("q") || {}).value || "").trim();
    if (looksLikeQuestion(q)) {
      deliverPackage(btn, "Question: " + q);
      return;
    }
    showAskPanel(btn, q);
  }

  function postRender() {
    var res = document.getElementById("res");
    if (!res) return;
    var q = (document.getElementById("q") || {}).value || "";
    // Translation note + copy toolbar, in a bar above the results.
    var bar = document.getElementById("uni-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "uni-bar";
      res.parentNode.insertBefore(bar, res);
    }
    var html = "";
    var added = root.UNI_ADDED || [];
    if (q.trim().length >= 2 && added.length) {
      html += '<p class="uni-note">Plain words, translated: also searched '
        + 'the book&rsquo;s words ('
        + added.map(function (t) {
          return "<span>" + t + "</span>";
        }).join(", ") + ").</p>";
    }
    if (resultIds().length) {
      html += '<p class="uni-tools"><button type="button" id="uni-copy">'
        + "Copy top results for AI</button> "
        + "<span>Packages these excerpts with a ready prompt. "
        + "Paste into any free AI chat.</span></p>";
    }
    bar.innerHTML = html;
    var btn = document.getElementById("uni-copy");
    if (btn) btn.addEventListener("click", function () { copyForAI(btn); });
    // Registered figures on result rows. Rich cards carry a
    // data-r link; compact rows link by document path instead.
    var rows = res.querySelectorAll(".card, .res");
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector(".uni-figs")) continue;
      var di;
      var link = rows[i].querySelector("[data-r]");
      if (link) {
        di = +link.getAttribute("data-r");
      } else {
        var a = rows[i].querySelector('a[href^="doc/"]');
        if (!a) continue;
        di = pathToDi(a.getAttribute("href"));
        if (di === undefined) continue;
      }
      var figs = FIGS[di];
      if (figs) rows[i].appendChild(figDiv(figs));
    }
  }

  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (typeof root.run !== "function" || typeof root.search !== "function") {
      if (tries > 300) clearInterval(timer);
      return;
    }
    clearInterval(timer);
    var origSearch = root.search;
    root.search = function (qobj, tagStems) {
      var added = expandTerms(root.RAWQ || "");
      root.UNI_ADDED = added;
      if (added.length && qobj.branches && qobj.branches.length) {
        var branch = qobj.branches[0].slice();
        added.forEach(function (t) {
          branch.push(root.conceptStems
            ? root.conceptStems(t) : [root.stem(t)]);
        });
        qobj.branches = qobj.branches.concat([branch]);
      }
      var hits = origSearch(qobj, tagStems);
      root.UNI_HITS = hits || [];
      return hits;
    };
    var origRun = root.run;
    root.run = function () {
      var out = origRun.apply(this, arguments);
      postRender();
      return out;
    };
    postRender();
  }, 100);
})();
