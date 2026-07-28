/* ============================================================================
   TUNE PANEL — dev-only visual tuner (open the page with ?tune)
   Lets you manually adjust position / size / perspective of the hero + dreaming
   elements, drag them directly on the page, then copy the resulting CSS.
   Not loaded in normal visits (see loader at the bottom of main.js).
   ========================================================================== */
(() => {
  // Each entry: selector, label, and the tunable properties with current CSS defaults.
  // pos/size are % of the panel stage (matching the stylesheet), angles in deg, z in px.
  const ELEMENTS = [
    // FoV per panel: perspective (px, low = wide-angle/strong depth) + vanishing point (origin %).
    { sel: '.panel1-visual', label: 'P1 · FoV (camera)', panel: true, props: { fov: 1600, originX: 50, originY: 50 } },
    { sel: '.panel2-visual', label: 'P2 · FoV (camera)', panel: true, props: { fov: 1600, originX: 50, originY: 50 } },
    { sel: '#rug1',        label: 'P1 · Rug',        props: { width: 120, left: -4,   top: -9,   z: -300, rotY: -17.5, rotX: 28.5, rotZ: 2,    scale: 0.93 } },
    { sel: '#phoneIllu',   label: 'P1 · Phone',      props: { width: 66,  left: 18,   top: 13.5, z: -30,  rotY: 0,     rotX: 0,    rotZ: 0,    scale: 1.22 } },
    { sel: '#bedCard1',    label: 'P1 · Bed card',   props: { width: 44,  left: 31.8, top: 2.5,  z: 151,  rotY: -20.5, rotX: 26,   rotZ: 2.5,  scale: 0.87 } },
    { sel: '#pbbButton',   label: 'P1 · Ribbon',     props: { width: 86,  left: 7,    top: 33.5, z: 45,   rotY: 0,     rotX: 0,    rotZ: 0,    scale: 0.78 } },
    { sel: '#rug2',        label: 'P2 · Rug',        props: { width: 104, left: -15.5,top: 2,    z: -80,  rotY: 12,    rotX: 12,   rotZ: -9.5, scale: 0.94 } },
    { sel: '#uiIllu',      label: 'P2 · Checklist',  props: { width: 62,  left: 33.5, top: 10.5, z: -15,  rotY: 0,     rotX: 0,    rotZ: -2,   scale: 0.99 } },
    { sel: '#bedCard2',    label: 'P2 · Bed card',   props: { width: 46,  left: 7.7,  top: 38.6, z: 193,  rotY: 22.5,  rotX: 27,   rotZ: -7,   scale: 1 } },
    { sel: '#handDoodle',  label: 'P2 · Hand',       props: { width: 34,  left: 7.7,  top: 20.4, z: 212,  rotY: 0,     rotX: 0,    rotZ: 0,    scale: 1 } },
    // Dreaming bed: centered via flex, so we tune size + transform only (x/y in px).
    { sel: '.dreaming-bed', label: 'Dream · Bed', flow: true,
      props: { width: 440, x: 0, y: 0, z: 0, rotY: 0, rotX: 0, rotZ: -2, scale: 1 } },
  ];

  const RANGES = {
    width: { min: 10, max: 120, step: 0.5, unit: '%' },
    left:  { min: -40, max: 90, step: 0.5, unit: '%' },
    top:   { min: -40, max: 90, step: 0.5, unit: '%' },
    x:     { min: -300, max: 300, step: 1, unit: 'px' },
    y:     { min: -300, max: 300, step: 1, unit: 'px' },
    z:     { min: -300, max: 300, step: 1, unit: 'px' },
    rotY:  { min: -45, max: 45, step: 0.5, unit: 'deg' },
    rotX:  { min: -45, max: 45, step: 0.5, unit: 'deg' },
    rotZ:  { min: -45, max: 45, step: 0.5, unit: 'deg' },
    scale: { min: 0.3, max: 2, step: 0.01, unit: '' },
    fov:     { min: 300, max: 4000, step: 10, unit: 'px' },
    originX: { min: -50, max: 150, step: 1, unit: '%' },
    originY: { min: -50, max: 150, step: 1, unit: '%' },
  };
  // Dreaming bed width is px, not %
  const widthRangeFor = (item) => item.flow ? { min: 120, max: 800, step: 1, unit: 'px' } : RANGES.width;

  const state = ELEMENTS.map((e) => ({ ...e, props: { ...e.props }, el: document.querySelector(e.sel) }))
    .filter((e) => e.el);

  /* ---------- apply values to the page ---------- */
  function apply(item) {
    const p = item.props;
    if (item.panel) {
      item.el.style.perspective = `${p.fov}px`;
      item.el.style.perspectiveOrigin = `${p.originX}% ${p.originY}%`;
      return;
    }
    const t = [];
    if (item.flow) {
      item.el.style.maxWidth = 'none';
      item.el.style.width = `${p.width}px`;
      t.push(`translate(${p.x}px, ${p.y}px)`);
    } else {
      item.el.style.width = `${p.width}%`;
      item.el.style.left = `${p.left}%`;
      item.el.style.top = `${p.top}%`;
    }
    t.push(`translateZ(${p.z}px)`);
    if (p.rotY) t.push(`rotateY(${p.rotY}deg)`);
    if (p.rotX) t.push(`rotateX(${p.rotX}deg)`);
    if (p.rotZ) t.push(`rotate(${p.rotZ}deg)`);
    if (p.scale !== 1) t.push(`scale(${p.scale})`);
    item.el.style.transform = t.join(' ');
  }

  /* ---------- CSS output ---------- */
  function toCSS() {
    return state.map((item) => {
      const p = item.props;
      if (item.panel) {
        return `${item.sel} { perspective: ${p.fov}px; perspective-origin: ${p.originX}% ${p.originY}%; }`;
      }
      const t = [];
      if (item.flow) t.push(`translate(${p.x}px, ${p.y}px)`);
      t.push(`translateZ(${p.z}px)`);
      if (p.rotY) t.push(`rotateY(${p.rotY}deg)`);
      if (p.rotX) t.push(`rotateX(${p.rotX}deg)`);
      if (p.rotZ) t.push(`rotate(${p.rotZ}deg)`);
      if (p.scale !== 1) t.push(`scale(${p.scale})`);
      const decls = item.flow
        ? [`width: ${p.width}px;`]
        : [`width: ${p.width}%;`, `left: ${p.left}%;`, `top: ${p.top}%;`];
      decls.push(`transform: ${t.join(' ')};`);
      return `${item.sel} { ${decls.join(' ')} }`;
    }).join('\n');
  }

  /* ============================================================================
     FREE-FORM MODE — click ANY element on the page (headings, buttons, nav links,
     copy…) and nudge its position/scale/font-size. Unlike the curated 3D elements
     above, these live in normal document flow (grid/flex): dragging only applies a
     cosmetic transform: translate() on top of their natural position — it cannot
     move an element into a different grid column/row, that's a layout edit, not a
     nudge. A stable CSS selector is generated per element so the output can be
     pasted straight into the stylesheet.
     ========================================================================== */
  function cssPath(el) {
    if (el.id) return `#${CSS.escape(el.id)}`;
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && node !== document.body) {
      let piece = node.tagName.toLowerCase();
      const cls = [...node.classList].find((c) => !c.startsWith('tune-'));
      if (cls) piece += `.${CSS.escape(cls)}`;
      const parent = node.parentElement;
      if (parent) {
        const siblings = [...parent.children].filter((s) => s.tagName === node.tagName);
        if (siblings.length > 1) piece += `:nth-of-type(${siblings.indexOf(node) + 1})`;
      }
      parts.unshift(piece);
      node = parent;
    }
    return `body > ${parts.join(' > ')}`;
  }

  const freeItems = []; // { el, selector, props: {x,y,scale,fontSize}, baseFontSize }
  let freeCurrent = null;
  let picking = false;
  let hoverEl = null;

  function applyFree(item) {
    const p = item.props;
    item.el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.scale})`;
    item.el.style.fontSize = `${p.fontSize}px`;
  }
  function freeToCSS() {
    return freeItems.map((item) => {
      const p = item.props;
      return `${item.selector} { transform: translate(${p.x}px, ${p.y}px) scale(${p.scale}); font-size: ${p.fontSize}px; }`;
    }).join('\n');
  }
  function addFreeItem(el) {
    let item = freeItems.find((f) => f.el === el);
    if (item) return item;
    const baseFontSize = parseFloat(getComputedStyle(el).fontSize) || 16;
    item = { el, selector: cssPath(el), props: { x: 0, y: 0, scale: 1, fontSize: baseFontSize }, baseFontSize };
    el.classList.add('tune-picked');
    freeItems.push(item);
    return item;
  }

  /* ---------- panel UI ---------- */
  const panel = document.createElement('div');
  panel.id = 'tunePanel';
  panel.innerHTML = `
    <style>
      #tunePanel { position: fixed; top: 12px; right: 12px; z-index: 9999; width: 300px;
        max-height: calc(100vh - 24px); overflow-y: auto; background: rgba(18,18,24,0.96);
        color: #eee; font: 12px/1.4 -apple-system, sans-serif; border-radius: 12px;
        padding: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
      #tunePanel h4 { margin: 0 0 8px; font-size: 13px; }
      #tunePanel select, #tunePanel button, #tunePanel textarea { width: 100%; margin-bottom: 8px;
        background: #2a2a33; color: #eee; border: 1px solid #444; border-radius: 6px; padding: 6px; font-size: 12px; }
      #tunePanel .row { display: grid; grid-template-columns: 46px 1fr 52px; gap: 6px; align-items: center; margin-bottom: 4px; }
      #tunePanel input[type=range] { width: 100%; }
      #tunePanel input[type=number] { width: 100%; background: #2a2a33; color: #eee; border: 1px solid #444; border-radius: 4px; font-size: 11px; padding: 2px 4px; }
      #tunePanel .hint { color: #999; font-size: 11px; margin: 4px 0 8px; }
      #tunePanel textarea { height: 90px; font-family: monospace; font-size: 10px; white-space: pre; }
      #tunePanel .tabs { display: flex; gap: 6px; margin-bottom: 10px; }
      #tunePanel .tab { flex: 1; margin: 0; padding: 6px; text-align: center; border-radius: 6px; background: #2a2a33; cursor: pointer; }
      #tunePanel .tab.is-active { background: #A99BF0; color: #14141A; font-weight: 600; }
      #tunePanel #tunePick.is-armed { background: #A99BF0; color: #14141A; font-weight: 600; }
      .tune-selected { outline: 2px dashed #A99BF0 !important; outline-offset: 2px; }
      .tune-picked { outline: 2px solid #6C5CE7 !important; outline-offset: 2px; }
      .tune-hover { outline: 2px dashed #ff5c8a !important; outline-offset: 2px; cursor: crosshair !important; }
    </style>
    <h4>🎛 Tune panel</h4>
    <div class="tabs">
      <p class="tab is-active" id="tabCurated">Elementi 3D</p>
      <p class="tab" id="tabFree">Elemento libero</p>
    </div>

    <div id="curatedSection">
      <select id="tuneSelect"></select>
      <div class="hint">Trascina l'elemento sulla pagina per spostarlo. Shift+drag = scala.</div>
      <div id="tuneSliders"></div>
      <button id="tuneReset">Reset elemento</button>
    </div>

    <div id="freeSection" style="display:none">
      <button id="tunePick">🎯 Seleziona elemento sulla pagina</button>
      <div class="hint">Clicca il bottone poi clicca un testo/bottone/elemento qualsiasi nella pagina. Lo spostamento è cosmetico (transform): non cambia colonna/riga nel layout, solo la posizione visiva.</div>
      <select id="freeSelect"></select>
      <div id="freeSliders"></div>
      <button id="freeRemove">Rimuovi elemento</button>
    </div>

    <button id="tuneCopy">📋 Copia tutto il CSS</button>
    <textarea id="tuneOut" readonly></textarea>
  `;
  document.body.appendChild(panel);

  const sel = panel.querySelector('#tuneSelect');
  const slidersBox = panel.querySelector('#tuneSliders');
  const out = panel.querySelector('#tuneOut');
  state.forEach((item, i) => sel.add(new Option(item.label, i)));

  let current = state[0];

  function refreshOut() {
    out.value = [toCSS(), freeToCSS()].filter(Boolean).join('\n');
  }

  /* ---------- tab switching ---------- */
  const tabCurated = panel.querySelector('#tabCurated');
  const tabFree = panel.querySelector('#tabFree');
  const curatedSection = panel.querySelector('#curatedSection');
  const freeSection = panel.querySelector('#freeSection');
  function setTab(tab) {
    const isCurated = tab === 'curated';
    tabCurated.classList.toggle('is-active', isCurated);
    tabFree.classList.toggle('is-active', !isCurated);
    curatedSection.style.display = isCurated ? '' : 'none';
    freeSection.style.display = isCurated ? 'none' : '';
    if (!isCurated) stopPicking();
  }
  tabCurated.addEventListener('click', () => setTab('curated'));
  tabFree.addEventListener('click', () => setTab('free'));

  function buildSliders() {
    slidersBox.innerHTML = '';
    Object.keys(current.props).forEach((key) => {
      const range = key === 'width' ? widthRangeFor(current) : RANGES[key];
      if (!range) return;
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `<span>${key}</span>
        <input type="range" min="${range.min}" max="${range.max}" step="${range.step}" value="${current.props[key]}">
        <input type="number" step="${range.step}" value="${current.props[key]}">`;
      const [slider, num] = row.querySelectorAll('input');
      const onChange = (v) => {
        current.props[key] = parseFloat(v);
        slider.value = num.value = current.props[key];
        apply(current); refreshOut();
      };
      slider.addEventListener('input', () => onChange(slider.value));
      num.addEventListener('input', () => onChange(num.value));
      slidersBox.appendChild(row);
    });
  }

  function select(i) {
    state.forEach((s) => s.el.classList.remove('tune-selected'));
    current = state[i];
    current.el.classList.add('tune-selected');
    sel.value = i;
    buildSliders();
  }
  sel.addEventListener('change', () => select(+sel.value));

  panel.querySelector('#tuneReset').addEventListener('click', () => {
    const def = ELEMENTS.find((e) => e.sel === current.sel);
    current.props = { ...def.props };
    apply(current); buildSliders(); refreshOut();
  });
  panel.querySelector('#tuneCopy').addEventListener('click', async () => {
    refreshOut();
    try { await navigator.clipboard.writeText(out.value); panel.querySelector('#tuneCopy').textContent = '✅ Copiato!'; }
    catch { out.select(); document.execCommand('copy'); }
    setTimeout(() => { panel.querySelector('#tuneCopy').textContent = '📋 Copia CSS'; }, 1200);
  });

  /* ---------- drag directly on the page ---------- */
  state.forEach((item, i) => {
    if (item.panel) return; // FoV entries are slider-only (no direct drag)
    item.el.style.pointerEvents = 'auto';
    item.el.style.cursor = 'move';
    item.el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      select(i);
      const startX = e.clientX, startY = e.clientY;
      const start = { ...item.props };
      const stage = item.flow ? item.el.parentElement : item.el.closest('.panel-stage');
      const rect = stage.getBoundingClientRect();
      const move = (ev) => {
        const dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (ev.shiftKey) {
          item.props.scale = Math.max(0.3, Math.min(2, +(start.scale + dx / 200).toFixed(2)));
        } else if (item.flow) {
          item.props.x = Math.round(start.x + dx);
          item.props.y = Math.round(start.y + dy);
        } else {
          item.props.left = +(start.left + (dx / rect.width) * 100).toFixed(1);
          item.props.top = +(start.top + (dy / rect.height) * 100).toFixed(1);
        }
        apply(item); buildSliders(); refreshOut();
      };
      const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  });

  // Cursor-tilt on the panels fights with dragging — disable it while tuning
  // by capturing mousemove on the visuals before main.js's handlers run.
  document.querySelectorAll('.panel-visual').forEach((v) => {
    v.addEventListener('mousemove', (e) => e.stopImmediatePropagation(), true);
    const stage = v.querySelector('.panel-stage');
    if (stage) stage.style.transform = '';
  });

  /* ---------- free-form UI wiring ---------- */
  const pickBtn = panel.querySelector('#tunePick');
  const freeSelect = panel.querySelector('#freeSelect');
  const freeSlidersBox = panel.querySelector('#freeSliders');
  const freeRemoveBtn = panel.querySelector('#freeRemove');

  const FREE_RANGES = {
    x: { min: -300, max: 300, step: 1, unit: 'px' },
    y: { min: -300, max: 300, step: 1, unit: 'px' },
    scale: { min: 0.3, max: 3, step: 0.01, unit: '' },
  };

  function rebuildFreeSelect() {
    freeSelect.innerHTML = '';
    freeItems.forEach((item, i) => {
      const label = item.selector.length > 40 ? `…${item.selector.slice(-37)}` : item.selector;
      freeSelect.add(new Option(label, i));
    });
    freeSelect.value = freeItems.indexOf(freeCurrent);
  }

  function buildFreeSliders() {
    freeSlidersBox.innerHTML = '';
    if (!freeCurrent) return;
    const fontMax = Math.max(200, Math.round(freeCurrent.baseFontSize * 3));
    const ranges = { ...FREE_RANGES, fontSize: { min: 6, max: fontMax, step: 1, unit: 'px' } };
    Object.keys(freeCurrent.props).forEach((key) => {
      const range = ranges[key];
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `<span>${key}</span>
        <input type="range" min="${range.min}" max="${range.max}" step="${range.step}" value="${freeCurrent.props[key]}">
        <input type="number" step="${range.step}" value="${freeCurrent.props[key]}">`;
      const [slider, num] = row.querySelectorAll('input');
      const onChange = (v) => {
        freeCurrent.props[key] = parseFloat(v);
        slider.value = num.value = freeCurrent.props[key];
        applyFree(freeCurrent); refreshOut();
      };
      slider.addEventListener('input', () => onChange(slider.value));
      num.addEventListener('input', () => onChange(num.value));
      freeSlidersBox.appendChild(row);
    });
  }

  function selectFree(item) {
    if (freeCurrent) freeCurrent.el.classList.remove('tune-selected');
    freeCurrent = item;
    if (freeCurrent) freeCurrent.el.classList.add('tune-selected');
    rebuildFreeSelect();
    buildFreeSliders();
  }
  freeSelect.addEventListener('change', () => selectFree(freeItems[+freeSelect.value]));

  freeRemoveBtn.addEventListener('click', () => {
    if (!freeCurrent) return;
    freeCurrent.el.style.transform = '';
    freeCurrent.el.style.fontSize = '';
    freeCurrent.el.classList.remove('tune-picked', 'tune-selected');
    freeItems.splice(freeItems.indexOf(freeCurrent), 1);
    selectFree(freeItems[0] || null);
    refreshOut();
  });

  function clearHover() {
    if (hoverEl) hoverEl.classList.remove('tune-hover');
    hoverEl = null;
  }
  function onHoverMove(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el === hoverEl || panel.contains(el)) return;
    clearHover();
    hoverEl = el;
    hoverEl.classList.add('tune-hover');
  }
  function onPick(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || panel.contains(el)) return;
    e.preventDefault();
    e.stopPropagation();
    // Elements already managed under "Elementi 3D" get tuned there, not here —
    // avoids two systems applying conflicting transforms to the same element.
    if (state.some((s) => s.el === el)) {
      alert('Questo elemento è già gestito nel tab "Elementi 3D".');
      stopPicking();
      return;
    }
    const item = addFreeItem(el);
    applyFree(item);
    rebuildFreeSelect();
    selectFree(item);
    refreshOut();
    stopPicking();
  }
  function startPicking() {
    picking = true;
    pickBtn.classList.add('is-armed');
    pickBtn.textContent = '🎯 Clicca un elemento… (Esc per annullare)';
    document.addEventListener('mousemove', onHoverMove, true);
    document.addEventListener('click', onPick, true);
    document.addEventListener('keydown', onEscape, true);
  }
  function stopPicking() {
    picking = false;
    pickBtn.classList.remove('is-armed');
    pickBtn.textContent = '🎯 Seleziona elemento sulla pagina';
    document.removeEventListener('mousemove', onHoverMove, true);
    document.removeEventListener('click', onPick, true);
    document.removeEventListener('keydown', onEscape, true);
    clearHover();
  }
  function onEscape(e) { if (e.key === 'Escape') stopPicking(); }
  pickBtn.addEventListener('click', () => (picking ? stopPicking() : startPicking()));

  // Dragging a picked element directly on the page (once selected, no re-pick needed).
  document.addEventListener('pointerdown', (e) => {
    if (picking) return;
    const item = freeItems.find((f) => f.el === e.target || f.el.contains(e.target));
    if (!item) return;
    e.preventDefault();
    selectFree(item);
    const startX = e.clientX, startY = e.clientY;
    const start = { ...item.props };
    const move = (ev) => {
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (ev.shiftKey) {
        item.props.scale = Math.max(0.3, Math.min(3, +(start.scale + dx / 200).toFixed(2)));
      } else {
        item.props.x = Math.round(start.x + dx);
        item.props.y = Math.round(start.y + dy);
      }
      applyFree(item); buildFreeSliders(); refreshOut();
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }, true);

  state.forEach(apply);
  select(0);
  refreshOut();
})();
