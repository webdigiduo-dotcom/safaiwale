/* ==========================================================================
   Safaiwale: House cleaning services page
   Runs after main.js, which already handles the header, reveals, integer
   counters, reviews marquee, FAQ accordion and the bottom quote form.
   Vanilla JavaScript, no libraries.
   ========================================================================== */
(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '919773813546',
    phoneDisplay: '72900 03940',
    // Published "House/Home Deep Cleaning Price List" (starting prices)
    tiers: [
      { name: 'Studio or apartment', max: 400, range: 'Up to 400 sq ft', price: 2500 },
      { name: '1 BHK', max: 600, range: '401 to 600 sq ft', price: 4000 },
      { name: '2 BHK', max: 1000, range: '601 to 1,000 sq ft', price: 5000 },
      { name: '3 BHK', max: 1500, range: '1,001 to 1,500 sq ft', price: 6000 },
      { name: '4 BHK', max: 2100, range: '1,501 to 2,100 sq ft', price: 7000 },
      { name: '4 BHK large', max: 2500, range: '2,101 to 2,500 sq ft', price: 8000 },
      { name: '5 BHK', max: 3000, range: '2,501 to 3,000 sq ft', price: 9500 },
      { name: 'Villa', max: 4000, range: '3,001 to 4,000 sq ft', price: 11999 },
      { name: 'Large villa', max: 5000, range: '4,001 to 5,000 sq ft', price: 14999 },
    ],
    onlineDiscount: 0.1,
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = new Intl.NumberFormat('en-IN');
  const rupees = (n) => `₹${fmt.format(Math.round(n))}`;
  const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const phoneOk = (v) => /^(?:91|0)?[6-9]\d{9}$/.test(String(v).replace(/\D/g, ''));
  const hasIO = 'IntersectionObserver' in window;

  function tween(from, to, dur, onUpdate, done) {
    if (reduced || from === to) { onUpdate(to); if (done) done(); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      onUpdate(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step);
      else if (done) done();
    };
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     Hero: word-by-word headline
     ------------------------------------------------------------------------ */
  (() => {
    const title = $('[data-split]');
    if (!title) return;
    if (!reduced) {
      let i = 0;
      Array.from(title.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            w.style.setProperty('--i', i++);
            w.textContent = part;
            frag.appendChild(w);
          });
          title.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          // The highlighted phrase moves as one piece so its underline stays intact
          node.classList.add('w');
          node.style.setProperty('--i', i++);
        }
      });
    }
    title.classList.add('is-split');
  })();

  /* ------------------------------------------------------------------------
     Hero: soap bubbles, background video
     ------------------------------------------------------------------------ */
  const hero = $('[data-hh]');

  (() => {
    const box = $('[data-bubbles]');
    if (!box || reduced) return;
    const n = innerWidth < 760 ? 9 : 18;
    for (let k = 0; k < n; k++) {
      const b = document.createElement('span');
      b.className = 'bubble';
      const size = 8 + Math.pow(Math.random(), 1.6) * 46;
      b.style.cssText = [
        `--x:${(Math.random() * 100).toFixed(1)}%`,
        `--s:${size.toFixed(0)}px`,
        `--t:${(11 + Math.random() * 13).toFixed(1)}s`,
        `--delay:${(-Math.random() * 24).toFixed(1)}s`,
        `--sway:${(Math.random() * 70 - 35).toFixed(0)}px`,
        `--o:${(0.35 + Math.random() * 0.5).toFixed(2)}`,
      ].join(';');
      box.appendChild(b);
    }
    const setH = () => box.style.setProperty('--h', `${box.offsetHeight + 140}px`);
    setH();
    addEventListener('resize', setH);
  })();

  (() => {
    const video = $('[data-hh-video]');
    const toggle = $('[data-hh-toggle]');
    if (!hero || !video || !toggle) return;
    const conn = navigator.connection;
    const saveData = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')));
    const wide = matchMedia('(min-width: 760px)');
    let loaded = false;
    let stopped = false;
    let inView = true;

    function update() {
      if (!loaded) return;
      if (inView && !stopped && !document.hidden) {
        const p = video.play();
        if (p) p.catch((err) => { if (err.name === 'NotAllowedError') { stopped = true; render(); } });
      } else if (!video.paused) {
        video.pause();
      }
      render();
    }
    function render() {
      hero.classList.toggle('is-stopped', stopped);
      toggle.setAttribute('aria-label', stopped ? 'Play background video' : 'Pause background video');
    }
    function load() {
      if (loaded || reduced || saveData || !wide.matches) return;
      const source = $('source', video);
      source.src = source.dataset.src;
      video.muted = true;
      video.load();
      loaded = true;
      video.addEventListener('playing', () => hero.classList.add('has-video'), { once: true });
      toggle.hidden = false;
      update();
    }

    toggle.addEventListener('click', () => { stopped = !stopped; update(); });
    document.addEventListener('visibilitychange', update);
    if (hasIO) {
      new IntersectionObserver(([en]) => {
        inView = en.isIntersecting;
        hero.classList.toggle('is-offscreen', !inView);
        update();
      }).observe(hero);
    }
    // Start the 3 MB video only after the page has loaded, so it never delays first paint
    const later = () => setTimeout(load, 700);
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
    if (wide.addEventListener) wide.addEventListener('change', load);
  })();

  /* ------------------------------------------------------------------------
     Request an estimate (hero card)
     No backend: the request is handed to WhatsApp, and also copied into the
     quote form further down the page.
     ------------------------------------------------------------------------ */
  (() => {
    const form = $('[data-form="estimate"]');
    if (!form) return;
    const card = form.closest('.est');
    const set = $('.est__set', form);
    const more = $('[data-est-more]', form);
    const toggle = $('[data-est-toggle]', form);
    const toggleLabel = $('[data-est-toggle-label]', form);
    const err = $('[data-est-error]', form);
    const done = $('[data-est-done]', card);
    const phone = form.elements.phone;
    const extra = $$('.echip', more);
    extra.forEach((c, i) => c.style.setProperty('--i', i));

    const chosen = () => $$('input[name="services"]:checked', form).map((i) => i.value);
    const syncToggle = () => {
      const open = !more.hidden;
      const picked = extra.filter((c) => $('input', c).checked).length;
      toggle.setAttribute('aria-expanded', String(open));
      toggleLabel.textContent = open ? 'Show fewer' : `${extra.length} more${picked ? ` (${picked} picked)` : ''}`;
    };

    toggle.addEventListener('click', () => { more.hidden = !more.hidden; syncToggle(); });

    form.addEventListener('change', (e) => {
      if (e.target.name !== 'services') return;
      if (chosen().length) set.classList.remove('is-invalid');
      if (!err.hidden && chosen().length && phoneOk(phone.value)) err.hidden = true;
    });
    phone.addEventListener('input', () => {
      phone.closest('.field').classList.remove('is-invalid');
      phone.removeAttribute('aria-invalid');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const services = chosen();
      const okServices = services.length > 0;
      const okPhone = phoneOk(phone.value);
      set.classList.toggle('is-invalid', !okServices);
      phone.closest('.field').classList.toggle('is-invalid', !okPhone);
      if (okPhone) phone.removeAttribute('aria-invalid'); else phone.setAttribute('aria-invalid', 'true');

      if (!okServices || !okPhone) {
        err.hidden = false;
        err.textContent = !okServices && !okPhone
          ? 'Pick at least one service and enter a 10-digit mobile number.'
          : !okServices ? 'Pick at least one service.' : 'Enter a 10-digit mobile number, for example 98110 03960.';
        (okServices ? phone : $('input[name="services"]', form)).focus();
        return;
      }
      err.hidden = true;

      const name = form.elements.name.value.trim();
      const city = form.elements.city.value.trim();
      const lines = ['Hello Safaiwale, I would like a free estimate.', `Services: ${services.join(', ')}`];
      if (name) lines.push(`Name: ${name}`);
      lines.push(`Phone: ${phone.value.trim()}`);
      if (city) lines.push(`City: ${city}`);
      $('[data-est-wa]', done).href = waLink(lines.join('\n'));
      $('[data-est-done-text]', done).textContent = `Send it to our team on WhatsApp for the fastest reply, or call us on ${CONFIG.phoneDisplay}.`;

      // Carry the details into the quote form at the bottom of the page
      const copy = (id, v) => { const el = document.getElementById(id); if (el && !el.value && v) el.value = v; };
      copy('f-name', name);
      copy('f-phone', phone.value.trim());
      copy('f-city', city);

      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    });

    $('[data-est-reset]', done).addEventListener('click', () => {
      done.hidden = true;
      form.hidden = false;
      phone.focus();
    });

    syncToggle();
  })();

  /* ------------------------------------------------------------------------
     Decimal counters (4.8 rating). Integer counters are handled in main.js.
     ------------------------------------------------------------------------ */
  (() => {
    const els = $$('[data-count-dec]');
    if (reduced || !hasIO || !els.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const end = parseFloat(el.dataset.countDec);
        io.unobserve(el);
        setTimeout(() => tween(0, end, 1500, (v) => { el.textContent = v.toFixed(1); }), 200);
      });
    }, { threshold: 0.6 });
    els.forEach((el) => { el.textContent = '0.0'; io.observe(el); });
  })();

  /* ------------------------------------------------------------------------
     Cursor spotlight on the reasons grid
     ------------------------------------------------------------------------ */
  if (finePointer && !reduced) {
    $$('[data-spotlight] > *').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Accessible tabs (methods showcase and rooms)
     ------------------------------------------------------------------------ */
  function initTabs(root, onSelect) {
    const tabs = $$('[role="tab"]', root);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const vertical = () => getComputedStyle(tabs[0].parentElement).display === 'grid';
    const state = { tabs, panels, current: Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')) };

    state.select = (i, { focus = false, user = true } = {}) => {
      if (i === state.current) return;
      tabs.forEach((t, j) => {
        const on = j === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        panels[j].classList.toggle('is-active', on);
      });
      state.current = i;
      if (focus) tabs[i].focus();
      // Keep the chosen tab visible when the tab row scrolls sideways
      const row = tabs[i].parentElement;
      if (row.scrollWidth > row.clientWidth + 2) {
        const left = tabs[i].offsetLeft - (row.clientWidth - tabs[i].offsetWidth) / 2;
        row.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
      }
      if (onSelect) onSelect(i, user);
    };

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => state.select(i));
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const next = vertical() ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight'];
        const prev = vertical() ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft'];
        let to = null;
        if (next.includes(e.key)) to = (state.current + 1) % n;
        else if (prev.includes(e.key)) to = (state.current - 1 + n) % n;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = n - 1;
        if (to !== null) { e.preventDefault(); state.select(to, { focus: true }); }
      });
    });
    return state;
  }

  // Methods: auto-advances while on screen, stops for good once someone picks a tab
  (() => {
    const root = $('[data-methods]');
    if (!root) return;
    let auto = !reduced;
    const tabsState = initTabs(root, (i, user) => {
      if (user && auto) { auto = false; root.classList.remove('is-auto'); }
    });
    if (!auto) return;
    root.classList.add('is-auto');
    const holds = new Set();
    const hold = (key, on) => { if (on) holds.add(key); else holds.delete(key); root.classList.toggle('is-paused', holds.size > 0); };
    root.addEventListener('animationend', (e) => {
      if (!auto || e.animationName !== 'slider-fill') return;
      if (e.target.closest('[role="tab"]') !== tabsState.tabs[tabsState.current]) return;
      tabsState.select((tabsState.current + 1) % tabsState.tabs.length, { user: false });
    });
    if (finePointer) {
      root.addEventListener('pointerenter', () => hold('hover', true));
      root.addEventListener('pointerleave', () => hold('hover', false));
    }
    root.addEventListener('focusin', () => hold('focus', true));
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) hold('focus', false); });
    document.addEventListener('visibilitychange', () => hold('tab', document.hidden));
    if (hasIO) {
      hold('view', true);
      new IntersectionObserver(([en]) => hold('view', !en.isIntersecting), { threshold: 0.35 }).observe(root);
    }
  })();

  // Rooms: sliding pill behind the selected tab
  (() => {
    const root = $('[data-rooms]');
    if (!root) return;
    const list = $('.rooms__tabs', root);
    const ink = $('.rooms__ink', root);
    $$('.checks', root).forEach((ul) => $$('li', ul).forEach((li, i) => li.style.setProperty('--i', i)));
    let tabsState = null;
    const moveInk = () => {
      if (!tabsState) return;
      const tab = tabsState.tabs[tabsState.current];
      const lr = list.getBoundingClientRect();
      const tr = tab.getBoundingClientRect();
      ink.style.setProperty('--w', `${tr.width}px`);
      ink.style.setProperty('--x', `${tr.left - lr.left - list.clientLeft + list.scrollLeft}px`);
    };
    tabsState = initTabs(root, moveInk);
    moveInk();
    addEventListener('resize', moveInk);
    if (document.fonts) document.fonts.ready.then(moveInk);
  })();

  /* ------------------------------------------------------------------------
     Before / after comparison: drag (mouse, touch, pen) or arrow keys
     ------------------------------------------------------------------------ */
  (() => {
    const frame = $('[data-compare]');
    if (!frame) return;
    const range = $('[data-compare-range]', frame);
    const before = $('[data-compare-before]', frame);
    const after = $('[data-compare-after]', frame);
    let pos = 50;
    let touched = false;

    const set = (v) => {
      pos = clamp(v, 0, 100);
      frame.style.setProperty('--pos', `${pos.toFixed(2)}%`);
      range.value = String(Math.round(pos));
      range.setAttribute('aria-valuetext', `${Math.round(pos)}% before, ${100 - Math.round(pos)}% after`);
    };
    const fromX = (x) => {
      const r = frame.getBoundingClientRect();
      return ((x - r.left) / r.width) * 100;
    };

    let dragging = false;
    frame.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      touched = true;
      frame.classList.add('is-dragging');
      if (e.pointerType === 'mouse') { set(fromX(e.clientX)); frame.setPointerCapture(e.pointerId); }
    });
    frame.addEventListener('pointermove', (e) => { if (dragging) set(fromX(e.clientX)); });
    const end = () => { dragging = false; frame.classList.remove('is-dragging'); };
    frame.addEventListener('pointerup', end);
    frame.addEventListener('pointercancel', end);
    frame.addEventListener('lostpointercapture', end);
    range.addEventListener('input', () => { touched = true; set(Number(range.value)); });
    frame.addEventListener('click', () => range.focus({ preventScroll: true }));

    // A gentle nudge the first time it comes into view, so people know it moves
    if (!reduced && hasIO) {
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        setTimeout(() => {
          if (touched) return;
          tween(50, 72, 650, set, () => tween(72, 30, 800, set, () => tween(30, 50, 650, set)));
        }, 500);
      }, { threshold: 0.6 });
      io.observe(frame);
    }

    // Job picker (radio group)
    const jobs = $$('[data-compare-jobs] [role="radio"]');
    function pick(i, focus) {
      jobs.forEach((j, k) => { j.setAttribute('aria-checked', String(k === i)); j.tabIndex = k === i ? 0 : -1; });
      if (focus) jobs[i].focus();
      const b = jobs[i];
      if (before.getAttribute('src') === b.dataset.before) return;
      frame.classList.add('is-swapping');
      setTimeout(() => {
        before.src = b.dataset.before; before.alt = b.dataset.beforeAlt;
        after.src = b.dataset.after; after.alt = b.dataset.afterAlt;
        const ready = [before, after].map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
        Promise.all(ready).then(() => { frame.classList.remove('is-swapping'); set(50); });
      }, reduced ? 0 : 260);
    }
    jobs.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', (e) => {
        let to = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') to = (i + 1) % jobs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') to = (i - 1 + jobs.length) % jobs.length;
        if (to !== null) { e.preventDefault(); pick(to, true); }
      });
    });

    set(50);
  })();

  /* ------------------------------------------------------------------------
     Price estimator: slider and price list stay in step
     ------------------------------------------------------------------------ */
  (() => {
    const root = $('[data-prices]');
    if (!root) return;
    const tiers = CONFIG.tiers;
    const range = $('[data-price-range]', root);
    const areaOut = $('[data-area-out]', root);
    const nameEl = $('[data-tier-name]', root);
    const rangeEl = $('[data-tier-range]', root);
    const priceEl = $('[data-price-out]', root);
    const onlineEl = $('[data-price-online]', root);
    const saveEl = $('[data-price-save]', root);
    const waBtn = $('[data-price-wa]', root);
    const rows = $$('[data-tier]', root);
    let tier = -1;
    let shown = 0;

    const tierFor = (area) => { const i = tiers.findIndex((t) => area <= t.max); return i < 0 ? tiers.length - 1 : i; };
    const midpoint = (i) => {
      const lo = i === 0 ? Number(range.min) : tiers[i - 1].max + 1;
      return Math.round(((lo + tiers[i].max) / 2) / 50) * 50;
    };

    function render(area, animate = true) {
      const min = Number(range.min);
      const max = Number(range.max);
      range.style.setProperty('--pct', `${((area - min) / (max - min)) * 100}%`);
      areaOut.textContent = `${fmt.format(area)} sq ft`;
      const i = tierFor(area);
      const t = tiers[i];
      range.setAttribute('aria-valuetext', `${fmt.format(area)} square feet, ${t.name}, from ${rupees(t.price)}`);
      if (i === tier) return;
      tier = i;
      nameEl.textContent = t.name;
      rangeEl.textContent = t.range;
      const online = Math.round(t.price * (1 - CONFIG.onlineDiscount));
      onlineEl.textContent = rupees(online);
      saveEl.textContent = rupees(t.price - online);
      const from = shown;
      shown = t.price;
      tween(animate ? from : t.price, t.price, 520, (v) => { priceEl.textContent = fmt.format(Math.round(v)); });
      const box = priceEl.parentElement;
      box.classList.remove('is-bump');
      void box.offsetWidth;
      box.classList.add('is-bump');
      rows.forEach((r, k) => r.setAttribute('aria-pressed', String(k === i)));
      waBtn.href = waLink(`Hello Safaiwale, I would like to book home deep cleaning for a ${t.name} (${t.range}), listed from ${rupees(t.price)}.\nPlease confirm the final price and a time slot.`);
    }

    range.addEventListener('input', () => render(Number(range.value)));
    rows.forEach((r) => r.addEventListener('click', () => {
      const i = Number(r.dataset.tier);
      const target = midpoint(i);
      const from = Number(range.value);
      tween(from, target, 450, (v) => {
        const snapped = Math.round(v / 50) * 50;
        range.value = String(snapped);
        render(snapped);
      }, () => { range.value = String(target); render(target); });
    }));

    render(Number(range.value), false);
  })();

  /* ------------------------------------------------------------------------
     FAQ: live search with highlights, show 8 then all
     ------------------------------------------------------------------------ */
  (() => {
    const acc = $('[data-faq]');
    if (!acc) return;
    const items = $$('.acc', acc);
    const LIMIT = 8;
    const more = $('[data-faq-more]');
    const search = $('[data-faq-search]');
    const status = $('[data-faq-status]');
    const empty = $('[data-faq-empty]');
    const moreLabel = more.firstChild;

    const data = items.map((it, i) => {
      if (i >= LIMIT) it.classList.add('is-extra');
      const btn = $('.acc__btn', it);
      // Wrap the question text so it can be highlighted without touching the icon
      const q = document.createElement('span');
      q.className = 'acc__q';
      q.textContent = btn.firstChild.textContent;
      btn.replaceChild(q, btn.firstChild);
      return { it, q, question: q.textContent, haystack: it.textContent.toLowerCase() };
    });

    more.addEventListener('click', () => {
      const all = !acc.classList.contains('is-all');
      acc.classList.toggle('is-all', all);
      more.setAttribute('aria-expanded', String(all));
      moreLabel.textContent = all ? 'Show fewer questions' : `Show all ${items.length} questions`;
      if (all) { const first = $('.acc__btn', items[LIMIT]); if (first) first.focus({ preventScroll: true }); }
      else acc.closest('section').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    });

    const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    function highlight(d, terms) {
      d.q.textContent = '';
      if (!terms.length) { d.q.textContent = d.question; return; }
      const re = new RegExp(`(${terms.map(escapeRe).join('|')})`, 'gi');
      d.question.split(re).forEach((part) => {
        if (!part) return;
        if (terms.some((t) => t === part.toLowerCase())) {
          const m = document.createElement('mark');
          m.textContent = part;
          d.q.appendChild(m);
        } else {
          d.q.appendChild(document.createTextNode(part));
        }
      });
    }

    let timer = 0;
    function run() {
      const q = search.value.trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      if (!terms.length) {
        acc.classList.remove('is-searching');
        data.forEach((d) => { d.it.classList.remove('is-hidden'); highlight(d, []); });
        more.hidden = false;
        empty.hidden = true;
        status.textContent = '';
        return;
      }
      acc.classList.add('is-searching');
      more.hidden = true;
      let n = 0;
      data.forEach((d) => {
        const hit = terms.every((t) => d.haystack.includes(t));
        d.it.classList.toggle('is-hidden', !hit);
        highlight(d, hit ? terms : []);
        if (hit) n++;
      });
      empty.hidden = n > 0;
      status.textContent = n ? `${n} matching question${n === 1 ? '' : 's'}` : 'No matching questions';
    }
    search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
    search.addEventListener('search', run);
  })();

  /* ------------------------------------------------------------------------
     Scroll: reading progress, timeline fill, sub-nav highlight
     ------------------------------------------------------------------------ */
  (() => {
    const bar = $('[data-progress]');
    const tl = $('[data-timeline]');
    const fill = $('[data-timeline-fill]');
    const steps = $$('[data-tstep]');
    const dots = steps.map((s) => $('.tstep__dot', s));
    const subnav = $('[data-subnav]');
    const scroller = $('[data-subnav-scroll]');
    const ink = subnav ? $('.subnav__ink', subnav) : null;
    const links = subnav ? $$('.subnav__list a', subnav) : [];
    const targets = links.map((a) => document.querySelector(a.getAttribute('href')));
    let active = -2;

    function moveInk() {
      if (!ink) return;
      const a = links[active];
      ink.classList.toggle('is-on', !!a);
      if (!a) return;
      const sr = scroller.getBoundingClientRect();
      const ar = a.getBoundingClientRect();
      ink.style.setProperty('--w', `${ar.width}px`);
      ink.style.setProperty('--x', `${ar.left - sr.left + scroller.scrollLeft}px`);
    }

    function setActive(i) {
      if (i === active) return;
      active = i;
      links.forEach((a, k) => {
        a.classList.toggle('is-active', k === i);
        if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      moveInk();
      const a = links[i];
      if (a && scroller.scrollWidth > scroller.clientWidth + 2) {
        scroller.scrollTo({ left: a.offsetLeft - (scroller.clientWidth - a.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
      }
    }

    let ticking = false;
    function frame() {
      ticking = false;
      const vh = innerHeight;
      if (bar) {
        const max = document.documentElement.scrollHeight - vh;
        bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
      }
      if (tl && fill) {
        const r = tl.getBoundingClientRect();
        const line = vh * 0.62;
        fill.style.transform = `scaleY(${clamp((line - r.top) / r.height, 0, 1)})`;
        steps.forEach((s, k) => {
          const d = dots[k].getBoundingClientRect();
          s.classList.toggle('is-lit', d.top + d.height / 2 < line);
        });
      }
      if (subnav) {
        const line = subnav.getBoundingClientRect().bottom + 24;
        let found = -1;
        targets.forEach((t, k) => {
          if (!t) return;
          const r = t.getBoundingClientRect();
          if (r.top <= line && r.bottom > line) found = k;
        });
        setActive(found);
      }
    }
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { onScroll(); moveInk(); });
    if (document.fonts) document.fonts.ready.then(moveInk);
    frame();
  })();

  /* ------------------------------------------------------------------------
     Warm up images inside hidden tabs once the page is idle
     ------------------------------------------------------------------------ */
  addEventListener('load', () => {
    setTimeout(() => {
      $$('.mpanel img, .rpanel img, .cjob').forEach((el) => {
        if (el.tagName === 'IMG') { el.loading = 'eager'; return; }
        [el.dataset.before, el.dataset.after].forEach((src) => { const i = new Image(); i.src = src; });
      });
    }, 2000);
  }, { once: true });
})();
