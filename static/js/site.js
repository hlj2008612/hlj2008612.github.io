/* ============================================================
   site.js — progressive enhancement for CHUN HUI Doors
   Vanilla JS, no dependencies. All features degrade gracefully.
   Respects body.editing (visual editor) — navigation/lightbox
   interactions are suppressed while editing.
   ============================================================ */
(function () {
  "use strict";

  var isEditing = function () {
    return document.body && document.body.classList.contains("editing");
  };

  /* ---------- Sticky header shadow ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScrollHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScrollHeader, { passive: true });
    onScrollHeader();
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    };
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!nav.classList.contains("is-open"));
    });
    // Close menu when a real navigation link is clicked (not in edit mode).
    nav.addEventListener("click", function (e) {
      if (isEditing()) return;
      var link = e.target.closest("a");
      if (link && nav.classList.contains("is-open")) setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && e.target !== toggle) {
        setOpen(false);
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) setOpen(false);
    });
  }

  /* ---------- Back to top ---------- */
  var backTop = document.querySelector(".back-to-top");
  if (backTop) {
    var onScrollTop = function () {
      backTop.classList.toggle("is-visible", window.scrollY > 480);
    };
    window.addEventListener("scroll", onScrollTop, { passive: true });
    onScrollTop();
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealTargets = [];
  if (!isEditing() && "IntersectionObserver" in window) {
    revealTargets = Array.prototype.slice.call(
      document.querySelectorAll(
        ".json-module .json-card, .json-module .json-media, .json-section-head, .home-json-card, .json-module .sup-foot, .json-module .sup-track, .json-module .sup-node, .json-module .fq-item, .json-module .fq-orn"
      )
    );
    if (revealTargets.length) {
      var revealObserver = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              // clear the stagger delay once revealed so hover transitions stay snappy
              window.setTimeout(
                function (el) {
                  el.style.transitionDelay = "";
                },
                700,
                entry.target
              );
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
      );
      revealTargets.forEach(function (el, i) {
        el.classList.add("js-reveal");
        // stagger items within a grid
        var siblings = el.parentElement ? el.parentElement.children : [];
        var idx = Array.prototype.indexOf.call(siblings, el);
        el.style.transitionDelay = Math.min(idx, 5) * 55 + "ms";
        revealObserver.observe(el);
      });
    }
  }

  /* ---------- Image lightbox ---------- */
  if (!isEditing()) {
    var lightbox = document.createElement("div");
    lightbox.className = "ch-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.innerHTML =
      '<button class="ch-lightbox-close" type="button" aria-label="Close">&times;</button>' +
      "<img alt=\"\">";
    var lbImg = lightbox.querySelector("img");
    var lbClose = lightbox.querySelector(".ch-lightbox-close");
    document.body.appendChild(lightbox);

    var openLb = function (src, alt) {
      lbImg.src = src;
      lbImg.alt = alt || "";
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    };
    var closeLb = function () {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      setTimeout(function () { lbImg.src = ""; }, 260);
    };

    document.addEventListener("click", function (e) {
      var img = e.target.closest(
        ".json-card-media img, .json-media img, .json-gallery-main img, .case-gallery img"
      );
      if (!img) return;
      // never intercept CMS editable images
      if (img.hasAttribute("data-edit-key")) return;
      e.preventDefault();
      openLb(img.currentSrc || img.src, img.alt);
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox || e.target === lbClose || e.target === lbImg) closeLb();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLb();
    });
  }

  /* ---------- Form: lightweight validation feedback ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("form.json-form"), function (form) {
    form.addEventListener("submit", function (e) {
      var invalid = null;
      Array.prototype.forEach.call(
        form.querySelectorAll("[required]"),
        function (field) {
          var val = (field.value || "").trim();
          var ok = val.length > 0;
          if (ok && field.type === "email") {
            ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
          }
          if (!ok && !invalid) invalid = field;
        }
      );
      if (invalid) {
        e.preventDefault();
        invalid.focus();
        invalid.classList.add("is-invalid");
        setTimeout(function () { invalid.classList.remove("is-invalid"); }, 1600);
      }
    });
    Array.prototype.forEach.call(form.querySelectorAll("input, textarea"), function (field) {
      field.addEventListener("input", function () {
        field.classList.remove("is-invalid");
      });
    });
  });

  /* ---------- Contact: carry product context from product detail pages ---------- */
  var contactForm = document.querySelector("#contact-form-section form");
  if (contactForm && window.URLSearchParams) {
    var productName = new URLSearchParams(window.location.search).get("product");
    var messageField = contactForm.querySelector('textarea[name="message"]');
    if (productName && messageField && !messageField.value.trim()) {
      messageField.value = "I am interested in " + productName + ". Please share pricing, available finishes, sizing options, and lead time.";
    }
  }

  /* ---------- External links open safely ---------- */  Array.prototype.forEach.call(
    document.querySelectorAll('a[href^="http"]'),
    function (a) {
      if (a.host && a.host !== window.location.host) {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
      }
    }
  );

  /* ---------- Finish swatch switcher: click a chip to swap section background ---------- */
  Array.prototype.forEach.call(
    document.querySelectorAll(".json-finish-chip"),
    function (chip) {
      chip.addEventListener("click", function () {
        var section = chip.closest(".json-module");
        if (!section) return;
        var src = chip.getAttribute("data-bg-image");
        if (!src) return;
        section.style.setProperty("--section-image", "url('" + src + "')");
        section.classList.add("has-bg-image");
        /* Swap the inner media image to the same finish picture */
        var mediaImg = section.querySelector(".json-media img");
        if (mediaImg) {
          mediaImg.src = src;
          mediaImg.alt = "Finish: " + (chip.getAttribute("data-bg") || "");
        }
        /* Preload other finish images for instant switching */
        Array.prototype.forEach.call(
          section.querySelectorAll(".json-finish-chip[data-bg-image]"),
          function (c) {
            var i = new Image();
            i.src = c.getAttribute("data-bg-image");
          }
        );
        Array.prototype.forEach.call(
          chip.parentNode.querySelectorAll(".json-finish-chip"),
          function (c) {
            c.classList.toggle("is-active", c === chip);
          }
        );
      });
    }
  );
})();

