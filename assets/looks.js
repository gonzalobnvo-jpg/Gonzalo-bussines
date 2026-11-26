/* ==========================================================================
   Looks interactivos (hero) — looks.js
   Carrusel de modelos con profundidad → vista de un look con puntos
   (hotspots) → panel «En este look» con talles, agregar y look completo.
   Depende de theme.js (window.Theme) para carrito, dinero y avisos.
   ========================================================================== */
(() => {
  'use strict';

  const start = () => {
    if (!window.Theme) return;
    const { Cart, formatMoney, Variants, toast, $, $$, reduceMotion } = window.Theme;
    const S = (window.theme && window.theme.strings) || {};
    const isMobile = () => window.matchMedia('(max-width: 989px)').matches;

    function initLooks(root) {
      if (!root || root._looks) return;
      root._looks = true;

      const row = $('[data-row]', root);
      const looks = $$('.look', root);
      const ticks = $$('[data-tick]', root);
      const stages = $$('[data-stage-look]', root);
      const panels = $$('[data-panel-look]', root);
      const panelCount = $('[data-panel-count]', root);
      let active = -1;       // look abierto
      let current = 0;       // look centrado en el carrusel
      let lastTrigger = null;

      /* ---------- Carrusel con profundidad ---------- */
      function updateRow() {
        if (!looks.length) return;
        const center = row.scrollLeft + row.clientWidth / 2;
        let best = 0, bestDist = Infinity;
        looks.forEach((el, i) => {
          const c = el.offsetLeft + el.offsetWidth / 2;
          const dist = Math.abs(c - center) / el.offsetWidth;
          if (dist < bestDist) { bestDist = dist; best = i; }
          el.style.setProperty('--d', reduceMotion ? 0 : Math.min(dist, 2.2).toFixed(2));
        });
        current = best;
        ticks.forEach((t, i) => t.classList.toggle('is-active', i === best));
      }
      let raf;
      row.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateRow); }, { passive: true });
      window.addEventListener('resize', updateRow);
      updateRow();

      function scrollToLook(i) {
        i = Math.max(0, Math.min(looks.length - 1, i));
        const el = looks[i];
        row.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - row.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      $('[data-row-prev]', root).addEventListener('click', () => scrollToLook(current - 1));
      $('[data-row-next]', root).addEventListener('click', () => scrollToLook(current + 1));

      /* ---------- Abrir / cerrar un look ---------- */
      function open(i, trigger) {
        if (!stages[i]) return;
        lastTrigger = trigger || lastTrigger;
        active = i;
        root.dataset.state = 'focus';
        stages.forEach((s, n) => s.classList.toggle('is-active', n === i));
        panels.forEach((p, n) => p.classList.toggle('is-active', n === i));
        $('[data-stage]', root).setAttribute('aria-hidden', 'false');
        if (panelCount) panelCount.textContent = panels[i] ? panels[i].dataset.count : '';
        collapseAll(panels[i]);
        updateTotal(panels[i]);
        if (isMobile()) document.body.classList.add('is-locked');
        else {
          const top = root.getBoundingClientRect().top;
          if (top < 0 || top > 120) root.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
        setTimeout(() => { const c = $('[data-look-close]', stages[i]); c && c.focus({ preventScroll: true }); }, 80);
      }

      function close() {
        if (active < 0) return;
        root.dataset.state = 'browse';
        $('[data-stage]', root).setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-locked');
        const idx = active;
        active = -1;
        setTimeout(() => {
          if (root.dataset.state === 'browse') {
            stages.forEach((s) => s.classList.remove('is-active'));
            panels.forEach((p) => p.classList.remove('is-active'));
            if (panelCount) panelCount.textContent = '';
          }
        }, reduceMotion ? 0 : 500);
        scrollToLook(idx);
        (lastTrigger || looks[idx]).focus && (lastTrigger || looks[idx]).focus({ preventScroll: true });
      }

      root.addEventListener('click', (e) => {
        const openBtn = e.target.closest('[data-look-open]');
        if (openBtn) { open(Number(openBtn.dataset.lookOpen), openBtn); return; }
        if (e.target.closest('[data-look-close]')) { close(); return; }
        const hs = e.target.closest('[data-hotspot]');
        if (hs && panels[active]) {
          const item = $$('[data-look-item]', panels[active])[Number(hs.dataset.hotspot) - 1] ||
            $$('[data-look-item]', panels[active]).find((it) => it.dataset.number === hs.dataset.hotspot);
          const target = $$('[data-look-item]', panels[active]).find((it) => it.dataset.number === hs.dataset.hotspot) || item;
          if (target) { highlight(target, hs); if (target.dataset.multi === 'true') toggleItem(target, true); }
          return;
        }
        const tg = e.target.closest('[data-lp-toggle]');
        if (tg) { const item = tg.closest('[data-look-item]'); onToggle(item); return; }
        const addOne = e.target.closest('[data-lp-add]');
        if (addOne) { addItem(addOne.closest('[data-look-item]')); return; }
        if (e.target.closest('[data-add-look]')) addLook(e.target.closest('[data-panel-look]'));
      });

      document.addEventListener('keydown', (e) => {
        if (root.dataset.state !== 'focus' || document.querySelector('.overlay.is-open')) return;
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight' && !e.target.matches('input, textarea, select')) open((active + 1) % stages.length);
        else if (e.key === 'ArrowLeft' && !e.target.matches('input, textarea, select')) open((active - 1 + stages.length) % stages.length);
      });

      /* ---------- Hotspots ↔ panel ---------- */
      function highlight(item, hotspot) {
        const panel = item.closest('[data-panel-look]');
        $$('.lp', panel).forEach((n) => n.classList.remove('is-highlight'));
        item.classList.add('is-highlight');
        $$('.hotspot', root).forEach((h) => h.classList.toggle('is-active', h === hotspot));
        const list = $('.panel-look__list', panel);
        if (list) list.scrollTo({ top: item.offsetTop - 8, behavior: reduceMotion ? 'auto' : 'smooth' });
        setTimeout(() => item.classList.remove('is-highlight'), 1600);
      }
      root.addEventListener('mouseover', (e) => {
        const item = e.target.closest('[data-look-item]');
        $$('.hotspot', root).forEach((h) => h.classList.toggle('is-active', !!item && h.dataset.hotspot === item.dataset.number && h.closest('.stage.is-active') !== null));
      });
      root.addEventListener('mouseleave', () => $$('.hotspot', root).forEach((h) => h.classList.remove('is-active')));

      /* ---------- Prendas ---------- */
      function variantsOf(item) { return JSON.parse($('[data-variants]', item).textContent); }
      function chosen(item) {
        return $$('[data-option]', item).map((fs) => { const c = $('input:checked', fs); return c ? c.value : null; });
      }
      function variantOf(item) {
        if (item.dataset.multi !== 'true') return variantsOf(item)[0] || null;
        const opts = chosen(item);
        if (opts.some((o) => o == null)) return null;
        return Variants.find(variantsOf(item), opts) || null;
      }
      function markUnavailable(item) {
        const variants = variantsOf(item), opts = chosen(item);
        $$('[data-option]', item).forEach((fs, idx) => {
          $$('.opt__input', fs).forEach((inp) => {
            const test = opts.slice(); test[idx] = inp.value;
            const ok = variants.some((v) => v.available && v.options.every((o, k) => test[k] == null || o === test[k]));
            inp.classList.toggle('is-unavailable', !ok);
          });
        });
      }
      function collapseAll(panel, except) {
        $$('.lp', panel || root).forEach((n) => { if (n !== except) { n.classList.remove('is-open'); const t = $('[data-lp-toggle]', n); t && t.setAttribute('aria-expanded', 'false'); } });
      }
      function toggleItem(item, forceOpen) {
        const open = forceOpen === true ? true : !item.classList.contains('is-open');
        collapseAll(item.closest('[data-panel-look]'), item);
        item.classList.toggle('is-open', open);
        $('[data-lp-toggle]', item).setAttribute('aria-expanded', String(open));
      }
      function onToggle(item) {
        if (item.dataset.multi === 'true') toggleItem(item);
        else addItem(item);
      }

      root.addEventListener('change', (e) => {
        const inp = e.target.closest('.opt__input');
        const item = inp && inp.closest('[data-look-item]');
        if (!item) return;
        Variants.labels(item);
        markUnavailable(item);
        $$('.opt', item).forEach((o) => o.classList.remove('is-error'));
        const v = variantOf(item);
        const btn = $('[data-lp-add]', item);
        if (v) {
          item.dataset.price = v.price;
          item.dataset.compare = v.compare_at_price || 0;
          const p = $('[data-price]', item), c = $('[data-price-compare]', item), from = $('.price__from', item);
          if (from) from.remove();
          if (p) p.textContent = formatMoney(v.price);
          const sale = v.compare_at_price && v.compare_at_price > v.price;
          if (c) { c.hidden = !sale; if (sale) c.textContent = formatMoney(v.compare_at_price); }
          item.dataset.variant = v.id;
          if (btn) { btn.disabled = !v.available; btn.textContent = v.available ? S.addToCart : S.soldOut; }
        } else if (btn) { btn.disabled = false; btn.textContent = S.addToCart; }
        item.classList.remove('is-added');
        updateTotal(item.closest('[data-panel-look]'));
      });

      function missingOptions(item) {
        return $$('[data-option]', item).filter((fs) => !$('input:checked', fs));
      }

      async function addItem(item) {
        const name = item.dataset.productTitle;
        if (item.dataset.available === 'false') { toast(S.unavailableItems.replace('__ITEMS__', name), true); return; }
        const missing = missingOptions(item);
        if (missing.length) {
          missing.forEach((fs) => fs.classList.add('is-error'));
          toggleItem(item, true);
          toast(S.sizeMissing.replace('__ITEMS__', missing.map((m) => m.dataset.optionName).join(', ')), true);
          return;
        }
        const v = variantOf(item);
        if (!v || !v.available) { toast(S.unavailableItems.replace('__ITEMS__', name), true); return; }
        const btn = $('[data-lp-add]', item) || $('[data-lp-toggle]', item);
        btn && btn.classList.add('is-loading');
        try {
          await Cart.add([{ id: v.id, quantity: 1 }]);
          item.classList.add('is-added'); item.classList.remove('is-open');
          toast(S.added + ' · ' + name);
        } catch (err) { toast(err.message || S.error, true); }
        finally { btn && btn.classList.remove('is-loading'); }
      }

      async function addLook(panel) {
        const items = $$('[data-look-item]', panel);
        const err = $('[data-look-error]', panel);
        const showErr = (msg) => { err.textContent = msg; err.hidden = false; };
        err.hidden = true;
        const soldOut = items.filter((it) => it.dataset.available === 'false');
        if (soldOut.length) { showErr(S.unavailableItems.replace('__ITEMS__', soldOut.map((i) => i.dataset.productTitle).join(', '))); return; }
        const incomplete = items.filter((it) => missingOptions(it).length);
        if (incomplete.length) {
          incomplete.forEach((it) => missingOptions(it).forEach((fs) => fs.classList.add('is-error')));
          toggleItem(incomplete[0], true);
          showErr(S.sizeMissing.replace('__ITEMS__', incomplete.map((i) => i.dataset.productTitle).join(', ')));
          return;
        }
        const variants = items.map(variantOf);
        const bad = items.filter((it, i) => !variants[i] || !variants[i].available);
        if (bad.length) { showErr(S.unavailableItems.replace('__ITEMS__', bad.map((i) => i.dataset.productTitle).join(', '))); return; }
        const btn = $('[data-add-look]', panel);
        btn.classList.add('is-loading');
        try {
          const lookName = panel.dataset.lookName || 'Look';
          await Cart.add(variants.map((v) => ({ id: v.id, quantity: 1, properties: { _Look: lookName } })));
          items.forEach((it) => it.classList.add('is-added'));
          Cart.open();
        } catch (ex) { showErr(ex.message || S.error); }
        finally { btn.classList.remove('is-loading'); }
      }

      function updateTotal(panel) {
        if (!panel) return;
        const totalEl = $('[data-total]', panel), cmpEl = $('[data-total-compare]', panel);
        if (!totalEl) return;
        let total = 0, cmp = 0;
        $$('[data-look-item]', panel).forEach((it) => {
          const price = Number(it.dataset.price) || 0, compare = Number(it.dataset.compare) || 0;
          total += price; cmp += compare > price ? compare : price;
        });
        totalEl.textContent = formatMoney(total);
        if (cmpEl) { cmpEl.hidden = cmp <= total; if (cmp > total) cmpEl.textContent = formatMoney(cmp); }
      }

      panels.forEach(updateTotal);

      // Editor de temas: al elegir un bloque se abre ese look
      root.addEventListener('shopify:block:select', (e) => { const b = e.target.closest('[data-look-open]'); if (b) open(Number(b.dataset.lookOpen), b); });
      root.addEventListener('shopify:block:deselect', close);
    }

    $$('[data-looks]').forEach(initLooks);
    document.addEventListener('shopify:section:load', (e) => $$('[data-looks]', e.target).forEach(initLooks));
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
