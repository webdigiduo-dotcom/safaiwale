/* ==========================================================================
   Safaiwale homepage: interactions and motion
   Vanilla JavaScript, no frameworks or libraries. No login or accounts.
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     Config
     ------------------------------------------------------------------------ */
  const CONFIG = {
    // URL that accepts a POST of the quote forms (FormData). Leave empty and
    // the forms hand the request to WhatsApp instead, so no lead is lost.
    formEndpoint: '',
    whatsapp: '919773813546',
    phoneDisplay: '72900 03940',
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const fmt = new Intl.NumberFormat('en-IN');
  const rupees = (n) => `₹${fmt.format(Math.round(n))}`;
  const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const phoneOk = (v) => /^(?:91|0)?[6-9]\d{9}$/.test(String(v).replace(/\D/g, ''));

  function tween(from, to, dur, onUpdate) {
    if (reduced || from === to) { onUpdate(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - t, 3);
      onUpdate(from + (to - from) * e);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     Header: shadow when stuck, mobile menu
     ------------------------------------------------------------------------ */
  const header = $('[data-header]');
  const burger = $('[data-burger]');
  const fab = $('[data-fab]');

  function setMenu(open) {
    header.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  $$('.mnav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); burger.focus(); }
  });
  addEventListener('resize', () => { if (innerWidth >= 1024) setMenu(false); });

  const footer = $('.footer');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      header.classList.toggle('is-stuck', y > 48);
      if (fab) {
        // Step aside once the footer, which lists every contact, is on screen.
        const atFooter = footer ? footer.getBoundingClientRect().top < innerHeight - 60 : false;
        fab.classList.toggle('is-visible', y > 480 && !atFooter);
      }
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     Scroll reveals and counters
     ------------------------------------------------------------------------ */
  $$('[data-stagger]').forEach((group) => {
    $$(':scope > [data-reveal]', group).forEach((el, i) => el.style.setProperty('--d', `${(i * 0.08).toFixed(2)}s`));
  });

  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  const counters = $$('[data-count]');
  if (!reduced && 'IntersectionObserver' in window) {
    counters.forEach((el) => { el.textContent = '0'; });
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const end = Number(el.dataset.count);
        setTimeout(() => tween(0, end, 1800, (v) => { el.textContent = fmt.format(Math.round(v)); }), 200);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* ------------------------------------------------------------------------
     Marquees: clone content until the loop is seamless
     ------------------------------------------------------------------------ */
  function setupMarquee(track, pxPerSec) {
    if (!track || reduced) return;
    const originals = Array.from(track.children);
    const build = () => {
      $$('[data-clone]', track).forEach((c) => c.remove());
      const setWidth = track.scrollWidth;
      if (!setWidth) return;
      const viewport = track.parentElement.clientWidth;
      let total = setWidth;
      while (total < viewport + setWidth) {
        originals.forEach((node) => {
          const c = node.cloneNode(true);
          c.setAttribute('aria-hidden', 'true');
          c.setAttribute('data-clone', '');
          track.appendChild(c);
        });
        total += setWidth;
      }
      track.style.setProperty('--shift', `-${setWidth}px`);
      track.style.setProperty('--dur', `${(setWidth / pxPerSec).toFixed(1)}s`);
    };
    build();
    if (document.fonts) document.fonts.ready.then(build);
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 200); });
  }
  setupMarquee($('[data-marquee] .marquee__track'), 40);
  setupMarquee($('[data-rtrack]'), 34);

  /* ------------------------------------------------------------------------
     Service tabs
     ------------------------------------------------------------------------ */
  (() => {
    const tabs = $$('.tabs__btn');
    const ink = $('.tabs__ink');
    if (!tabs.length) return;
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    let current = 0;

    panels.forEach((p) => $$('.svc', p).forEach((card, i) => card.style.setProperty('--i', i)));

    function moveInk() {
      const t = tabs[current];
      ink.style.setProperty('--w', `${t.offsetWidth}px`);
      ink.style.setProperty('--x', `${t.offsetLeft - 6}px`);
    }

    function select(i, focus = false) {
      if (i === current) return;
      tabs.forEach((t, j) => {
        const on = j === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        panels[j].classList.remove('is-shown');
      });
      current = i;
      moveInk();
      if (focus) tabs[i].focus();
      const p = panels[i];
      void p.offsetWidth;
      p.classList.add('is-shown');
      p.scrollLeft = 0;
    }

    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = (current + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (current - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });

    moveInk();
    addEventListener('resize', moveInk);
    if (document.fonts) document.fonts.ready.then(moveInk);
  })();

  // WhatsApp shortcuts on service cards
  $$('[data-wa]').forEach((a) => {
    a.href = waLink(`Hello Safaiwale, I would like to book ${a.dataset.wa.toLowerCase()}. Please share a quote.`);
  });

  // "Book now" buttons pre-select the service in the quote form
  function prefillService(name, selectEl = $('#f-service')) {
    if (!selectEl || !name) return;
    const opt = Array.from(selectEl.options).find((o) => o.value === name || o.text === name);
    if (!opt) return;
    selectEl.value = opt.value;
    const field = selectEl.closest('.field');
    if (field) field.classList.remove('is-invalid');
  }
  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('[data-book]') : null;
    if (a) prefillService(a.dataset.book);
  });

  /* ------------------------------------------------------------------------
     Price calculator (uses Safaiwale's published rate card)
     ------------------------------------------------------------------------ */
  (() => {
    const root = $('[data-calc]');
    if (!root) return;

    const state = {
      service: 'home',
      groups: {},
      online: true,
      counts: {},
      area: 1000,
    };

    const totalEl = $('[data-calc-total]', root);
    const summaryEl = $('[data-calc-summary]', root);
    const linesEl = $('[data-calc-lines]', root);
    const waBtn = $('[data-calc-wa]', root);
    const onlineEl = $('[data-calc-online]', root);
    const areaEl = $('[data-calc-area]', root);
    const areaOut = $('[data-area-out]', root);
    const areaRate = $('[data-area-rate]', root);
    let shownTotal = 0;

    // Radio-style groups (service switcher and option chips)
    function initRadioGroup(container, onChange) {
      const radios = $$('[role="radio"]', container);
      const pick = (btn, focus) => {
        radios.forEach((r) => {
          const on = r === btn;
          r.setAttribute('aria-checked', String(on));
          r.tabIndex = on ? 0 : -1;
        });
        if (focus) btn.focus();
        onChange(btn);
      };
      radios.forEach((r, i) => {
        r.tabIndex = r.getAttribute('aria-checked') === 'true' ? 0 : -1;
        r.addEventListener('click', () => pick(r));
        r.addEventListener('keydown', (e) => {
          let n = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % radios.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + radios.length) % radios.length;
          if (n !== null) { e.preventDefault(); pick(radios[n], true); }
        });
      });
      const checked = radios.find((r) => r.getAttribute('aria-checked') === 'true') || radios[0];
      return checked;
    }

    // Service switcher
    const seg = $('.seg', root);
    initRadioGroup(seg, (btn) => {
      state.service = btn.dataset.calcService;
      $$('[data-calc-panel]', root).forEach((p) => { p.hidden = p.dataset.calcPanel !== state.service; });
      compute();
    });

    // Option chip groups
    $$('[data-calc-group]', root).forEach((group) => {
      const key = group.dataset.calcGroup;
      const read = (btn) => ({ value: btn.dataset.value, label: btn.dataset.label, short: btn.firstChild.textContent.trim() });
      const first = initRadioGroup(group, (btn) => {
        state.groups[key] = read(btn);
        if (key === 'carpetMode') {
          $$('[data-carpet]', root).forEach((el) => { el.hidden = el.dataset.carpet !== btn.dataset.value; });
        }
        compute();
      });
      state.groups[key] = read(first);
    });

    // Steppers
    $$('[data-stepper]', root).forEach((row) => {
      const key = row.dataset.stepper;
      const min = Number(row.dataset.min || 1);
      const out = $('output', row);
      const minus = $('[data-step="-1"]', row);
      state.counts[key] = Number(row.dataset.start || 0);
      const sync = () => {
        out.textContent = String(state.counts[key]);
        row.classList.toggle('has-value', state.counts[key] > 0);
        minus.disabled = state.counts[key] === 0;
      };
      $$('[data-step]', row).forEach((b) => {
        b.addEventListener('click', () => {
          let n = state.counts[key] + Number(b.dataset.step);
          if (min > 1 && n > 0 && n < min) n = Number(b.dataset.step) > 0 ? min : 0;
          state.counts[key] = clamp(n, 0, 60);
          sync();
          compute();
        });
      });
      sync();
    });

    onlineEl.addEventListener('change', () => { state.online = onlineEl.checked; compute(); });

    const carpetRate = (a) => (a < 500 ? 12 : a < 1000 ? 9 : a < 2000 ? 7 : a < 5000 ? 5 : 4);
    function syncArea() {
      state.area = Number(areaEl.value);
      const pct = ((state.area - Number(areaEl.min)) / (Number(areaEl.max) - Number(areaEl.min))) * 100;
      areaEl.style.setProperty('--pct', `${pct}%`);
      areaOut.textContent = `${fmt.format(state.area)} sq ft`;
      areaRate.textContent = `₹${carpetRate(state.area)} per sq ft at this size`;
    }
    areaEl.addEventListener('input', () => { syncArea(); compute(); });
    syncArea();

    const rowLabel = (key) => $(`[data-stepper="${key}"]`, root).dataset.label;
    const rowRate = (key) => Number($(`[data-stepper="${key}"]`, root).dataset.rate);

    function compute() {
      const lines = [];
      let total = 0;
      let summary = '';

      if (state.service === 'home') {
        const g = state.groups.homeSize;
        const base = Number(g.value);
        lines.push({ label: g.label, amount: base });
        total = base;
        if (state.online) {
          const off = Math.round(base * 0.1);
          lines.push({ label: 'Online payment, 10% off', amount: -off, save: true });
          total -= off;
        }
        summary = `${g.short} home deep cleaning`;
      } else if (state.service === 'sofa') {
        const g = state.groups.sofaSize;
        if (Number(g.value) > 0) lines.push({ label: g.label, amount: Number(g.value) });
        ['leather', 'chairs', 'cushionS', 'cushionM', 'cushionL'].forEach((k) => {
          const n = state.counts[k];
          if (n > 0) lines.push({ label: `${rowLabel(k)} × ${n}`, amount: n * rowRate(k) });
        });
        total = lines.reduce((s, l) => s + l.amount, 0);
        summary = 'Sofa and upholstery cleaning';
      } else {
        if (state.groups.carpetMode.value === 'office') {
          const rate = carpetRate(state.area);
          lines.push({ label: `Office carpet, ${fmt.format(state.area)} sq ft at ₹${rate}/sq ft`, amount: state.area * rate });
          summary = 'Office carpet cleaning';
        } else {
          ['carpetS', 'carpetM', 'carpetL'].forEach((k) => {
            const n = state.counts[k];
            if (n > 0) lines.push({ label: `${rowLabel(k)} × ${n}`, amount: n * rowRate(k) });
          });
          summary = 'Home carpet cleaning';
        }
        total = lines.reduce((s, l) => s + l.amount, 0);
      }

      // Render lines
      linesEl.innerHTML = '';
      if (!lines.length) {
        const li = document.createElement('li');
        li.className = 'is-empty';
        li.textContent = 'Add at least one item to see your estimate.';
        linesEl.appendChild(li);
      }
      lines.forEach((l, i) => {
        const li = document.createElement('li');
        if (l.save) li.className = 'is-save';
        li.style.animationDelay = `${i * 40}ms`;
        const span = document.createElement('span');
        span.textContent = l.label;
        const strong = document.createElement('strong');
        strong.textContent = l.amount < 0 ? `−${rupees(-l.amount)}` : rupees(l.amount);
        li.append(span, strong);
        linesEl.appendChild(li);
      });

      summaryEl.textContent = summary;
      const from = shownTotal;
      shownTotal = total;
      tween(from, total, 550, (v) => { totalEl.textContent = fmt.format(Math.round(v)); });
      const totalWrap = totalEl.parentElement;
      totalWrap.classList.remove('is-bump');
      void totalWrap.offsetWidth;
      totalWrap.classList.add('is-bump');

      const detail = lines.map((l) => `- ${l.label}: ${l.amount < 0 ? '-' : ''}${rupees(Math.abs(l.amount))}`).join('\n');
      waBtn.href = waLink(`Hello Safaiwale, I would like to book ${summary.toLowerCase()}.\n${detail}\nEstimated total: ${rupees(total)}\nPlease confirm the final price and a time slot.`);
      waBtn.classList.toggle('is-loading', total === 0);
    }

    compute();
  })();

  /* ------------------------------------------------------------------------
     FAQ accordion (one open at a time)
     ------------------------------------------------------------------------ */
  $$('.acc__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc');
      const open = !item.classList.contains('is-open');
      $$('.acc.is-open').forEach((o) => {
        if (o === item) return;
        o.classList.remove('is-open');
        $('.acc__btn', o).setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ------------------------------------------------------------------------
     Forms
     ------------------------------------------------------------------------ */
  async function send(form) {
    if (!CONFIG.formEndpoint) return false;
    try {
      const res = await fetch(CONFIG.formEndpoint, { method: 'POST', body: new FormData(form) });
      return res.ok;
    } catch (err) {
      return false;
    }
  }

  // Hero quick quote
  (() => {
    const form = $('[data-form="quick"]');
    if (!form) return;
    const done = $('[data-quick-done]');
    const err = $('[data-quick-error]', form);
    const service = form.elements.service;
    const phone = form.elements.phone;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const okService = !!service.value;
      const okPhone = phoneOk(phone.value);
      service.closest('.quickbar__field').classList.toggle('is-invalid', !okService);
      phone.closest('.quickbar__field').classList.toggle('is-invalid', !okPhone);
      if (!okService || !okPhone) {
        err.hidden = false;
        err.textContent = !okService && !okPhone
          ? 'Choose a service and enter a 10-digit mobile number.'
          : !okService ? 'Choose the service you need.' : 'Enter a 10-digit mobile number, for example 98110 03960.';
        (okService ? phone : service).focus();
        return;
      }
      err.hidden = true;
      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      const sent = await send(form);
      btn.classList.remove('is-loading');

      // Carry the details into the main form too.
      prefillService(service.value);
      const fPhone = $('#f-phone');
      if (fPhone && !fPhone.value) fPhone.value = phone.value;

      $('[data-quick-wa]', done).href = waLink(`Hello Safaiwale, I would like a free quote for ${service.value.toLowerCase()}.\nMy number: ${phone.value}`);
      if (sent) $('.quickbar-done__text', done).textContent = `We have your request and will call you on ${phone.value} shortly.`;
      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    });

    [service, phone].forEach((el) => el.addEventListener('input', () => {
      el.closest('.quickbar__field').classList.remove('is-invalid');
    }));
  })();

  // Main quote form
  (() => {
    const form = $('[data-form="full"]');
    if (!form) return;
    const done = $('[data-full-done]');
    const rules = {
      name: (v) => v.trim().length >= 2,
      phone: phoneOk,
      service: (v) => !!v,
    };

    function check(input) {
      const rule = rules[input.name];
      if (!rule) return true;
      const ok = rule(input.value);
      const field = input.closest('.field');
      field.classList.toggle('is-invalid', !ok);
      input.setAttribute('aria-invalid', String(!ok));
      if (ok) input.removeAttribute('aria-describedby');
      else input.setAttribute('aria-describedby', `${input.id}-err`);
      return ok;
    }

    Object.keys(rules).forEach((name) => {
      const input = form.elements[name];
      input.addEventListener('blur', () => { if (input.value) check(input); });
      input.addEventListener('input', () => { if (input.closest('.field').classList.contains('is-invalid')) check(input); });
      input.addEventListener('change', () => check(input));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const bad = Object.keys(rules).map((n) => form.elements[n]).filter((inp) => !check(inp));
      if (bad.length) { bad[0].focus(); return; }

      const btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      const sent = await send(form);
      btn.classList.remove('is-loading');

      const data = new FormData(form);
      const get = (k) => String(data.get(k) || '').trim();
      const lines = [
        'Hello Safaiwale, I would like a free quote.',
        `Name: ${get('name')}`,
        `Phone: ${get('phone')}`,
        `Service: ${get('service')}`,
      ];
      if (get('city')) lines.push(`City or area: ${get('city')}`);

      $('[data-done-name]', done).textContent = get('name').split(/\s+/)[0];
      $('[data-done-wa]', done).href = waLink(lines.join('\n'));
      $('[data-done-text]', done).textContent = sent
        ? `We have your request and will call you on ${get('phone')} shortly. For anything urgent, message us on WhatsApp.`
        : `Your request is ready. Send it to our team on WhatsApp for the fastest reply, or call us on ${CONFIG.phoneDisplay}.`;

      form.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    });

    $('[data-done-reset]', done).addEventListener('click', () => {
      form.reset();
      $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
      done.hidden = true;
      form.hidden = false;
      form.elements.name.focus();
    });
  })();

  /* ------------------------------------------------------------------------
     Hero: floating cards drift with the pointer
     ------------------------------------------------------------------------ */
  (() => {
    const visual = $('[data-tilt]');
    if (!visual || !finePointer || reduced) return;
    const floats = $$('[data-depth]', visual);
    visual.addEventListener('pointermove', (e) => {
      const r = visual.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      floats.forEach((f) => {
        const d = Number(f.dataset.depth);
        f.style.translate = `${(x * d).toFixed(1)}px ${(y * d).toFixed(1)}px`;
      });
    });
    visual.addEventListener('pointerleave', () => floats.forEach((f) => { f.style.translate = '0 0'; }));
  })();

  /* ------------------------------------------------------------------------
     Banner slider: crossfade, autoplay, swipe and keyboard
     The active dot's fill animation is the autoplay timer: when it ends we
     move on, and pausing the animation pauses the slider exactly in step.
     ------------------------------------------------------------------------ */
  (() => {
    const root = $('[data-slider]');
    if (!root) return;
    const slides = $$('[data-slide]', root);
    const dots = $$('[data-slider-dot]', root);
    const track = $('[data-slider-track]', root);
    const count = $('[data-slider-count]', root);
    const toggle = $('[data-slider-toggle]', root);
    if (slides.length < 2) return;

    let index = 0;
    let stopped = false;
    const holds = new Set();
    const auto = !reduced;

    function sync() {
      const paused = stopped || holds.size > 0;
      root.classList.toggle('is-paused', paused);
      root.classList.toggle('is-stopped', stopped);
      track.setAttribute('aria-live', auto && !paused ? 'off' : 'polite');
      toggle.setAttribute('aria-label', stopped ? 'Play slideshow' : 'Pause slideshow');
    }

    function go(to) {
      const next = (to + slides.length) % slides.length;
      if (next === index) return;
      slides[index].classList.remove('is-active');
      slides[index].inert = true;
      dots[index].classList.remove('is-active');
      dots[index].removeAttribute('aria-current');
      index = next;
      slides[index].classList.add('is-active');
      slides[index].inert = false;
      dots[index].classList.add('is-active');
      dots[index].setAttribute('aria-current', 'true');
      if (count) count.textContent = String(index + 1).padStart(2, '0');
    }

    const hold = (key, on) => { if (on) holds.add(key); else holds.delete(key); sync(); };

    $('[data-slider-prev]', root).addEventListener('click', () => go(index - 1));
    $('[data-slider-next]', root).addEventListener('click', () => go(index + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    });

    // Swipe on touch and pen. touch-action: pan-y keeps vertical scrolling.
    let x0 = null;
    let y0 = 0;
    root.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      x0 = e.clientX; y0 = e.clientY;
    });
    root.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) go(index + (dx < 0 ? 1 : -1));
    });
    root.addEventListener('pointercancel', () => { x0 = null; });

    if (!auto) {
      // Reduced motion: no autoplay, so no pause button either
      toggle.hidden = true;
      sync();
      return;
    }

    root.classList.add('is-auto');
    root.addEventListener('animationend', (e) => {
      if (e.animationName === 'slider-fill' && e.target.closest('.slider__dot') === dots[index]) go(index + 1);
    });

    toggle.addEventListener('click', () => { stopped = !stopped; sync(); });

    // Hold while a mouse hovers, while keyboard focus is inside,
    // while the tab is hidden and while the slider is scrolled out of view.
    if (finePointer) {
      root.addEventListener('pointerenter', () => hold('hover', true));
      root.addEventListener('pointerleave', () => hold('hover', false));
    }
    root.addEventListener('focusin', (e) => hold('focus', e.target.matches(':focus-visible')));
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) hold('focus', false); });
    document.addEventListener('visibilitychange', () => hold('tab', document.hidden));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => hold('view', !entry.isIntersecting)).observe(root);
    }

    sync();
  })();

  /* ------------------------------------------------------------------------
     Video band: muted autoplay loop, only while on screen
     The file downloads the first time the band nears the viewport.
     With reduced motion it waits on the poster until someone presses play.
     ------------------------------------------------------------------------ */
  (() => {
    const band = $('[data-vband]');
    if (!band) return;
    const video = $('[data-vband-video]', band);
    const toggle = $('[data-vband-toggle]', band);
    let stopped = reduced;
    let inView = false;

    video.removeAttribute('controls');
    video.muted = true; // the property, not just the attribute, is what autoplay rules check
    toggle.hidden = false;

    function render() {
      const playing = !video.paused;
      band.classList.toggle('is-stopped', !playing);
      toggle.setAttribute('aria-label', playing ? 'Pause video' : 'Play video');
    }

    function update() {
      if (inView && !stopped && !document.hidden) {
        const p = video.play();
        // Blocked autoplay (e.g. iOS Low Power Mode): fall back to the play button.
        // AbortError just means we paused before playback began, so ignore it.
        if (p) p.catch((err) => { if (err.name === 'NotAllowedError') { stopped = true; render(); } });
      } else if (!video.paused) {
        video.pause();
      }
    }

    video.addEventListener('play', render);
    video.addEventListener('pause', render);
    toggle.addEventListener('click', () => { stopped = !video.paused; update(); });
    document.addEventListener('visibilitychange', update);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }, { rootMargin: '200px 0px' }).observe(band);
    } else {
      inView = true;
      update();
    }
    render();
  })();

  /* ------------------------------------------------------------------------
     Small things
     ------------------------------------------------------------------------ */
  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
})();