/* ---------- Product catalogue filter (faceted, multi-select) ---------- */
(() => {
  const root = document.querySelector("[data-pg-filter]");
  if (!root) return;
  const grid = document.querySelector('[data-section="product-grid"] .json-grid');
  const row = document.getElementById("category-filter-row");
  if (!grid || !row) return;

  const countEl = root.querySelector("[data-pg-count]");
  const chipsEl = root.querySelector("[data-pg-chips]");
  const emptyEl = document.querySelector("[data-pg-empty]");
  const clearBtns = Array.prototype.slice.call(
    document.querySelectorAll("[data-pg-clear], [data-pg-clear-all]")
  );

  const dims = [
    { key: "style", label: "Style" },
    { key: "application", label: "Application" },
    { key: "color", label: "Color" },
    { key: "opening", label: "Opening Type" },
    { key: "finish", label: "Finish" }
  ];
  const attr = (key) => "f" + key.charAt(0).toUpperCase() + key.slice(1);

  const cards = Array.prototype.slice.call(grid.querySelectorAll(".json-card"));
  if (!cards.length) return;

  const meta = cards.map((card) => {
    const values = {};
    dims.forEach((dim) => {
      const raw = card.dataset[attr(dim.key)] || "";
      values[dim.key] = raw.trim();
    });
    return { card: card, values: values };
  });

  const total = meta.length;
  const active = {};
  dims.forEach((dim) => (active[dim.key] = new Set()));

  const valuesFor = (key) =>
    Array.from(new Set(meta.map((m) => m.values[key]).filter(Boolean))).sort((a, b) => a.localeCompare(b));

  const passes = (item, skipKey) =>
    dims.every((dim) => {
      if (dim.key === skipKey) return true;
      const picked = active[dim.key];
      return picked.size === 0 || picked.has(item.values[dim.key]);
    });

  const matchesCount = (skipKey) => meta.filter((m) => passes(m, skipKey)).length;

  const facetCount = (key, value) =>
    meta.filter((m) => m.values[key] === value && passes(m, key)).length;

  const plural = (n) => n + " door" + (n === 1 ? "" : "s");

  /* ---- build facets ---- */
  const facets = {};
  dims.forEach((dim) => {
    const wrap = document.createElement("div");
    wrap.className = "pg-facet";
    wrap.dataset.facet = dim.key;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pg-facet-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-haspopup", "true");
    btn.innerHTML =
      '<span class="pg-facet-label">' + dim.label + "</span>" +
      '<span class="pg-facet-value">All</span>' +
      '<svg class="pg-facet-arrow" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const menu = document.createElement("div");
    menu.className = "pg-facet-menu";
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", dim.label);
    menu.hidden = true;

    const head = document.createElement("div");
    head.className = "pg-facet-menu-head";
    head.innerHTML = '<span>' + dim.label + "</span>";
    const clearOne = document.createElement("button");
    clearOne.type = "button";
    clearOne.className = "pg-facet-clear";
    clearOne.textContent = "Clear";
    clearOne.hidden = true;
    head.appendChild(clearOne);
    menu.appendChild(head);

    const list = document.createElement("div");
    list.className = "pg-facet-list";
    menu.appendChild(list);

    const options = {};
    valuesFor(dim.key).forEach((value) => {
      const label = document.createElement("label");
      label.className = "pg-opt";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = value;
      input.addEventListener("change", () => {
        if (input.checked) active[dim.key].add(value);
        else active[dim.key].delete(value);
        update();
      });

      const box = document.createElement("span");
      box.className = "pg-opt-box";
      box.setAttribute("aria-hidden", "true");

      const text = document.createElement("span");
      text.className = "pg-opt-text";
      text.textContent = value;

      const num = document.createElement("span");
      num.className = "pg-opt-count";

      label.appendChild(input);
      label.appendChild(box);
      label.appendChild(text);
      label.appendChild(num);
      list.appendChild(label);
      options[value] = { input: input, row: label, count: num };
    });

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = menu.hidden;
      closeMenus(menu);
      menu.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
      wrap.classList.toggle("is-open", willOpen);
    });

    clearOne.addEventListener("click", (event) => {
      event.stopPropagation();
      active[dim.key].clear();
      Object.keys(options).forEach((value) => (options[value].input.checked = false));
      update();
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    row.appendChild(wrap);
    facets[dim.key] = { wrap: wrap, btn: btn, menu: menu, options: options, valueEl: btn.querySelector(".pg-facet-value"), clearOne: clearOne, label: dim.label };
  });

  const closeMenus = (except) => {
    Object.keys(facets).forEach((key) => {
      const facet = facets[key];
      if (facet.menu !== except) {
        facet.menu.hidden = true;
        facet.btn.setAttribute("aria-expanded", "false");
        facet.wrap.classList.remove("is-open");
      }
    });
  };
  document.addEventListener("click", () => closeMenus());
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenus();
  });

  /* ---- chips ---- */
  const renderChips = () => {
    chipsEl.innerHTML = "";
    let count = 0;
    dims.forEach((dim) => {
      active[dim.key].forEach((value) => {
        count += 1;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "pg-chip";
        chip.innerHTML = '<span class="pg-chip-dim">' + dim.label + "</span>" + value + '<span class="pg-chip-x" aria-hidden="true">&times;</span>';
        chip.setAttribute("aria-label", "Remove filter " + dim.label + ": " + value);
        chip.addEventListener("click", () => {
          active[dim.key].delete(value);
          const opt = facets[dim.key].options[value];
          if (opt) opt.input.checked = false;
          update();
        });
        chipsEl.appendChild(chip);
      });
    });
    chipsEl.hidden = count === 0;
  };

  /* ---- main update ---- */
  const update = () => {
    let visible = 0;

    meta.forEach((item) => {
      const show = dims.every((dim) => active[dim.key].size === 0 || active[dim.key].has(item.values[dim.key]));
      item.card.hidden = !show;
      if (show) visible += 1;
    });

    dims.forEach((dim) => {
      const facet = facets[dim.key];
      const picked = active[dim.key];
      Object.keys(facet.options).forEach((value) => {
        const opt = facet.options[value];
        const n = facetCount(dim.key, value);
        opt.count.textContent = n;
        opt.input.checked = picked.has(value);
        opt.row.classList.toggle("is-checked", picked.has(value));
        opt.row.classList.toggle("is-empty", n === 0 && !picked.has(value));
      });
      facet.btn.classList.toggle("is-active", picked.size > 0);
      facet.clearOne.hidden = picked.size === 0;
      if (picked.size === 0) facet.valueEl.textContent = "All";
      else if (picked.size === 1) facet.valueEl.textContent = Array.from(picked)[0];
      else facet.valueEl.textContent = picked.size + " selected";
    });

    if (countEl) {
      countEl.textContent = visible === total ? plural(total) : visible + " of " + plural(total);
      countEl.classList.toggle("is-filtered", visible !== total);
    }

    const hasFilters = dims.some((dim) => active[dim.key].size > 0);
    clearBtns.forEach((btn) => (btn.hidden = !hasFilters));
    if (emptyEl) emptyEl.hidden = visible !== 0;
    grid.hidden = visible === 0;

    renderChips();
    syncUrl();
  };

  /* ---- URL sync ---- */
  const syncUrl = () => {
    if (!window.history || !window.history.replaceState) return;
    const params = new URLSearchParams(window.location.search);
    params.delete("category");
    dims.forEach((dim) => {
      params.delete(dim.key);
      active[dim.key].forEach((value) => params.append(dim.key, value));
    });
    const qs = params.toString();
    const next = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
    window.history.replaceState(null, "", next);
  };

  const applyParams = () => {
    const params = new URLSearchParams(window.location.search);
    dims.forEach((dim) => {
      const values = params.getAll(dim.key);
      values.forEach((value) => {
        if (facets[dim.key].options[value]) active[dim.key].add(value);
      });
    });

    /* legacy links from the Categories section: /products/?category=modern-minimalist-doors */
    const legacy = (params.get("category") || "").trim().toLowerCase();
    if (legacy && active.style.size === 0) {
      const hit = valuesFor("style").find((style) => {
        const key = style.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return legacy.indexOf(key) === 0 || legacy.indexOf(key) > -1;
      });
      if (hit) active.style.add(hit);
    }

    document.querySelectorAll('[data-section="product-series-entry"] [data-product-category]').forEach((card) => {
      const key = (card.dataset.productCategory || "").toLowerCase();
      card.classList.toggle("is-active", Boolean(legacy) && legacy.indexOf(key.replace(/-doors$/, "")) === 0);
    });
  };

  applyParams();
  update();

  /* clear buttons */
  clearBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      dims.forEach((dim) => active[dim.key].clear());
      dims.forEach((dim) => {
        Object.keys(facets[dim.key].options).forEach((value) => (facets[dim.key].options[value].input.checked = false));
      });
      update();
    });
  });
})();

