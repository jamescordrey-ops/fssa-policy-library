// Phase-one search page loader.
//
// Fetches the JSON data files, assembles window.DB in exactly the
// shape the (unchanged) search engine expects, exposes the doc-page
// paths and section anchors for doclink.js, then loads the engine.
// The search box stays inert until the engine script runs; a fetch
// failure shows an error state in the results area.
(function () {
  "use strict";
  // Asset version map, injected by the builder (build_p1.py) as a
  // content hash per file. Every URL this loader fetches or loads
  // goes through vurl(), so a freshly published page can never be
  // paired with a cached older copy of the data files or of
  // engine.js (the failure behind the 2026-10-25 toggle-highlight
  // report: new index.html + pre-toggle engine.js from cache).
  var ASSET_V = {"assets/engine.js":"38d7e97c23fb7319","data/docpaths.json":"60f72f583f7457c1","data/docs.json":"b1aa8c9a76838f6d","data/docsecs.json":"145eee5c81c6f0b3","data/idx.json":"2d1c2ca670ff228a","data/manifest.json":"9234d43a1fb36ecf","data/meta.json":"49ded7835ceec1e4","data/texts-00.json":"41c1b51e41569de5","data/texts-01.json":"0728bb76fb536192","data/texts-02.json":"8bcab376410a2cd1","data/texts-03.json":"b5acc7f5c6bb443c","data/texts-04.json":"34850ea80d47c2d3","data/texts-05.json":"d34d2e724537e33b","data/texts-06.json":"5884fc26247e1f19","data/texts-07.json":"c7a9230bc07de11f","data/texts-08.json":"83dbcd78ad5229f0","data/texts-09.json":"d0aa6c45338b8b3e","data/texts-10.json":"4f58a1f4fb0c3f55","data/texts-11.json":"d206ae98134ebb8e","data/texts-12.json":"75d5dfd4fe31ee46"};
  function vurl(u) {
    var v = ASSET_V[u];
    return v ? u + "?v=" + v : u;
  }
  var res = document.getElementById("res");
  var cnt = document.getElementById("count");
  function fail() {
    if (cnt) cnt.textContent = "";
    if (res) res.innerHTML = '<div class="empty"><span class="big">'
      + "&#x26a0;</span>Could not load the library data. Check your "
      + "connection and reload the page.</div>";
  }
  function getJSON(u) {
    return fetch(u).then(function (r) {
      if (!r.ok) throw new Error(u + " (" + r.status + ")");
      return r.json();
    });
  }
  getJSON(vurl("data/manifest.json")).then(function (man) {
    var jobs = [getJSON(vurl("data/docs.json")),
                getJSON(vurl("data/idx.json")),
                getJSON(vurl("data/meta.json")),
                getJSON(vurl("data/docpaths.json")),
                getJSON(vurl("data/docsecs.json"))];
    man.texts.forEach(function (f) {
      jobs.push(getJSON(vurl("data/" + f)));
    });
    return Promise.all(jobs).then(function (parts) {
      var texts = [];
      for (var i = 5; i < parts.length; i++) {
        texts = texts.concat(parts[i]);
      }
      window.DB = { docs: parts[0], texts: texts, idx: parts[1],
                    n: parts[2].n, dl: parts[2].dl,
                    common: parts[2].common };
      window.DOCPATHS = parts[3];
      window.DOCSECS = parts[4];
      var s = document.createElement("script");
      s.src = vurl("assets/engine.js");
      s.onerror = fail;
      document.body.appendChild(s);
    });
  }).catch(fail);
})();
