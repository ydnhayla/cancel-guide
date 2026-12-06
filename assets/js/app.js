/* 해지바로 — 검색·카테고리 필터 (외부 전송 없이 브라우저에서만 동작) */
(function () {
  "use strict";

  var search = document.getElementById("search");
  var wrap = document.querySelector(".search-wrap");
  var clearBtn = document.querySelector(".search-clear");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-cat]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".card"));
  var resultLine = document.getElementById("result-count");
  var empty = document.getElementById("empty");
  var grid = document.getElementById("grid");
  var current = "all";

  if (!cards.length) return;

  function normalize(s) {
    return (s || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function apply() {
    var q = normalize(search ? search.value : "");
    var shown = 0;
    cards.forEach(function (card) {
      var okCat = current === "all" || card.getAttribute("data-cat") === current;
      var hay = normalize(card.getAttribute("data-search"));
      var okText = !q || hay.indexOf(q) !== -1;
      var visible = okCat && okText;
      card.classList.toggle("is-hidden", !visible);
      if (visible) shown++;
    });
    if (resultLine) {
      resultLine.textContent = q || current !== "all"
        ? shown + "개 서비스"
        : "전체 " + cards.length + "개 서비스";
    }
    if (empty) empty.classList.toggle("show", shown === 0);
    if (grid) grid.setAttribute("aria-busy", "false");
    if (wrap) wrap.classList.toggle("has-value", !!(search && search.value));
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      current = chip.getAttribute("data-cat");
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      apply();
      try {
        var url = new URL(window.location.href);
        if (current === "all") url.searchParams.delete("cat");
        else url.searchParams.set("cat", current);
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (e) { /* older browsers: 필터는 그대로 동작 */ }
    });
  });

  if (search) {
    search.addEventListener("input", apply);
    search.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { search.value = ""; apply(); }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (search) { search.value = ""; search.focus(); }
      apply();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== search) {
      var tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      e.preventDefault();
      if (search) search.focus();
    }
  });

  // ?cat= 로 들어온 경우 해당 카테고리를 선택한 상태로 시작
  try {
    var cat = new URL(window.location.href).searchParams.get("cat");
    if (cat) {
      var target = chips.filter(function (c) { return c.getAttribute("data-cat") === cat; })[0];
      if (target) {
        current = cat;
        chips.forEach(function (c) { c.setAttribute("aria-pressed", c === target ? "true" : "false"); });
      }
    }
  } catch (e) { /* ignore */ }

  apply();
})();