/* ---------- Case Studies category filter ---------- */
(() => {
  const root = document.querySelector("[data-case-filter]");
  if (!root) return;
  const grid = document.querySelector('[data-section="case-grid"] .json-grid');
  if (!grid) return;
  const facet = root.querySelector("[data-case-facet]");
  const btn = facet ? facet.querySelector(".pg-facet-btn") : null;
  const menu = facet ? facet.querySelector(".pg-facet-menu") : null;
  const valueEl = btn ? btn.querySelector(".pg-facet-value") : null;
  const options = [...root.querySelectorAll("[data-case-option]")];
  const countEl = root.querySelector("[data-case-count]");
  const cards = [...grid.querySelectorAll("[data-case-category]")];
  if (!btn || !menu || !options.length || !cards.length) return;
  const normalize = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  const labelFor = (target) => {
    const hit = options.find((opt) => normalize(opt.dataset.value) === target);
    const text = hit ? hit.querySelector(".pg-opt-text") : null;
    return text ? text.textContent.trim() : "";
  };

  let empty = grid.parentElement.querySelector(".json-filter-empty");
  if (!empty) {
    empty = document.createElement("p");
    empty.className = "json-filter-empty";
    empty.textContent = "No case studies in this category yet. Please check back soon.";
    empty.hidden = true;
    grid.parentElement.appendChild(empty);
  }

  const closeMenu = () => {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    facet.classList.remove("is-open");
  };

  const apply = (value) => {
    const target = normalize(value) || "all";
    let visible = 0;
    cards.forEach((card) => {
      const show = target === "all" || normalize(card.dataset.caseCategory) === target;
      card.hidden = !show;
      if (show) visible += 1;
    });
    options.forEach((opt) => opt.classList.toggle("is-checked", normalize(opt.dataset.value) === target));
    if (valueEl) valueEl.textContent = labelFor(target);
    if (countEl) {
      countEl.textContent = visible + (visible === 1 ? " project" : " projects");
      countEl.classList.toggle("is-filtered", target !== "all");
    }
    empty.hidden = visible > 0;
  };

  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = menu.hidden;
    closeMenu();
    if (willOpen) {
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      facet.classList.add("is-open");
    }
  });
  options.forEach((opt) =>
    opt.addEventListener("click", () => {
      apply(opt.dataset.value);
      closeMenu();
    })
  );
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  apply("all");
})();

