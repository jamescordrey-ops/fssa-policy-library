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
  var ASSET_V = {"assets/engine.js":"38d7e97c23fb7319","data/docpaths.json":"9b7be5ed3286c438","data/docs.json":"1e3bd1fcd9ca469b","data/docsecs.json":"373d41a9ea63b92a","data/idx.json":"8ca36165e2f4f5b3","data/manifest.json":"f902e8d67a84da6d","data/meta.json":"22613f1c00f70308","data/texts-00.json":"0eac29b39e310182","data/texts-01.json":"c0baf58664a24c56","data/texts-02.json":"c142042065c21b9c","data/texts-03.json":"b5acc7f5c6bb443c","data/texts-04.json":"ebd3dfde3efe3ba7","data/texts-05.json":"c0bcef15e4d635df","data/texts-06.json":"f76029770b0af3ac","data/texts-07.json":"b407d136e1f0e664","data/texts-08.json":"f7c65d5f6508df6c","data/texts-09.json":"cdd18f4549c92589","data/texts-10.json":"4c9cec2a81c82335","data/texts-11.json":"6c2e13d6a7da0dbb","data/texts-12.json":"791b44539f9a1fa0"};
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
