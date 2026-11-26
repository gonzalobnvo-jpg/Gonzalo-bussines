/* ==========================================================================
   Premium Fashion Argentina — theme.js
   JavaScript propio, sin librerías externas. Usa delegación de eventos para
   que todo siga funcionando cuando el editor de temas recarga secciones.
   Expone window.Theme para que looks.js reutilice carrito, overlays y dinero.
   ========================================================================== */
(() => {
  'use strict';

  const T = window.theme || {};
  const R = T.routes || {};
  const S = T.strings || {};
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safe = (fn, fallback) => { try { return fn(); } catch (e) { return fallback; } };

  /* ---------- Dinero ---------- */
  function formatMoney(cents, format) {
    format = format || T.moneyFormat || '${{amount}}';
    if (typeof cents === 'string') cents = cents.replace('.', '');
    const digits = (n, precision = 2, thousands = ',', decimal = '.') => {
      if (isNaN(n) || n == null) return '0';
      const fixed = (n / 100).toFixed(precision).split('.');
      return fixed[0].replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1' + thousands) + (fixed[1] ? decimal + fixed[1] : '');
    };
    const value = format.replace(/\{\{\s*(\w+)\s*\}\}/, (m, p) => {
      switch (p) {
        case 'amount': return digits(cents, 2);
        case 'amount_no_decimals': return digits(cents, 0);
        case 'amount_with_comma_separator': return digits(cents, 2, '.', ',');
        case 'amount_no_decimals_with_comma_separator': return digits(cents, 0, '.', ',');
        case 'amount_no_decimals_with_space_separator': return digits(cents, 0, ' ');
        case 'amount_with_apostrophe_separator': return digits(cents, 2, "'", '.');
        case 'amount_with_space_separator': return digits(cents, 2, ' ', ',');
        default: return digits(cents, 2);
      }
    });
    const tmp = document.createElement('textarea');
    tmp.innerHTML = value; // decodifica entidades HTML (&#36; etc.)
    return tmp.value;
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(message, isError) {
    const el = $('[data-toast]');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    el.classList.toggle('is-error', !!isError);
    requestAnimationFrame(() => el.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.classList.remove('is-visible'); setTimeout(() => (el.hidden = true), 300); }, 3200);
  }

  /* ---------- Overlays (carrito, menú, búsqueda, modales) ---------- */
  const openStack = [];
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function openOverlay(el, trigger) {
    if (!el || el.classList.contains('is-open')) return;
    el._trigger = trigger || document.activeElement;
    el.hidden = false;
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open')));
    openStack.push(el);
    setTimeout(() => {
      const target = $('[data-search-input]', el) || $(FOCUSABLE, el);
      if (target) target.focus({ preventScroll: true });
    }, 60);
    el.dispatchEvent(new CustomEvent('overlay:open', { bubbles: true }));
  }

  function closeOverlay(el) {
    if (!el || !el.classList.contains('is-open')) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    const i = openStack.indexOf(el);
    if (i > -1) openStack.splice(i, 1);
    if (!openStack.length) document.body.classList.remove('is-locked');
    setTimeout(() => { if (!el.classList.contains('is-open')) el.hidden = true; }, reduceMotion ? 0 : 400);
    if (el._trigger && el._trigger.focus) safe(() => el._trigger.focus({ preventScroll: true }));
    el.dispatchEvent(new CustomEvent('overlay:close', { bubbles: true }));
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
      const target = $(opener.getAttribute('data-open'));
      if (target) { e.preventDefault(); openOverlay(target, opener); }
      return;
    }
    const closer = e.target.closest('[data-close]');
    if (closer) {
      const ov = closer.closest('[data-overlay]');
      if (ov) closeOverlay(ov);
    }
  });

  document.addEventListener('keydown', (e) => {
    const top = openStack[openStack.length - 1];
    if (!top) return;
    if (e.key === 'Escape') { closeOverlay(top); return; }
    if (e.key === 'Tab') {
      const items = $$(FOCUSABLE, top).filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Carrito (API nativa de Shopify) ---------- */
  const jsonHeaders = { 'Content-Type': 'application/json', Accept: 'application/json' };

  async function fetchSection(url, sectionId) {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(url + sep + 'section_id=' + encodeURIComponent(sectionId));
    if (!res.ok) throw new Error('section ' + res.status);
    const html = await res.text();
    return new DOMParser().parseFromString(html, 'text/html');
  }

  function updateCount(n) {
    $$('[data-cart-count]').forEach((el) => {
      el.textContent = n;
      el.hidden = !n;
      el.classList.add('is-bump');
      setTimeout(() => el.classList.remove('is-bump'), 350);
    });
  }

  const Cart = {
    async refresh() {
      const tasks = [];
      const drawer = $('[data-refresh-id="cart-drawer"]');
      if (drawer) {
        tasks.push(fetchSection(R.cart, 'cart-drawer').then((doc) => {
          const fresh = $('[data-refresh-id="cart-drawer"]', doc);
          if (fresh) { drawer.innerHTML = fresh.innerHTML; updateCount(Number(fresh.dataset.cartCountValue || 0)); }
        }));
      }
      const page = $('[data-refresh-id="main-cart"]');
      if (page) {
        tasks.push(fetchSection(R.cart, page.dataset.sectionId || 'main').then((doc) => {
          const fresh = $('[data-refresh-id="main-cart"]', doc);
          if (fresh) page.innerHTML = fresh.innerHTML;
        }));
      }
      try { await Promise.all(tasks); } catch (err) { toast(S.error, true); }
    },
    async add(items) {
      const res = await fetch(R.cartAdd + '.js', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ items }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message || S.error);
      await Cart.refresh();
      return data;
    },
    async change(line, quantity) {
      const drawer = $('#CartDrawer');
      drawer && drawer.classList.add('cart-drawer-loading');
      try {
        const res = await fetch(R.cartChange + '.js', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ line, quantity }) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.description || data.message || S.stockLimit);
        await Cart.refresh();
      } catch (err) {
        toast(err.message || S.error, true);
        await Cart.refresh();
      } finally { drawer && drawer.classList.remove('cart-drawer-loading'); }
    },
    open() { openOverlay($('#CartDrawer')); },
  };

  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-line-qty]');
    if (step) {
      const line = Number(step.dataset.lineQty);
      const input = $(`[data-line-input="${line}"]`, step.closest('.cart-line'));
      Cart.change(line, Math.max(0, Number(input.value) + Number(step.dataset.delta)));
      return;
    }
    const rm = e.target.closest('[data-line-remove]');
    if (rm) Cart.change(Number(rm.dataset.lineRemove), 0);
  });
  document.addEventListener('change', (e) => {
    const input = e.target.closest('[data-line-input]');
    if (input) Cart.change(Number(input.dataset.lineInput), Math.max(0, Number(input.value) || 0));
    const note = e.target.closest('[data-cart-note]');
    if (note) fetch(R.cart + '/update.js', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ note: note.value }) });
  });
  window.addEventListener('pageshow', (e) => { if (e.persisted) Cart.refresh(); });

  /* ---------- Agregar al carrito (formularios de producto) ---------- */
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-ajax-cart]');
    if (!form) return;
    e.preventDefault();
    const btn = $('[data-add-btn]', form);
    const err = $('[data-form-error]', form);
    if (btn && (btn.disabled || btn.classList.contains('is-loading'))) return;
    const id = Number($('[name="id"]', form).value);
    const qty = Number(($('[name="quantity"]', form) || { value: 1 }).value) || 1;
    if (err) err.hidden = true;
    btn && btn.classList.add('is-loading');
    try {
      await Cart.add([{ id, quantity: qty }]);
      const qv = form.closest('#QuickViewModal');
      if (qv) closeOverlay(qv);
      setTimeout(() => Cart.open(), qv ? 250 : 0);
    } catch (ex) {
      if (err) { err.textContent = ex.message; err.hidden = false; } else toast(ex.message, true);
    } finally { btn && btn.classList.remove('is-loading'); }
  });

  /* ---------- Selector de cantidad ---------- */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-qty-step]');
    if (!b) return;
    const input = $('.qty__input', b.closest('[data-qty]'));
    input.value = Math.max(Number(input.min) || 1, (Number(input.value) || 1) + Number(b.dataset.qtyStep));
  });

  /* ---------- Variantes (página de producto y vista rápida) ---------- */
  const Variants = {
    selected(root) {
      return $$('[data-option]', root).map((fs) => { const c = $('input:checked', fs); return c ? c.value : null; });
    },
    list(root) { return safe(() => JSON.parse($('[data-variants]', root).textContent), []); },
    find(variants, opts) { return variants.find((v) => v.options.every((o, i) => o === opts[i])); },
    markUnavailable(root, variants) {
      const opts = Variants.selected(root);
      $$('[data-option]', root).forEach((fs, idx) => {
        $$('.opt__input', fs).forEach((inp) => {
          const test = opts.slice(); test[idx] = inp.value;
          const v = Variants.find(variants, test);
          inp.classList.toggle('is-unavailable', !v || !v.available);
        });
      });
    },
    labels(root) {
      $$('[data-option]', root).forEach((fs) => {
        const c = $('input:checked', fs), l = $('[data-option-selected]', fs);
        if (l) l.textContent = c ? c.value : '';
      });
    },
  };

  function applyVariant(root, v) {
    const form = $('form', root);
    const idInput = $('[data-variant-id]', root);
    const btn = $('[data-add-btn]', root);
    const label = $('[data-add-label]', root);
    const stock = $('[data-availability]', root);
    const pdp = root.closest('[data-pdp]') || document;
    const priceRoots = [$('[data-price-root]', root.closest('.pdp__sticky, .qv__info') || document)].filter(Boolean);

    if (!v) {
      if (btn) btn.disabled = true;
      if (label) label.textContent = S.unavailable;
      if (stock) stock.textContent = S.unavailable;
      return;
    }
    if (idInput) idInput.value = v.id;
    if (btn) btn.disabled = !v.available;
    if (label) label.textContent = v.available ? S.addToCart : S.soldOut;
    if (stock) { stock.textContent = v.available ? S.inStock : S.soldOut; stock.removeAttribute('data-low'); }
    priceRoots.forEach((p) => {
      const cur = $('[data-price]', p), cmp = $('[data-price-compare]', p);
      const from = $('.price__from', p); if (from) from.remove();
      if (cur) cur.textContent = formatMoney(v.price);
      const sale = v.compare_at_price && v.compare_at_price > v.price;
      if (cmp) { cmp.hidden = !sale; if (sale) cmp.textContent = formatMoney(v.compare_at_price); }
      p.classList.toggle('price--sale', !!sale);
    });
    // Barra fija inferior
    const stickyPrice = $('[data-sticky-price]', pdp), stickyBtn = $('[data-sticky-submit]', pdp);
    if (stickyPrice) stickyPrice.textContent = formatMoney(v.price);
    if (stickyBtn) { stickyBtn.disabled = !v.available; stickyBtn.textContent = v.available ? S.addToCart : S.soldOut; }
    // SKU
    const skuWrap = $('[data-sku-wrap]', pdp);
    if (skuWrap) { skuWrap.hidden = !v.sku; const s = $('[data-sku]', skuWrap); if (s) s.textContent = v.sku || ''; }
    // URL + galería (solo en la página de producto)
    if (root.dataset.context === 'page') {
      safe(() => { const u = new URL(location.href); u.searchParams.set('variant', v.id); history.replaceState({}, '', u); });
      if (v.featured_media && window.Theme && Theme.gallery) Theme.gallery.goToMedia(v.featured_media.id);
    }
  }

  document.addEventListener('change', (e) => {
    const inp = e.target.closest('.opt__input');
    if (!inp) return;
    const root = inp.closest('[data-product-form-root]');
    if (!root || root.hasAttribute('data-look-root')) return;
    const variants = Variants.list(root);
    Variants.labels(root);
    Variants.markUnavailable(root, variants);
    applyVariant(root, Variants.find(variants, Variants.selected(root)));
  });

  function initProductForms(scope) {
    $$('[data-product-form-root]', scope || document).forEach((root) => {
      const variants = Variants.list(root);
      Variants.labels(root);
      if (variants.length) Variants.markUnavailable(root, variants);
    });
  }

  /* ---------- Galería de producto ---------- */
  const gallery = {
    el() { return $('[data-gallery]'); },
    track() { return $('[data-gallery-track]'); },
    index() { const t = gallery.track(); return t ? Math.round(t.scrollLeft / t.clientWidth) : 0; },
    goTo(i) {
      const t = gallery.track(); if (!t) return;
      const slides = $$('.gallery__slide', t);
      i = Math.max(0, Math.min(slides.length - 1, i));
      t.scrollTo({ left: slides[i].offsetLeft - t.offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
    },
    goToMedia(id) {
      const t = gallery.track(); if (!t) return;
      const slide = $(`[data-media-id="${id}"]`, t);
      if (slide) gallery.goTo(Number(slide.dataset.index));
    },
    sync() {
      const i = gallery.index();
      $$('[data-thumb]').forEach((b) => b.classList.toggle('is-current', Number(b.dataset.thumb) === i));
    },
  };
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-gallery-prev]')) gallery.goTo(gallery.index() - 1);
    else if (e.target.closest('[data-gallery-next]')) gallery.goTo(gallery.index() + 1);
    const th = e.target.closest('[data-thumb]');
    if (th) gallery.goTo(Number(th.dataset.thumb));
    const z = e.target.closest('[data-zoom]');
    if (z) {
      const lb = $('#Lightbox'); const img = $('[data-lightbox-img]', lb);
      img.src = z.dataset.zoom; openOverlay(lb, z);
    }
    if (e.target.closest('[data-lightbox-stage]')) closeOverlay($('#Lightbox'));
  });
  document.addEventListener('mousemove', (e) => {
    const z = e.target.closest && e.target.closest('.gallery__zoom');
    if (!z) return;
    const r = z.getBoundingClientRect();
    z.style.setProperty('--zx', ((e.clientX - r.left) / r.width) * 100 + '%');
    z.style.setProperty('--zy', ((e.clientY - r.top) / r.height) * 100 + '%');
  }, { passive: true });
  document.addEventListener('scroll', (e) => { if (e.target.matches && e.target.matches('[data-gallery-track]')) gallery.sync(); }, true);

  /* ---------- Barra fija de compra (móvil) ---------- */
  function initStickyAtc() {
    const bar = $('[data-sticky-atc]'), buy = $('.pdp .pform__buy');
    if (!bar || !buy || !('IntersectionObserver' in window)) return;
    const btn = $('[data-sticky-submit]', bar);
    new IntersectionObserver(([en]) => {
      const show = !en.isIntersecting && en.boundingClientRect.top < 0;
      bar.classList.toggle('is-visible', show);
      bar.setAttribute('aria-hidden', String(!show));
      btn.tabIndex = show ? 0 : -1;
    }).observe(buy);
    btn.addEventListener('click', () => { const f = $('.pdp .pform__form'); f && f.requestSubmit(); });
  }

  /* ---------- Vista rápida ---------- */
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-quick-view]');
    if (!b) return;
    e.preventDefault();
    const modal = $('#QuickViewModal'), content = $('[data-quick-view-content]', modal);
    content.innerHTML = `<div class="spinner" role="status"><span class="visually-hidden">${S.loading}</span></div>`;
    openOverlay(modal, b);
    try {
      const doc = await fetchSection(b.dataset.quickView, 'quick-view');
      const fresh = $('.qv', doc);
      if (!fresh) throw new Error('empty');
      content.innerHTML = '';
      content.appendChild(fresh);
      initProductForms(content);
    } catch (err) { closeOverlay(modal); location.href = b.dataset.quickView; }
  });

  /* ---------- Búsqueda predictiva ---------- */
  let searchCtrl, searchTimer;
  document.addEventListener('input', (e) => {
    const input = e.target.closest('[data-search-input]');
    if (!input) return;
    const out = $('[data-search-results]');
    clearTimeout(searchTimer);
    const q = input.value.trim();
    if (q.length < 2) { out.innerHTML = ''; return; }
    searchTimer = setTimeout(async () => {
      searchCtrl && searchCtrl.abort();
      searchCtrl = new AbortController();
      try {
        const url = `${R.searchSuggest}?q=${encodeURIComponent(q)}&section_id=predictive-search&resources[type]=product,collection,query&resources[limit]=6&resources[options][unavailable_products]=last`;
        const res = await fetch(url, { signal: searchCtrl.signal });
        if (!res.ok) throw new Error(res.status);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const sec = $('.shopify-section', doc);
        out.innerHTML = sec ? sec.innerHTML : doc.body.innerHTML;
      } catch (err) { if (err.name !== 'AbortError') out.innerHTML = ''; }
    }, 220);
  });

  /* ---------- Colección: filtros y orden sin recargar ---------- */
  async function applyFilters(form) {
    const root = $('[data-collection-root]');
    if (!root) return;
    const params = new URLSearchParams();
    new FormData(form).forEach((v, k) => { if (String(v).trim() !== '') params.append(k, v); });
    const query = params.toString();
    const url = location.pathname + (query ? '?' + query : '');
    const results = $('[data-collection-results]');
    results && results.classList.add('is-loading');
    try {
      const sectionId = root.dataset.sectionId || 'main';
      const res = await fetch(url + (query ? '&' : '?') + 'section_id=' + sectionId);
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      ['[data-collection-meta]', '[data-collection-results]', '[data-filters-body]'].forEach((sel) => {
        const cur = $(sel), nw = $(sel, doc);
        if (cur && nw) cur.innerHTML = nw.innerHTML;
      });
      history.pushState({}, '', url);
    } catch (err) { location.href = url; }
    finally { const r = $('[data-collection-results]'); r && r.classList.remove('is-loading'); }
  }
  document.addEventListener('change', (e) => {
    const form = e.target.closest('[data-filters-form]') || (e.target.matches('[data-filter-sort]') ? $('[data-filters-form]') : null);
    if (form) applyFilters(form);
  });
  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-filters-form]');
    if (form) { e.preventDefault(); applyFilters(form); }
  });
  window.addEventListener('popstate', () => { if ($('[data-collection-root]')) location.reload(); });

  /* ---------- Productos relacionados y vistos recientemente ---------- */
  async function initRecs() {
    const recs = $('[data-recs][data-url]');
    if (recs && recs.dataset.url.includes('recommendations')) {
      try {
        const res = await fetch(recs.dataset.url);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const fresh = $('[data-recs]', doc);
        if (fresh && $('.grid', fresh)) { recs.innerHTML = fresh.innerHTML; }
      } catch (e) { /* silencioso */ }
    }
  }
  const RV_KEY = 'pfa_recently_viewed';
  function initRecentlyViewed() {
    const pdp = $('[data-pdp]');
    let ids = safe(() => JSON.parse(localStorage.getItem(RV_KEY) || '[]'), []);
    if (pdp) {
      const id = Number(pdp.dataset.productId);
      ids = [id].concat(ids.filter((x) => x !== id)).slice(0, 12);
      safe(() => localStorage.setItem(RV_KEY, JSON.stringify(ids)));
    }
    const box = $('[data-recently]');
    if (!box) return;
    const current = Number(box.dataset.current);
    const others = ids.filter((x) => x !== current).slice(0, 8);
    if (!others.length) return;
    const q = others.map((i) => 'id:' + i).join(' OR ');
    fetch(box.dataset.url + '&q=' + encodeURIComponent(q))
      .then((r) => r.text())
      .then((html) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const fresh = $('[data-recently]', doc);
        if (fresh && $('.grid', fresh)) { box.innerHTML = fresh.innerHTML; box.hidden = false; }
      }).catch(() => {});
  }

  /* ---------- Varios ---------- */
  document.addEventListener('click', (e) => {
    const copy = e.target.closest('[data-copy-link]');
    if (copy) {
      const url = copy.dataset.copyLink;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast(S.linkCopied), () => prompt('', url));
    }
    const rec = e.target.closest('[data-toggle-recover]');
    if (rec) {
      e.preventDefault();
      const toShow = $(rec.getAttribute('href'));
      const toHide = toShow.id === 'recover' ? $('#login') : $('#recover');
      toShow.hidden = false; if (toHide) toHide.hidden = true;
    }
    const del = e.target.closest('[data-confirm-delete]');
    if (del && !confirm('¿Eliminar esta dirección?')) e.preventDefault();
  });
  document.addEventListener('DOMContentLoaded', () => {
    if ($('[data-recover-posted]')) { const r = $('#recover'), l = $('#login'); if (r) r.hidden = false; if (l) l.hidden = true; }
  });
  window.addEventListener('load', () => {
    if (!window.Shopify || !Shopify.CountryProvinceSelector) return;
    $$('select[name="address[country]"]').forEach((c) => {
      const p = $('select[name="address[province]"]', c.closest('form'));
      if (p) new Shopify.CountryProvinceSelector(c.id, p.id);
    });
  });

  /* ---------- Header y anuncios ---------- */
  function initHeader() {
    const header = $('[data-header]');
    if (header && !header._init) {
      header._init = true;
      let last = window.scrollY, ticking = false;
      const onScroll = () => {
        const y = window.scrollY;
        header.classList.toggle('is-scrolled', y > 8);
        if (T.hideHeaderOnScroll && !openStack.length) header.classList.toggle('is-hidden', y > last && y > 160);
        last = y; ticking = false;
      };
      window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
      onScroll();
    }
    const ann = $('[data-announcement]');
    if (ann && !ann._init) {
      ann._init = true;
      const items = $$('[data-ann-item]', ann);
      if (items.length < 2) return;
      let i = 0, timer;
      const show = (n) => { items[i].classList.remove('is-active'); i = (n + items.length) % items.length; items[i].classList.add('is-active'); };
      const start = () => { if (!reduceMotion) timer = setInterval(() => show(i + 1), 5000); };
      $('[data-ann-prev]', ann).addEventListener('click', () => { clearInterval(timer); show(i - 1); });
      $('[data-ann-next]', ann).addEventListener('click', () => { clearInterval(timer); show(i + 1); });
      start();
    }
  }

  /* ---------- Animaciones de aparición ---------- */
  let io;
  function initReveal(scope) {
    const els = $$('.reveal:not(.is-visible)', scope || document);
    const all = !T.animations || reduceMotion || !('IntersectionObserver' in window) || (window.Shopify && Shopify.designMode);
    if (all) { els.forEach((el) => el.classList.add('is-visible')); return; }
    io = io || new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
    // Seguridad: si algo falla, nunca dejamos contenido oculto
    setTimeout(() => $$('.reveal:not(.is-visible)').forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('is-visible'); }), 2500);
  }

  function init(scope) {
    initHeader(); initReveal(scope); initProductForms(scope);
  }
  document.addEventListener('DOMContentLoaded', () => {
    init(); initStickyAtc(); initRecs(); initRecentlyViewed(); gallery.sync();
  });
  document.addEventListener('shopify:section:load', (e) => { init(e.target); initStickyAtc(); initRecs(); });

  window.Theme = { formatMoney, toast, openOverlay, closeOverlay, Cart, Variants, gallery, reduceMotion, $, $$ };
})();