/* ---------- News category filter ---------- */
(() => {
  const root = document.querySelector("[data-news-filter]");
  if (!root) return;
  const grid = document.querySelector('[data-section="news-display"] .json-grid');
  if (!grid) return;
  const facet = root.querySelector("[data-news-facet]");
  const btn = facet ? facet.querySelector(".pg-facet-btn") : null;
  const menu = facet ? facet.querySelector(".pg-facet-menu") : null;
  const valueEl = btn ? btn.querySelector(".pg-facet-value") : null;
  const options = [...root.querySelectorAll("[data-news-option]")];
  const countEl = root.querySelector("[data-news-count]");
  const cards = [...grid.querySelectorAll("[data-news-category]")];
  if (!btn || !menu || !options.length || !cards.length) return;
  const normalize = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  const labelFor = (target) => {
    const hit = options.find((opt) => normalize(opt.dataset.value) === target);
    const text = hit ? hit.querySelector(".pg-opt-text") : null;
    return text ? text.textContent.trim() : "";
  };

  let empty = grid.parentElement.querySelector(".json-filter-empty");
  if (!empty) {
    empty = document.createElement("p");
    empty.className = "json-filter-empty";
    empty.textContent = "No articles in this category yet. Please check back soon.";
    empty.hidden = true;
    grid.parentElement.appendChild(empty);
  }

  const closeMenu = () => {
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    facet.classList.remove("is-open");
  };

  const apply = (value) => {
    const target = normalize(value) || "all";
    let visible = 0;
    cards.forEach((card) => {
      const show = target === "all" || normalize(card.dataset.newsCategory) === target;
      card.hidden = !show;
      if (show) visible += 1;
    });
    options.forEach((opt) => opt.classList.toggle("is-checked", normalize(opt.dataset.value) === target));
    if (valueEl) valueEl.textContent = labelFor(target);
    if (countEl) {
      countEl.textContent = visible + (visible === 1 ? " article" : " articles");
      countEl.classList.toggle("is-filtered", target !== "all");
    }
    empty.hidden = visible > 0;
  };

  btn.addEventListener("click", (event) => {
    event.stopPropagation();
    const willOpen = menu.hidden;
    closeMenu();
    if (willOpen) {
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      facet.classList.add("is-open");
    }
  });
  options.forEach((opt) =>
    opt.addEventListener("click", () => {
      apply(opt.dataset.value);
      closeMenu();
    })
  );
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  apply("all");
})();

/* ---------- Latest Articles marquee (News page) ---------- */
(() => {
  const grid = document.querySelector('[data-section="article-main-content"] .json-grid');
  if (!grid || grid.children.length < 2 || grid.dataset.marqueeReady) return;
  grid.dataset.marqueeReady = "1";

  const wrap = document.createElement("div");
  wrap.className = "news-marquee";
  grid.parentNode.insertBefore(wrap, grid);
  wrap.appendChild(grid);

  const buildSet = (fromCards) => {
    const set = document.createElement("div");
    set.className = "news-marquee-set";
    fromCards.forEach((card) => set.appendChild(card));
    return set;
  };

  const cards = [...grid.children];
  const setA = buildSet(cards);
  const setB = setA.cloneNode(true);
  setB.setAttribute("data-pagefind-ignore", "");
  setB.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  grid.innerHTML = "";
  grid.appendChild(setA);
  grid.appendChild(setB);
  grid.classList.add("is-marquee");
  grid.querySelectorAll(".js-reveal").forEach((el) => {
    el.classList.add("is-in");
    el.style.transitionDelay = "";
  });

  const fit = () => {
    const w = wrap.clientWidth;
    if (w <= 0) return;
    const per = w > 900 ? 3 : (w > 640 ? 2 : 1);
    const gap = 24;
    let cw = (w - (per - 1) * gap) / per;
    if (per === 1) cw = Math.min(w * 0.86, 420);
    grid.style.setProperty("--card-w", Math.round(cw) + "px");
  };
  fit();
  window.addEventListener("resize", fit);
})();

/* ---------- Support track: node interactions ---------- */
(function () {
  if (!window.matchMedia) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover)").matches) return;
  document.querySelectorAll(".sup-track").forEach(function (track) {
    var nodes = track.querySelectorAll(".sup-node");
    nodes.forEach(function (node) {
      node.addEventListener("mouseenter", function () {
        nodes.forEach(function (other) {
          other.classList.toggle("is-dimmed", other !== node);
        });
      });
      node.addEventListener("mouseleave", function () {
        nodes.forEach(function (other) {
          other.classList.remove("is-dimmed");
        });
      });
    });
  });
})();

/* ---------- FAQ quick accordion: one open at a time ---------- */
(function () {
  document.querySelectorAll("[data-faq-accordion]").forEach(function (list) {
    var items = Array.prototype.slice.call(list.querySelectorAll(".fq-item"));
    items.forEach(function (item) {
      var btn = item.querySelector(".fq-q");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var wasOpen = item.classList.contains("is-open");
        items.forEach(function (other) {
          other.classList.remove("is-open");
          var ob = other.querySelector(".fq-q");
          if (ob) ob.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });
  });
})();


/* ---------- Finish Decor: swatch board interactive preview (migrated) ---------- */
(function () {
  'use strict';

  // 本块为独立作用域，需自行定义编辑器判断（此前引用外层 isEditing 会在非编辑页抛错，导致后续脚本中断）
  var isEditing = function () {
    return document.body && document.body.classList.contains("editing");
  };

  var root = document.querySelector('[data-finish-decor]');
  if (!root) return;

  var photo = root.querySelector('.json-finish-photo');
  var options = Array.prototype.slice.call(root.querySelectorAll('[data-finish-option]'));
  if (!photo || !options.length) return;

  var media = root.querySelector('.json-finish-media');
  var caption = root.querySelector('[data-finish-caption]');
  var capName = root.querySelector('[data-finish-caption-name]');
  var capNote = root.querySelector('[data-finish-caption-note]');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var defaultSrc = photo.getAttribute('data-finish-default') || photo.getAttribute('src');
  var defaultAlt = photo.getAttribute('data-finish-default-alt') || photo.getAttribute('alt') || '';
  // 默认预览图对应的饰面文案：让未点击时大图也带名称，不至于是一块无名的纹理
  var defaultName = options[0] ? options[0].getAttribute('data-finish-name') : '';
  var defaultNote = options[0] ? options[0].getAttribute('data-finish-note') : '';
  var current = null;           // 当前选中的按钮
  var swapToken = 0;            // 防止快速点击时旧回调覆盖新图
  var prefetched = {};

  function prefetch(src) {
    if (!src || prefetched[src]) return;
    prefetched[src] = true;
    var img = new Image();
    img.src = src;
  }

  function showCaption(name, note) {
    if (!caption) return;
    if (!name) {
      caption.classList.remove('is-visible');
      window.setTimeout(function () {
        if (!caption.classList.contains('is-visible')) caption.hidden = true;
      }, reduceMotion ? 0 : 300);
      return;
    }
    if (capName) capName.textContent = name;
    if (capNote) {
      capNote.textContent = note || '';
      capNote.hidden = !note;
    }
    caption.hidden = false;
    // 让 hidden 移除后再触发过渡（setTimeout 在后台标签页同样可靠）
    window.setTimeout(function () {
      caption.classList.add('is-visible');
    }, 20);
  }

  function swapImage(src, alt) {
    if (!src) return;
    if (photo.getAttribute('src') === src) return;

    var token = ++swapToken;
    var done = false;

    function commit() {
      if (done || token !== swapToken) return;
      done = true;
      photo.src = src;
      photo.alt = alt || '';
      if (media) media.classList.add('has-preview');
      // 用 setTimeout 而非 rAF：后台标签页里 rAF 会被节流，图片可能一直停在透明状态
      window.setTimeout(function () {
        if (token === swapToken) photo.classList.remove('is-swapping');
      }, 30);
    }

    if (reduceMotion) {
      commit();
      return;
    }

    photo.classList.add('is-swapping');
    prefetch(src);
    var probe = new Image();
    probe.onload = commit;
    probe.onerror = commit;
    probe.src = src;
    // 网速慢时的兜底，避免长时间空白
    window.setTimeout(commit, 700);
  }

  function resetToDefault() {
    current = null;
    options.forEach(function (btn) {
      btn.classList.remove('is-active');
      btn.setAttribute('aria-pressed', 'false');
    });
    if (photo.getAttribute('src') !== defaultSrc) swapImage(defaultSrc, defaultAlt);
    if (media) media.classList.remove('has-preview');
    showCaption(defaultName, defaultNote);
  }

  function select(btn) {
    if (btn === current) {
      resetToDefault();
      return;
    }
    options.forEach(function (other) {
      var on = other === btn;
      other.classList.toggle('is-active', on);
      other.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    current = btn;
    swapImage(btn.getAttribute('data-finish-image'), btn.getAttribute('data-finish-alt'));
    showCaption(btn.getAttribute('data-finish-name'), btn.getAttribute('data-finish-note'));
  }

  // 初始状态：大图就是第一块饰面，把名称同步显示在图上
  showCaption(defaultName, defaultNote);

  options.forEach(function (btn, index) {
    btn.addEventListener('click', function () {
      select(btn);
    });
    // 悬停/聚焦时预取，点击后立刻出图
    var warm = function () {
      prefetch(btn.getAttribute('data-finish-image'));
    };
    btn.addEventListener('mouseenter', warm);
    btn.addEventListener('focus', warm);

    // 方向键在网格内移动焦点
    btn.addEventListener('keydown', function (event) {
      var key = event.key;
      var step = 0;
      var cols = 2;
      var next = -1;

      if (key === 'ArrowRight') next = index + 1;
      else if (key === 'ArrowLeft') next = index - 1;
      else if (key === 'ArrowDown') next = index + cols;
      else if (key === 'ArrowUp') next = index - cols;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = options.length - 1;
      else return;

      if (next >= 0 && next < options.length) {
        event.preventDefault();
        options[next].focus();
      }
    });
  });

  // 触屏设备上把提示文案换成更贴切的说法
  if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
    var hint = root.querySelector('.json-finish-hint');
    if (hint) hint.textContent = 'Tap a finish to preview the material.';
  }

  /* ---------- Cookie notice (placeholder consent, localStorage) ---------- */
  var cookieNotice = document.querySelector('[data-cookie-notice]');
  if (cookieNotice && !isEditing()) {
    var COOKIE_KEY = 'ch_cookie_choice';
    var stored = null;
    try { stored = window.localStorage.getItem(COOKIE_KEY); } catch (e) {}
    if (!stored) {
      // small delay so it appears after the page settles
      window.setTimeout(function () { cookieNotice.hidden = false; }, 1200);
    }
    var dismiss = function (choice) {
      try { window.localStorage.setItem(COOKIE_KEY, choice); } catch (e) {}
      cookieNotice.hidden = true;
    };
    var acceptBtn = cookieNotice.querySelector('[data-cookie-accept]');
    var rejectBtn = cookieNotice.querySelector('[data-cookie-reject]');
    if (acceptBtn) acceptBtn.addEventListener('click', function () { dismiss('accepted'); });
    if (rejectBtn) rejectBtn.addEventListener('click', function () { dismiss('rejected'); });
  }

  /* ---------- Language switch (PLACEHOLDER UI) ----------
     Currently only toggles the active state and remembers the choice.
     Wire this up to real translated content before production. */
  var langSwitch = document.querySelector('[data-lang-switch]');
  if (langSwitch && !isEditing()) {
    var LANG_KEY = 'ch_lang_choice';
    var opts = Array.prototype.slice.call(langSwitch.querySelectorAll('[data-lang]'));
    var setActive = function (code) {
      opts.forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-lang') === code); });
    };
    var saved = null;
    try { saved = window.localStorage.getItem(LANG_KEY); } catch (e) {}
    if (saved) setActive(saved);
    opts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = btn.getAttribute('data-lang');
        setActive(code);
        try { window.localStorage.setItem(LANG_KEY, code); } catch (e) {}
        // Placeholder: real i18n content switch to be connected.
        document.documentElement.setAttribute('lang', code === 'ZH' ? 'zh-CN' : 'en');
      });
    });
  }
})();

/* ---------- Featured Showcase carousel (Case Studies) ---------- */
(() => {
  const grid = document.querySelector('[data-section="featured-cases"] .json-grid');
  if (!grid || grid.dataset.fcReady) return;
  const cards = [...grid.children].filter((c) => c.tagName === "ARTICLE");
  if (cards.length < 2) return;
  grid.dataset.fcReady = "1";

  const shell = document.createElement("div");
  shell.className = "fc-carousel";
  grid.parentNode.insertBefore(shell, grid);
  shell.appendChild(grid);
  grid.classList.add("fc-track");

  const controls = document.createElement("div");
  controls.className = "fc-controls";
  controls.innerHTML =
    '<button type="button" class="fc-arrow fc-prev" aria-label="Previous project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<div class="fc-dots" role="tablist" aria-label="Select project"></div>' +
    '<button type="button" class="fc-arrow fc-next" aria-label="Next project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  shell.appendChild(controls);

  const dotsBox = controls.querySelector(".fc-dots");
  const dots = cards.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "fc-dot" + (i === 0 ? " is-active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Project " + (i + 1));
    b.dataset.index = String(i);
    dotsBox.appendChild(b);
    return b;
  });

  const maxScroll = () => Math.max(1, grid.scrollWidth - grid.clientWidth);
  const slideStep = () => maxScroll() / (cards.length - 1);

  const activeIndex = () => {
    const p = grid.scrollLeft / maxScroll();
    return Math.max(0, Math.min(cards.length - 1, Math.round(p * (cards.length - 1))));
  };
  const sync = () => {
    const idx = activeIndex();
    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === idx);
      d.setAttribute("aria-selected", i === idx ? "true" : "false");
    });
    controls.querySelector(".fc-prev").disabled = grid.scrollLeft <= 2;
    controls.querySelector(".fc-next").disabled = grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 2;
  };
  const goto = (i) => {
    const clamped = Math.max(0, Math.min(cards.length - 1, i));
    grid.scrollTo({ left: (maxScroll() * clamped) / (cards.length - 1), behavior: "smooth" });
  };
  const nudge = (dir) => {
    grid.scrollTo({ left: grid.scrollLeft + dir * slideStep(), behavior: "smooth" });
  };

  controls.querySelector(".fc-prev").addEventListener("click", () => nudge(-1));
  controls.querySelector(".fc-next").addEventListener("click", () => nudge(1));
  dots.forEach((d, i) => d.addEventListener("click", () => goto(i)));

  let raf;
  grid.addEventListener("scroll", () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(sync);
  }, { passive: true });

  let down = false, startX = 0, startScroll = 0, moved = false;
  grid.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    down = true; moved = false; startX = e.clientX; startScroll = grid.scrollLeft;
  });
  grid.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) { moved = true; grid.scrollLeft = startScroll - dx; }
  });
  const endDrag = () => { if (down && moved) goto(activeIndex()); down = false; };
  grid.addEventListener("pointerup", endDrag);
  grid.addEventListener("pointerleave", endDrag);
  grid.addEventListener("pointercancel", endDrag);
  grid.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);

  grid.querySelectorAll(".js-reveal").forEach((el) => { el.classList.add("is-in"); el.style.transitionDelay = ""; });
  sync();
  window.addEventListener("resize", sync);

  /* 自动轮播：每 4.5s 前进一张，末张后回到首张循环；悬停/聚焦/隐藏/编辑模式暂停 */
  (function autoplay() {
    if (document.body && document.body.classList.contains("editing")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var DELAY = 4500;
    var timer = null;
    var paused = false;

    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { if (!timer && !paused && !document.hidden) timer = setInterval(advance, DELAY); }
    function advance() {
      var next = activeIndex() + 1;
      if (next > cards.length - 1) next = 0; // 末张后回到首张，循环播放
      goto(next);
    }

    shell.addEventListener("mouseenter", function () { paused = true; stop(); });
    shell.addEventListener("mouseleave", function () { paused = false; start(); });
    shell.addEventListener("focusin", function () { paused = true; stop(); });
    shell.addEventListener("focusout", function (e) {
      if (!shell.contains(e.relatedTarget)) { paused = false; start(); }
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
  })();
})();

/* ---------- Auto-hide header: hide on scroll down, reveal on scroll up / hover top ---------- */
(function () {
  var header = document.querySelector(".site-header");
  if (!header) return;
  // 可视化编辑器里不接管导航行为
  if (document.body && document.body.classList.contains("editing")) return;

  var nav = document.getElementById("primary-nav");
  var lastY = window.scrollY;
  var threshold = 140;   // 滚动超过该距离才允许收起，首屏附近始终显示
  var hidden = false;
  var topHover = false;

  function setHidden(v) {
    if (hidden === v) return;
    hidden = v;
    header.classList.toggle("nav-hidden", v);
  }

  function onScroll() {
    var y = window.scrollY;
    var dy = y - lastY;
    // 移动菜单展开时保持显示
    if (nav && nav.classList.contains("is-open")) {
      setHidden(false);
      lastY = y;
      return;
    }
    if (y <= threshold || topHover) {
      setHidden(false);
    } else if (dy > 4) {
      setHidden(true);   // 向下滚动 → 收起
    } else if (dy < -4) {
      setHidden(false);  // 向上滚动 → 显现
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // 鼠标移到页面顶部感应带时显现
  document.addEventListener("mousemove", function (e) {
    var inTop = e.clientY <= 70;
    if (inTop !== topHover) {
      topHover = inTop;
      if (inTop) setHidden(false);
    }
  }, { passive: true });

  // 键盘 Tab 聚焦到导航内部时显现，保证可访问性
  header.addEventListener("focusin", function () { setHidden(false); });

  onScroll();
})();

/* ---------- Manufacturer parallax banner: fixed-height band, image drifts on scroll ---------- */
(() => {
  var band = document.querySelector("[data-parallax-banner]");
  if (!band) return;
  var media = band.querySelector(".pxb-media");
  if (!media) return;
  // 编辑模式与减少动态偏好下禁用视差，避免干扰换图与可访问性
  var editing = document.body && document.body.classList.contains("editing");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (editing || reduce) return;

  var RANGE = 115; // 最大位移像素（图片层比容器上下各多 35%，可安全移动）
  var GAIN = 1.7;  // 灵敏度增益：放大视口中央附近的位移，让效果更明显
  var raf = 0;
  function update() {
    raf = 0;
    var rect = band.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.bottom < 0 || rect.top > vh) return; // 视口外不做计算
    // 进度：1（区块刚从底部进入）→ -1（刚从顶部离开），中心为 0
    var progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
    progress = Math.max(-1, Math.min(1, progress * GAIN));
    // 取负号：向下滚动时图片向下走（同向跟随），与参考站效果一致
    media.style.setProperty("--pxb-shift", (-progress * RANGE).toFixed(1) + "px");
  }
  function onScroll() {
    if (!raf) raf = window.requestAnimationFrame(update);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
})();

/* ---------- Product detail gallery: 3s autoplay + arrow buttons + left/right keys ---------- */
(() => {
  const galleries = document.querySelectorAll(".door-product-gallery");
  if (!galleries.length) return;
  const INTERVAL = 2000;

  galleries.forEach((gallery) => {
    const mainImg = gallery.querySelector(".door-product-main-media img");
    const row = gallery.querySelector(".door-product-thumb-row");
    if (!mainImg || !row) return;
    const thumbs = Array.from(row.querySelectorAll("button.door-product-thumb"));
    if (thumbs.length < 2) return;
    const prevBtn = row.querySelector(".door-product-thumb-prev");
    const nextBtn = row.querySelector(".door-product-thumb-next");
    const srcs = thumbs.map((b) => {
      const im = b.querySelector("img");
      return im ? im.getAttribute("src") : "";
    });
    const valid = srcs.map((s, i) => (s ? i : -1)).filter((i) => i >= 0);
    if (valid.length < 2) return;

    let idx = 0;
    let timer = 0;
    let inView = true;
    let hovered = false;
    let focused = false;

    function show(i, userInitiated) {
      idx = ((i % valid.length) + valid.length) % valid.length;
      const src = srcs[valid[idx]];
      if (src && mainImg.getAttribute("src") !== src) {
        mainImg.setAttribute("src", src);
        // restart fade-in animation
        mainImg.classList.remove("is-switching");
        void mainImg.offsetWidth;
        mainImg.classList.add("is-switching");
      }
      valid.forEach((realIndex, k) => {
        const b = thumbs[realIndex];
        const active = k === idx;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      if (userInitiated) restart();
    }

    function shouldRun() {
      return inView && !hovered && !focused && !document.hidden;
    }
    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    }
    function start() {
      if (timer || !shouldRun()) return;
      timer = window.setInterval(() => {
        if (!shouldRun()) return;
        show(idx + 1, false);
      }, INTERVAL);
    }
    function restart() {
      stop();
      start();
    }

    // click thumbnail to view it
    valid.forEach((realIndex, k) => {
      thumbs[realIndex].addEventListener("click", () => show(k, true));
    });
    // arrow buttons
    if (prevBtn) prevBtn.addEventListener("click", () => show(idx - 1, true));
    if (nextBtn) nextBtn.addEventListener("click", () => show(idx + 1, true));

    // pause on hover / focus
    gallery.addEventListener("mouseenter", () => { hovered = true; stop(); });
    gallery.addEventListener("mouseleave", () => { hovered = false; start(); });
    gallery.addEventListener("focusin", () => { focused = true; stop(); });
    gallery.addEventListener("focusout", () => {
      focused = false;
      window.setTimeout(() => {
        if (!gallery.contains(document.activeElement)) start();
        else focused = true;
      }, 0);
    });

    // keyboard left/right arrows (works anywhere on the product page while gallery is on screen)
    document.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!inView || document.querySelector(".modal, dialog[open]")) return;
      e.preventDefault();
      show(idx + (e.key === "ArrowRight" ? 1 : -1), true);
    });

    // run only while gallery is in viewport & tab visible
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          inView = entry.isIntersecting;
          if (inView) start(); else stop();
        });
      }, { threshold: 0.15 });
      io.observe(gallery);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop(); else start();
    });

    show(0, false);
    start();
  });
})();
