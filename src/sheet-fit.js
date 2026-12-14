/* Fits every column of the hisab sheets to its longest number, so amounts are always shown in full.
   Each table gets --amtw (widest amount) and --notew (widest name); CSS turns them into minimum widths. */
(function () {
  var cv = document.createElement('canvas').getContext('2d'), raf = 0, last = new WeakMap();
  function width(list) {
    if (!list.length) return 0;
    var cs = getComputedStyle(list[0]); cv.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var w = 0, i, v;
    for (i = 0; i < list.length; i++) { v = list[i].value; if (v) w = Math.max(w, cv.measureText(v).width); }
    var pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 10;
    return w ? Math.ceil(w + pad) : 0;
  }
  function fit() {
    raf = 0;
    // column fitting is for the shop Daily Hisab (the sheet with the Account list); other sheets keep their layout
    var on = !!document.querySelector('#ledgerGrid .panel[data-section="account"]');
    document.documentElement.classList.toggle('sf-fit', on);
    var tables = on ? document.querySelectorAll('table.ledger') : [];
    for (var t = 0; t < tables.length; t++) {
      var tb = tables[t];
      var a = width(tb.querySelectorAll('.amount-input')), n = width(tb.querySelectorAll('.note-input'));
      // Daily Cost: room for the small sum label + the total on one line
      var cx = tb.querySelectorAll('td.has-cx');
      if (cx.length) {
        var w0 = 0; cv.font = '12px Lato, "Segoe UI", sans-serif';
        for (var q = 0; q < cx.length; q++) {
          var lb = cx[q].querySelector('.cx'), ip = cx[q].querySelector('.amount-input');
          var cs0 = ip ? getComputedStyle(ip) : null, vw = 0;
          if (cs0) { var f0 = cv.font; cv.font = cs0.fontWeight + ' ' + cs0.fontSize + ' ' + cs0.fontFamily; vw = cv.measureText(ip.value || '').width; cv.font = f0; }
          w0 = Math.max(w0, (lb ? cv.measureText(lb.textContent).width + 12 : 0) + vw + 34);
        }
        a = Math.max(a, Math.ceil(w0));
      }
      var key = a + '|' + n;
      if (last.get(tb) === key) continue;
      last.set(tb, key);
      tb.style.setProperty('--amtw', a ? a + 'px' : '0px');
      tb.style.setProperty('--notew', n ? n + 'px' : '0px');
      // the table claims the room it needs, so its grid column grows instead of squeezing the numbers
      var row = tb.rows[0], need = 0;
      if (row) for (var c = 0; c < row.cells.length; c++) {
        var td = row.cells[c];
        need += td.querySelector('.amount-input') ? Math.max(a, 84) : td.classList.contains('note-cell') ? Math.max(n, 90) : td.classList.contains('num') ? 0 : 90;
      }
      tb.style.minWidth = need ? need + 'px' : '';
    }
    if (on) fitGrids();
    shrinkToFit(document.querySelectorAll('.ot-v,#pulseCommission,#pulseTotal,#pulseProfit'));
  }
  // each grid column is at least as wide as the widest table in it; the grid scrolls sideways if it must
  var gridKey = new WeakMap();
  function fitGrids() {
    var grids = document.querySelectorAll('.ledger-grid');
    for (var g = 0; g < grids.length; g++) {
      var gr = grids[g], items = gr.children, mins = [];
      for (var i = 0; i < items.length; i++) {
        var m = 0, ts = items[i].querySelectorAll('table.ledger');
        for (var k = 0; k < ts.length; k++) m = Math.max(m, parseFloat(ts[k].style.minWidth) || 0);
        mins.push(Math.ceil(m + 4));
      }
      var key = mins.join(',') + '|' + innerWidth;
      if (gridKey.get(gr) === key) continue;
      gridKey.set(gr, key);
      gr.style.gridTemplateColumns = '';
      var n = getComputedStyle(gr).gridTemplateColumns.split(' ').filter(Boolean).length || 1, need = [];
      for (i = 0; i < n; i++) need[i] = 0;
      for (i = 0; i < mins.length; i++) need[i % n] = Math.max(need[i % n], mins[i]);
      gr.style.gridTemplateColumns = need.map(function (x) { return 'minmax(' + x + 'px,1fr)'; }).join(' ');
    }
  }
  // long totals: make the text smaller instead of cutting it off with "…"
  function shrinkToFit(els) {
    for (var i = 0; i < els.length; i++) {
      var el = els[i], base = el.__fs || (el.__fs = parseFloat(getComputedStyle(el).fontSize));
      if (!el.clientWidth) continue;
      el.style.fontSize = base + 'px';
      el.style.textOverflow = 'clip';
      var fs = base;
      var box = el.parentElement, room = function () {
        var b = box.getBoundingClientRect(), cs = getComputedStyle(box);
        return b.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
      };
      while ((el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().left + el.scrollWidth > room() + 1) && fs > 11) { fs -= 1; el.style.fontSize = fs + 'px'; }
    }
  }
  // Daily Hisab: an Account balance that is the same as on the previous saved day (not updated yet)
  // gets a soft red fill. Uses the sheet's own store, storageKey() and getPreviousSavedDate().
  var prevAcc = { forDate: null, date: null, vals: null, busy: false };
  function sheetGlobal(name) { try { return (0, eval)(name); } catch (e) { return undefined; } }
  function loadPrevAcc() {
    var cd = sheetGlobal('currentDate'), gp = sheetGlobal('getPreviousSavedDate'), st = sheetGlobal('store'), sk = sheetGlobal('storageKey');
    if (!cd || typeof gp !== 'function' || !st || typeof sk !== 'function' || prevAcc.busy || prevAcc.forDate === cd) return;
    prevAcc.busy = true;
    gp(cd).then(function (pd) {
      if (!pd) return null;
      return st.get(sk(pd)).then(function (rec) {
        var v = rec && rec.value; if (typeof v === 'string') v = JSON.parse(v);
        return { date: pd, vals: ((v && v.sections && v.sections.account) || []).map(function (r) { return r ? r.amt : ''; }) };
      });
    }).then(function (r) {
      prevAcc = { forDate: cd, date: r ? r.date : null, vals: r ? r.vals : null, busy: false }; markAcc();
    }, function () { prevAcc.busy = false; });
  }
  function markAcc() {
    var ins = document.querySelectorAll('.panel[data-section="account"] .amount-input');
    for (var i = 0; i < ins.length; i++) {
      var inp = ins[i], td = inp.closest('td'), k = +inp.getAttribute('data-idx') - 1;
      var p = prevAcc.vals && prevAcc.vals[k], c = String(inp.value || '').trim();
      var same = c !== '' && p != null && String(p).trim() !== '' && parseFloat(c) === parseFloat(String(p).replace(/,/g, ''));
      if (td) td.classList.toggle('acc-same', same);
      if (same) inp.title = 'Same as ' + prevAcc.date + ': not changed'; else if (inp.title.indexOf('Same as ') === 0) inp.title = '';
    }
  }
  function accCheck() {
    if (!document.querySelector('.panel[data-section="account"] .amount-input')) return;
    var cd = sheetGlobal('currentDate');
    if (cd && cd !== prevAcc.forDate) { if (prevAcc.forDate) { prevAcc.vals = null; markAcc(); } loadPrevAcc(); }
    else markAcc();
  }
  function soon() { if (!raf) raf = requestAnimationFrame(function () { fit(); accCheck(); }); }
  function wrap(name) {
    var f = window[name]; if (typeof f !== 'function' || f.__fit) return;
    var w = function () { var r = f.apply(this, arguments); if (r && typeof r.then === 'function') r.then(soon, soon); else soon(); return r; };
    w.__fit = true; window[name] = w;
  }
  document.addEventListener('input', soon, true);
  document.addEventListener('focusin', function () { setTimeout(soon, 0); }, true);
  document.addEventListener('focusout', function () { setTimeout(soon, 30); }, true);
  document.addEventListener('change', soon, true);
  // The mouse wheel scrolls the whole page, even with the cursor over the Add / Shopon / Modina / Cost boxes.
  // Alt + wheel scrolls inside a box; typing, arrow keys and touch still move inside it as before.
  addEventListener('wheel', function (e) {
    if (e.altKey || e.ctrlKey || !e.deltaY || !e.target.closest) return;
    var box = e.target.closest('.ledger-scroll');
    if (!box) return;
    if (box.classList.contains('grow-box') && box.scrollHeight > box.clientHeight + 1) return;   // bank: a full box scrolls itself
    e.preventDefault();
    var k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
    (document.scrollingElement || document.documentElement).scrollBy(0, e.deltaY * k);
  }, { passive: false });
  addEventListener('wheel', function (e) {
    if (!e.altKey || !e.target.closest) return;
    var box = e.target.closest('.ledger-scroll');
    if (!box) return;
    e.preventDefault();
    box.scrollTop += (e.deltaY || e.deltaX) * (e.deltaMode === 1 ? 40 : 1);
  }, { passive: false });
  // DBBL top row: ‹ › change the day; ⋮ opens Save / Backup / Restore
  function stepDay(n) {
    var i = document.getElementById('hisabDate'); if (!i || !i.value || i.disabled) return;
    var p = i.value.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n);
    i.value = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    i.dispatchEvent(new Event('change', { bubbles: true }));
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('#dayPrev,#dayNext,#menuBtn,.tb-item') : null;
    var pop = document.getElementById('menuPop'), btn = document.getElementById('menuBtn');
    if (e.target.closest && e.target.closest('.hx-day')) {   // the green "Today" pill jumps to today
      var hd = document.getElementById('hisabDate'), n = new Date(), td = new Date(n.getTime() - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
      if (hd && hd.value !== td && !hd.disabled) { hd.value = td; hd.dispatchEvent(new Event('change', { bubbles: true })); }
      return;
    }
    if (t && t.id === 'dayPrev') return stepDay(-1);
    if (t && t.id === 'dayNext') return stepDay(1);
    if (t && t.id === 'menuBtn') { var open = pop.hidden; pop.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); return; }
    if (pop && !pop.hidden && (!e.target.closest('#tbMenu') || (t && t.classList.contains('tb-item')))) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', function (e) {
    var pop = document.getElementById('menuPop');
    if (e.key === 'Escape' && pop && !pop.hidden) { pop.hidden = true; document.getElementById('menuBtn').focus(); }
  });
  // Daily Cost: a sum like 5000+6000+1000 is kept. The box shows the total (what all totals use) and the
  // sum in small text above it; clicking the box brings the sum back for editing. Saved as row.f next to row.amt.
  function isCostAmt(el) { return el && el.matches && el.matches('.amount-input[data-section="cost"]'); }
  function hasOps(v) { return /\d\s*[+\-]\s*\.?\d/.test(String(v || '')); }
  function cxLabel(inp) {
    var td = inp.closest('td'); if (!td) return;
    var l = td.querySelector('.cx'), ex = inp.dataset.expr || '';
    if (!ex || document.activeElement === inp) { if (l) l.remove(); td.classList.remove('has-cx'); return; }
    if (!l) { l = document.createElement('span'); l.className = 'cx'; td.appendChild(l); }
    l.textContent = ex.replace(/([+\-])/g, ' $1 '); td.classList.add('has-cx');
  }
  function cxAll() { [].forEach.call(document.querySelectorAll('.amount-input[data-section="cost"]'), cxLabel); }
  document.addEventListener('focusin', function (e) {
    var t = e.target;
    if (isCostAmt(t) && t.dataset.expr && !t.readOnly) { t.value = t.dataset.expr; cxLabel(t); try { t.select(); } catch (x) {} }
  }, true);
  document.addEventListener('focusout', function (e) {
    var t = e.target; if (!isCostAmt(t)) return;
    if (hasOps(t.value)) t.dataset.expr = t.value.replace(/\s+/g, ''); else delete t.dataset.expr;
    setTimeout(function () { cxLabel(t); }, 0);
  }, true);
  function wrapState() {
    var g = window.gatherState, a = window.applyState;
    if (typeof g === 'function' && !g.__cx) {
      var wg = function () {
        var st = g.apply(this, arguments);
        try {
          var rows = st && st.sections && st.sections.cost;
          if (rows) [].forEach.call(document.querySelectorAll('.amount-input[data-section="cost"]'), function (inp) {
            var r = rows[+inp.dataset.idx - 1]; if (!r) return;
            var ex = document.activeElement === inp && hasOps(inp.value) ? inp.value.replace(/\s+/g, '') : (inp.dataset.expr || '');
            var ev = ex && typeof window.evalSum === 'function' ? window.evalSum(ex) : null;
            if (ev) { r.f = ex; r.amt = String(ev.value); }      // the saved amount is always the plain total
          });
        } catch (e) {}
        return st;
      };
      wg.__cx = true; window.gatherState = wg;
    }
    if (typeof a === 'function' && !a.__cx) {
      var wa = function (st) {
        var r = a.apply(this, arguments);
        try {
          var rows = (st && st.sections && st.sections.cost) || [];
          [].forEach.call(document.querySelectorAll('.amount-input[data-section="cost"]'), function (inp) {
            var row = rows[+inp.dataset.idx - 1];
            if (row && row.f) inp.dataset.expr = row.f; else delete inp.dataset.expr;
          });
          cxAll();
        } catch (e) {}
        return r;
      };
      wa.__cx = true; for (var k in a) wa[k] = a[k]; window.applyState = wa;
    }
  }
  // Daily Hisab: Shopon / Modina columns are filled from the Shopon / Modina pages for the open date.
  // Those rows are marked auto (read-only, kept on top); amounts typed by hand stay below them. A day whose
  // columns were already typed by hand (and has no auto rows) is left alone, so nothing is counted twice.
  function smRows(key) { return [].slice.call(document.querySelectorAll('.amount-input[data-section="' + key + '"]')); }
  function syncSmColumns() {
    var cd = sheetGlobal('currentDate'), ready = sheetGlobal('dayReady');
    if (!cd || !ready || !smRows('shopon').length) return;
    var lb = document.getElementById('lockBadge'); if (lb && lb.classList.contains('show')) return;
    var day = null; try { day = window.parent && window.parent.__smDay && window.parent.__smDay(cd); } catch (e) { return; }
    if (!day) return;
    var changed = false;
    if (day === 'off') {                // Shopon / Modina pages switched off: unlock rows they filled before
      ['shopon', 'modina'].forEach(function (key) { smRows(key).forEach(function (inp) { if (inp.dataset.auto === '1') { delete inp.dataset.auto; inp.readOnly = false; inp.title = ''; changed = true; } }); });
      if (changed) { var sa0 = sheetGlobal('scheduleAutoSave'); try { if (typeof sa0 === 'function') sa0(); } catch (e) {} }
      return;
    }
    ['shopon', 'modina'].forEach(function (key) {
      var ins = smRows(key); if (!ins.length) return;
      var ae = document.activeElement; if (ae && ins.indexOf(ae) >= 0 && !ae.readOnly) return;     // never while typing there
      var hasAuto = ins.some(function (i) { return i.dataset.auto === '1'; });
      var manual = ins.filter(function (i) { return i.dataset.auto !== '1' && String(i.value).trim() !== ''; }).map(function (i) { return i.value; });
      if (!hasAuto && manual.length && day[key].length) return;     // typed by hand before: keep as it is
      var autos = day[key].map(function (e) { return String(Math.round(e.amount * 100) / 100); });
      var rows = autos.map(function (v) { return { v: v, auto: true }; }).concat(manual.map(function (v) { return { v: v, auto: false }; }));
      ins.forEach(function (inp, i) {
        var r = rows[i] || { v: '', auto: false }, wasAuto = inp.dataset.auto === '1';
        if (inp.value !== r.v || wasAuto !== r.auto) {
          inp.value = r.v; changed = true;
          if (r.auto) { inp.dataset.auto = '1'; inp.readOnly = true; inp.title = 'From the ' + (key === 'shopon' ? 'Shopon' : 'Modina') + ' page (change it there)'; }
          else { delete inp.dataset.auto; if (wasAuto) inp.readOnly = false; inp.title = ''; }
        }
      });
    });
    if (changed) {
      var rc = sheetGlobal('recalc'), sa = sheetGlobal('scheduleAutoSave'), us = sheetGlobal('updateScrollRows');
      try { if (typeof rc === 'function') rc(); if (typeof us === 'function') us(); if (typeof sa === 'function') sa(); } catch (e) {}
    }
  }
  // keep the auto mark when the day is saved and loaded again
  function wrapSmState() {
    var g = window.gatherState, a = window.applyState;
    if (typeof g === 'function' && !g.__sm) {
      var wg = function () {
        var st = g.apply(this, arguments);
        try { ['shopon', 'modina'].forEach(function (key) { var rows = st.sections && st.sections[key]; if (!rows) return; smRows(key).forEach(function (inp) { var r = rows[+inp.dataset.idx - 1]; if (r && inp.dataset.auto === '1') r.auto = 1; }); }); } catch (e) {}
        return st;
      };
      wg.__sm = true; for (var k in g) wg[k] = g[k]; window.gatherState = wg;
    }
    if (typeof a === 'function' && !a.__sm) {
      var wa = function (st) {
        var r = a.apply(this, arguments);
        try { ['shopon', 'modina'].forEach(function (key) { var rows = (st && st.sections && st.sections[key]) || []; smRows(key).forEach(function (inp) { var row = rows[+inp.dataset.idx - 1]; if (row && row.auto) { inp.dataset.auto = '1'; inp.readOnly = true; } else if (inp.dataset.auto) { delete inp.dataset.auto; inp.readOnly = false; } }); }); } catch (e) {}
        setTimeout(syncSmColumns, 50);
        setTimeout(function () { lastCompact = null; lastRestore = null; dueSnapTake('customerDue', true); dueSnapTake('myDue', true); }, 60);
        return r;
      };
      wa.__sm = true; for (var j in a) wa[j] = a[j]; window.applyState = wa;
    }
  }
  setInterval(syncSmColumns, 2000);

  // Daily Hisab: the Add box is sized so Commission ends on the same line as the other columns. Fonts, new
  // rows, wider columns or a new day can change the heights later, so check it and re-size when it is off.
  function alignAddBox() {
    var cp = document.querySelector('.panel[data-section="commission"]'), mp = document.querySelector('.panel[data-section="modina"]');
    var ap = document.querySelector('.panel[data-section="add"]');
    if (!cp || !mp || !ap || !mp.offsetHeight) return;
    if (Math.abs(mp.getBoundingClientRect().top - ap.getBoundingClientRect().top) > 4) return;   // not side by side (phone)
    if (Math.abs(cp.getBoundingClientRect().bottom - mp.getBoundingClientRect().bottom) > 2) {
      var us = sheetGlobal('updateScrollRows'); try { if (typeof us === 'function') us(); } catch (e) {}
    }
  }
  setInterval(alignAddBox, 1000);

  // DBBL Cash Count: one row per banknote. Type the pieces and the amount fills in (pcs × note); type the
  // amount and the pieces fill in. The amount is what the sheet saves and adds up, as before.
  var DENOMS = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];
  function ccFill(pi, amt, den) {
    var a = parseFloat(String(amt.value).replace(/,/g, '')), t = '';
    if (isFinite(a) && a) { var q = a / den; t = Math.abs(q - Math.round(q)) < 1e-9 ? String(Math.round(q)) : String(Math.round(q * 100) / 100); }
    if (pi.value !== t) pi.value = t;
    pi.classList.toggle('cc-frac', t.indexOf('.') >= 0);
  }
  function ccDen(tr) {                                        // the note a Cash Count row stands for (rows 1-10), 0 for Combined rows
    var a = tr.querySelector('.amount-input'), k = a ? +a.getAttribute('data-idx') : 0;
    return DENOMS[k - 1] || 0;
  }
  function setupCashCount() {
    if (!document.getElementById('pinPanel')) return;                      // DBBL sheet only
    var panel = document.querySelector('.panel[data-section="cashCount"]'); if (!panel || panel.dataset.cc) return;
    var table = panel.querySelector('table.ledger'); if (!table || !table.tBodies[0]) return;
    panel.dataset.cc = '1'; panel.classList.add('cc-dual');
    var body = table.tBodies[0];
    var th = document.createElement('thead'); th.innerHTML = '<tr><th class="cc-h">Note</th><th class="cc-h">Pcs</th><th class="cc-h cc-h-amt">Amount</th></tr>';
    table.insertBefore(th, body);
    var all = [].slice.call(body.rows);
    var man = all.filter(function (tr) { return !ccDen(tr); });
    man.slice().reverse().forEach(function (tr) { body.insertBefore(tr, body.firstChild); });   // Combined rows go above the notes
    function goRow(tr, step) {                                 // next / previous row: pieces box for a note, amount box for Combined
      var r = tr, x = null;
      do { r = step > 0 ? r.nextElementSibling : r.previousElementSibling; } while (r && r.hidden);
      if (!r) return false;
      x = r.querySelector('.cc-pcs-input') || r.querySelector('.amount-input'); if (!x) return false;
      x.focus(); x.select && x.select(); return true;
    }
    function nav(tr, e) {
      if (e.key === 'Enter' || e.key === 'ArrowDown') { if (goRow(tr, 1)) { e.preventDefault(); e.stopPropagation(); } }
      else if (e.key === 'ArrowUp') { if (goRow(tr, -1)) { e.preventDefault(); e.stopPropagation(); } }
    }
    [].forEach.call(body.rows, function (tr) {
      var den = ccDen(tr), amt = tr.querySelector('.amount-input'); if (!amt) return;
      var amtTd = amt.closest('td');
      amt.removeAttribute('placeholder');
      if (!den) {                                              // combined amount, typed by hand
        tr.classList.add('cc-man');
        var lab = document.createElement('td'); lab.className = 'cc-den cc-man-lab'; lab.colSpan = 2; lab.textContent = 'Combined';
        tr.insertBefore(lab, amtTd);
        amt.setAttribute('aria-label', 'Combined amount, typed by hand');
        amt.addEventListener('keydown', function (e) { nav(tr, e); });
        return;
      }
      var d = document.createElement('td'); d.className = 'cc-den'; d.textContent = '৳' + den.toLocaleString('en-IN');
      var pc = document.createElement('td'); pc.className = 'cc-pcs';
      var pi = document.createElement('input'); pi.type = 'text'; pi.inputMode = 'numeric'; pi.autocomplete = 'off';
      pi.className = 'cc-pcs-input'; pi.setAttribute('aria-label', den + ' taka notes: pieces');
      pc.appendChild(pi); tr.insertBefore(d, amtTd); tr.insertBefore(pc, amtTd);
      amt.setAttribute('aria-label', den + ' taka notes: amount');
      pi.addEventListener('input', function () {
        var v = pi.value.replace(/[^\d]/g, ''); if (v !== pi.value) pi.value = v;
        var n = v === '' ? '' : String(+v * den);
        if (amt.value !== n) { amt.value = n; amt.dispatchEvent(new Event('input', { bubbles: true })); }
        pi.classList.remove('cc-frac');
      });
      pi.addEventListener('focus', function () { pi.select(); });
      pi.addEventListener('keydown', function (e) {               // Enter / ↓ = next row, ↑ = previous, → = amount
        if (e.key === 'ArrowRight' && pi.selectionStart === pi.value.length) { e.preventDefault(); amt.focus(); amt.select && amt.select(); return; }
        nav(tr, e);
      });
      amt.addEventListener('keydown', function (e) {              // ← from the amount goes back to the pieces
        if (e.key === 'ArrowLeft' && amt.selectionStart === 0 && amt.selectionEnd === 0) { e.preventDefault(); pi.focus(); return; }
        nav(tr, e);
      });
      amt.addEventListener('input', function () { if (document.activeElement !== pi) ccFill(pi, amt, den); });
      ccFill(pi, amt, den);
    });
  }
  function ccRefresh() {
    setupCashCount();
    if (document.getElementById('pinPanel'))                    // bank sheet: no placeholder text anywhere
      [].forEach.call(document.querySelectorAll('input[placeholder],textarea[placeholder]'), function (x) { x.removeAttribute('placeholder'); });
    [].forEach.call(document.querySelectorAll('.cc-dual tbody tr'), function (tr) {
      var pi = tr.querySelector('.cc-pcs-input'), amt = tr.querySelector('.amount-input'), den = ccDen(tr);
      if (pi && amt && den && document.activeElement !== pi) ccFill(pi, amt, den);
    });
  }
  // DBBL: boxes show only the rows that fit. When the last shown row gets data the next row opens (up to 100)
  // and the box scrolls to it. DSR / Extra Cash In / Exit keep a fixed number of rows (more only for saved data).
  var GROW_FILL = ['cashDeposit', 'cashWithdrawal'], GROW_FIX = { internalDeposit: 10, internalWithdrawal: 10 };
  var KEEP = { extraIn: 5, extraOut: 5 }, DSR_SHOW = 3, rowH0 = 0;
  function wide() { return matchMedia('(min-width:861px)').matches; }
  function rowFilled(tr) {
    return [].some.call(tr.querySelectorAll('input'), function (x) { return !x.readOnly && String(x.value).trim() !== ''; });
  }
  function lastFilled(rows) { for (var i = rows.length - 1; i >= 0; i--) if (rowFilled(rows[i])) return i; return -1; }
  function growSetup() {
    GROW_FILL.concat(Object.keys(GROW_FIX)).forEach(function (k) {
      var panel = document.querySelector('.panel[data-section="' + k + '"]'); if (!panel) return;
      var t = panel.querySelector('table.ledger'); if (!t || t.parentNode.classList.contains('grow-box')) return;
      var box = document.createElement('div'); box.className = 'grow-box gb-fill' + (GROW_FIX[k] ? ' gb-fix' : '');
      t.parentNode.insertBefore(box, t); box.appendChild(t); panel.classList.add('gb-panel', 'gb-p-fill');
    });
    var ps = document.querySelector('#pinPanel .pin-scroll'); if (ps && !ps.classList.contains('grow-box')) ps.classList.add('grow-box', 'gb-fill');
  }
  function showRows(rows, show) { rows.forEach(function (tr, i) { var h = i >= show; if (tr.hidden !== h) tr.hidden = h; }); }
  function growBox(box, base, typed) {
    var rows = [].slice.call(box.querySelectorAll('tbody tr')); if (!rows.length) return;
    var before = rows.filter(function (r) { return !r.hidden; }).length;
    var lf = lastFilled(rows), show = Math.min(rows.length, Math.max(base, lf + 2));
    var ae = document.activeElement, ai = ae && box.contains(ae) ? rows.indexOf(ae.closest('tr')) : -1;
    if (ai + 1 > show) show = ai + 1;
    showRows(rows, show);
    if (typed && show > before && ai >= 0 && rows[ai + 1]) {      // a new row just opened under the one being typed in: bring it into view
      var d = rows[ai + 1].getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
      if (d > 0) box.scrollTop += d;
    }
  }
  function growAll(typed) {
    if (!document.getElementById('pinPanel')) return;
    growSetup();
    var any = document.querySelector('.panel[data-section="extraIn"] tbody tr');
    if (any && !rowH0) { var h = any.getBoundingClientRect().height; if (h > 20 && h < 60) rowH0 = h; }
    var rh = rowH0 || 36.5, isWide = wide();
    Object.keys(GROW_FIX).forEach(function (k) {
      var box = document.querySelector('.panel[data-section="' + k + '"] .grow-box'); if (!box) return;
      if (isWide) return;                                        // wide screen: filled like Cash Deposit (below)
      var fr0 = [].slice.call(box.querySelectorAll('tbody tr'), 0, GROW_FIX[k]), sum = 0;
      fr0.forEach(function (r) { sum += r.hidden ? rh : r.getBoundingClientRect().height; });
      var mh = Math.ceil(sum || rh * GROW_FIX[k]) + 'px'; if (box.style.maxHeight !== mh) box.style.maxHeight = mh;
      growBox(box, GROW_FIX[k], typed);
    });
    [].forEach.call(document.querySelectorAll('.dbbl .grow-box.gb-fill'), function (box) {
      if (!isWide && box.classList.contains('gb-fix')) return;   // phone: the Internal boxes keep 10 rows (above)
      var head = box.querySelector('thead'), hh = head ? head.getBoundingClientRect().height : 0;
      var base = 15;
      if (isWide) { base = Math.max(3, Math.floor((box.clientHeight - hh) / rh)); if (box.style.maxHeight) box.style.maxHeight = ''; }
      else { var mh = Math.round(rh * 15 + hh) + 'px'; if (box.style.maxHeight !== mh) box.style.maxHeight = mh; }
      growBox(box, base, typed);
      if (isWide) {                                             // the shown rows must not be cut at the bottom while there is no scrolling yet
        var rows = [].filter.call(box.querySelectorAll('tbody tr'), function (r) { return !r.hidden; }), last = rows[rows.length - 1];
        if (last && rows.length === base && base > 3 && last.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom + 1) growBox(box, base - 1, false);
      }
    });
    Object.keys(KEEP).forEach(function (k) {
      var rows = [].slice.call(document.querySelectorAll('.panel[data-section="' + k + '"] tbody tr'));
      showRows(rows, Math.max(KEEP[k], lastFilled(rows) + 1));
    });
    var dsr = [].slice.call(document.querySelectorAll('#dsrPanel tbody tr'));
    showRows(dsr, Math.max(DSR_SHOW, lastFilled(dsr) + 1));
  }
  {
    document.addEventListener('input', function () { growAll(true); }, true);
    document.addEventListener('focusin', function () { setTimeout(function () { growAll(false); }, 0); }, true);
    addEventListener('resize', function () { setTimeout(function () { growAll(false); }, 60); });
    setInterval(function () { growAll(false); }, 700);
  }
  // Enter / arrows skip rows that are not shown (e.g. from the last Internal Deposit row straight to Extra Cash In)
  addEventListener('load', function () { try {
    var fa0 = sheetGlobal('focusAt');
    if (typeof fa0 === 'function' && document.getElementById('pinPanel')) {
      window.focusAt = function (col, row, field) {
        var ae = document.activeElement, cur = ae && ae.dataset ? +ae.dataset.row : NaN, dir = isNaN(cur) || row >= cur ? 1 : -1;
        var grid = sheetGlobal('navGrid'), g = grid && grid[col];
        for (var r = row, n = 0; n < 400; r += dir, n++) {
          var cell = g && g[r]; if (!cell) return n ? false : fa0(col, row, field);
          var el = cell[field] || cell.amount || cell.note, tr = el && el.closest('tr');
          if (tr && !tr.hidden) return fa0(col, r, field);
        }
        return false;
      };
    }
    growAll(false);
  } catch (e) {} });
  // Daily Hisab print: a long "Customers Will Pay" list prints in 2 columns (title, date and "I Will Pay" on the right),
  // and the whole sheet always fits one A4 page (shrinks evenly when needed).
  var PRINT_2COL_MIN = 19;
  function splitCustomerDue() {
    var left = document.getElementById('printDueLeft'), head = document.getElementById('printHead'); if (!left || !head) return;
    head.classList.remove('cd-2col');
    var t = left.querySelector('table.print-due-tbl'); if (!t || !t.tBodies[0]) return;
    var rows = [].slice.call(t.tBodies[0].rows), right = document.getElementById('printDueRight');
    var other = right && right.querySelector('table.print-due-tbl') ? right.querySelector('table.print-due-tbl').tBodies[0].rows.length : 0;
    if (rows.length < Math.max(PRINT_2COL_MIN, other + 8)) return;
    var half = Math.ceil(rows.length / 2), t2 = t.cloneNode(false);
    if (t.tHead) t2.appendChild(t.tHead.cloneNode(true));
    var b2 = document.createElement('tbody'); rows.slice(half).forEach(function (r) { b2.appendChild(r); }); t2.appendChild(b2);
    if (t.tFoot) t2.appendChild(t.tFoot);                     // Total under the second column
    var wrap = document.createElement('div'); wrap.className = 'print-due-2col';
    t.parentNode.insertBefore(wrap, t); wrap.appendChild(t); wrap.appendChild(t2);
    head.classList.add('cd-2col');
  }
  function printCss() {
    var css = '';
    [].forEach.call(document.styleSheets, function (ss) {
      var rules; try { rules = ss.cssRules; } catch (e) { return; }
      [].forEach.call(rules, function (r) {
        if (r.media && /print/.test(r.media.mediaText) && r.cssRules)
          [].forEach.call(r.cssRules, function (ir) { if (ir.selectorText && ir.selectorText.indexOf('.print-') > -1) css += ir.cssText + '\n'; });
      });
    });
    return css;
  }
  function fitOnePage() {
    var sheet = document.getElementById('printSheet'); if (!sheet) return;
    sheet.style.zoom = ''; sheet.style.width = ''; sheet.style.height = '';
    var css = printCss(); if (!css) return;
    var host = document.createElement('div');
    host.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
    var st = document.createElement('style'); st.textContent = css;
    var clone = sheet.cloneNode(true); clone.removeAttribute('id');
    [].forEach.call(clone.querySelectorAll('[id]'), function (e) { e.removeAttribute('id'); });
    clone.style.height = 'auto'; clone.style.minHeight = '0'; clone.style.overflow = 'visible'; clone.style.display = 'block';
    host.appendChild(st); host.appendChild(clone); document.body.appendChild(host);
    try {
      var mm = 96 / 25.4, limit = 293 * mm - 2, z = 1;
      clone.style.width = '210mm';
      var h = clone.offsetHeight;
      if (h <= limit) return;
      z = limit / h;
      for (var i = 0; i < 12; i++) {                           // a wider sheet re-wraps shorter: settle the size
        clone.style.width = (210 / z) + 'mm';
        h = clone.offsetHeight;
        if (h * z <= limit) break;
        z *= 0.97;
      }
      z = Math.floor(z * 1000) / 1000;
      sheet.style.zoom = z; sheet.style.width = (210 / z) + 'mm'; sheet.style.height = (293 / z) + 'mm';
    } finally { if (host.parentNode) host.parentNode.removeChild(host); }
  }
  addEventListener('load', function () {
    if (!document.getElementById('printDueLeft')) return;
    var rpd = sheetGlobal('renderPrintDues');
    if (typeof rpd === 'function') window.renderPrintDues = function () { var r = rpd.apply(this, arguments); try { splitCustomerDue(); } catch (e) {} return r; };
    var fps = sheetGlobal('fitPrintSheet');
    if (typeof fps === 'function') window.fitPrintSheet = function () { var r = fps.apply(this, arguments); try { fitOnePage(); } catch (e) {} return r; };
  });
  setInterval(ccRefresh, 700);
  addEventListener('resize', function () { setTimeout(alignAddBox, 50); });

  // Customers Will Pay / I Will Pay: 15 rows shown; every filled row (and the box being typed in) stays
  // visible, and the + button under each list adds 5 more rows.
  var DUE_BASE = 15, dueExtra = { customerDue: 0, myDue: 0 };
  function dueRows() {
    ['customerDue', 'myDue'].forEach(function (key) {
      var panel = document.querySelector('.panel[data-section="' + key + '"]'); if (!panel) return;
      var trs = [].slice.call(panel.querySelectorAll('table.ledger tbody tr')); if (!trs.length) return;
      var last = 0, ae = document.activeElement;
      trs.forEach(function (tr, i) {
        var filled = [].some.call(tr.querySelectorAll('input,textarea'), function (x) { return String(x.value).trim() !== ''; });
        if (filled || (ae && tr.contains(ae))) last = i + 1;
      });
      var show = Math.min(trs.length, Math.max(DUE_BASE + dueExtra[key], last + 1));
      trs.forEach(function (tr, i) { var h = i >= show; if (tr.hidden !== h) tr.hidden = h; });
      var btn = panel.querySelector('.due-plus');
      if (!btn) {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'due-plus';
        btn.setAttribute('aria-label', 'Add more rows');
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Add rows</span>';
        btn.addEventListener('click', function () {
          dueExtra[key] += 5; dueRows();
          var first = [].filter.call(panel.querySelectorAll('table.ledger tbody tr'), function (tr) { return !tr.hidden; })
            .find(function (tr) { return ![].some.call(tr.querySelectorAll('input,textarea'), function (x) { return String(x.value).trim() !== ''; }); });
          var inp = first && first.querySelector('.note-input'); if (inp) inp.focus();
        });
        panel.appendChild(btn);
      }
      btn.hidden = show >= trs.length;
    });
  }
  document.addEventListener('focusin', function () { setTimeout(dueRows, 0); }, true);

  // Customers Will Pay / I Will Pay: a row that was emptied is closed up when you leave it, so the rows below
  // move up. This runs just before the sheet saves its undo step, so one Ctrl+Z brings the row back in place.
  var dueSnap = { customerDue: [], myDue: [] }, lastCompact = null, lastRestore = null;
  function duePanel(key) { return document.querySelector('.due-grid .panel[data-section="' + key + '"]'); }
  function dueVals(tr) { var n = tr.querySelector('.note-input'), a = tr.querySelector('.amount-input'); return { n: n ? n.value : '', a: a ? a.value : '' }; }
  function dueSnapTake(key, reset) {
    var panel = duePanel(key); if (!panel) return;
    if (reset) dueSnap[key] = [];
    var ae = document.activeElement;
    [].forEach.call(panel.querySelectorAll('table.ledger tbody tr'), function (tr, i) {
      if (!reset && ae && tr.contains(ae)) return;            // the row being edited keeps its values from before
      var v = dueVals(tr); if (String(v.n).trim() || String(v.a).trim()) dueSnap[key][i] = v; else if (reset) dueSnap[key][i] = null;
    });
  }
  function dueSet(panel, list) {
    [].forEach.call(panel.querySelectorAll('table.ledger tbody tr'), function (tr, i) {
      var d = list[i] || { n: '', a: '' }, n = tr.querySelector('.note-input'), a = tr.querySelector('.amount-input');
      if (n && !n.readOnly && n.value !== d.n) n.value = d.n;
      if (a && !a.readOnly && a.value !== d.a) a.value = d.a;
    });
    try { var gd = sheetGlobal('growDueRows'); if (typeof gd === 'function') gd(); } catch (e) {}
    try { var rc = sheetGlobal('recalc'); if (typeof rc === 'function') rc(); } catch (e) {}
    try { var sa = sheetGlobal('scheduleAutoSave'); if (typeof sa === 'function') sa(); } catch (e) {}
    setTimeout(dueRows, 0);
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var panel = t.closest('.due-grid .panel[data-section]');
    if (lastCompact || lastRestore) { lastCompact = null; lastRestore = null; }   // something new was typed: normal undo again
    if (panel) { var key = panel.getAttribute('data-section'); if (dueSnap[key]) setTimeout(function () { dueSnapTake(key); }, 0); }
  }, true);
  // Ctrl+Z right after rows moved up brings the deleted row(s) back in place; Ctrl+Y removes them again
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    var k = (e.key || '').toLowerCase(), isUndo = k === 'z' && !e.shiftKey, isRedo = k === 'y' || (k === 'z' && e.shiftKey);
    if (isUndo && lastCompact) {
      e.preventDefault(); e.stopImmediatePropagation();
      var c = lastCompact, panel = duePanel(c.key); lastCompact = null; if (!panel) return;
      var rows = [].map.call(panel.querySelectorAll('table.ledger tbody tr'), dueVals);
      var filled = rows.filter(function (v, i) { return i < rows.length; });
      c.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) { filled.splice(it.i, 0, { n: it.n, a: it.a }); });
      dueSet(panel, filled.slice(0, rows.length));
      dueSnapTake(c.key, true); lastRestore = c;
      if (typeof window.histCommit === 'function') setTimeout(window.histCommit, 0);
    } else if (isRedo && lastRestore) {
      e.preventDefault(); e.stopImmediatePropagation();
      var r = lastRestore, p2 = duePanel(r.key); lastRestore = null; if (!p2) return;
      var rows2 = [].map.call(p2.querySelectorAll('table.ledger tbody tr'), dueVals);
      var drop = {}; r.items.forEach(function (it) { drop[it.i] = 1; });
      var left = rows2.filter(function (v, i) { return !drop[i]; });
      dueSet(p2, left); dueSnapTake(r.key, true); lastCompact = r;
      if (typeof window.histCommit === 'function') setTimeout(window.histCommit, 0);
    }
  }, true);
  setInterval(function () { dueSnapTake('customerDue'); dueSnapTake('myDue'); }, 1500);
  function dueCompact(panel, keepRow) {
    var trs = [].slice.call(panel.querySelectorAll('table.ledger tbody tr'));
    var data = trs.map(function (tr) {
      var n = tr.querySelector('.note-input'), a = tr.querySelector('.amount-input');
      return { tr: tr, n: n ? n.value : '', a: a ? a.value : '' };
    });
    function empty(d) { return !String(d.n).trim() && !String(d.a).trim(); }
    var last = -1; data.forEach(function (d, i) { if (!empty(d)) last = i; });
    if (!data.slice(0, last).some(function (d) { return empty(d) && d.tr !== keepRow; })) return null;
    var key = panel.getAttribute('data-section'), items = [];
    data.forEach(function (d, i) { if (empty(d) && d.tr !== keepRow && i < last) { var sv = dueSnap[key] && dueSnap[key][i]; if (sv) items.push({ i: i, n: sv.n, a: sv.a }); } });
    var kept = data.filter(function (d) { return !empty(d) || d.tr === keepRow; });
    var newKeep = -1; kept.forEach(function (d, i) { if (d.tr === keepRow) newKeep = i; });
    trs.forEach(function (tr, i) {
      var d = kept[i] || { n: '', a: '' }, n = tr.querySelector('.note-input'), a = tr.querySelector('.amount-input');
      if (n && !n.readOnly && n.value !== d.n) n.value = d.n;
      if (a && !a.readOnly && a.value !== d.a) a.value = d.a;
    });
    try { var gd = sheetGlobal('growDueRows'); if (typeof gd === 'function') gd(); } catch (e) {}
    try { var rc = sheetGlobal('recalc'); if (typeof rc === 'function') rc(); } catch (e) {}
    try { var sa = sheetGlobal('scheduleAutoSave'); if (typeof sa === 'function') sa(); } catch (e) {}
    setTimeout(dueRows, 0);
    lastCompact = items.length ? { key: key, items: items } : null; lastRestore = null;
    dueSnapTake(key, true);
    return newKeep >= 0 ? trs[newKeep] : null;
  }
  document.addEventListener('focusout', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var panel = t.closest('.due-grid .panel[data-section="customerDue"], .due-grid .panel[data-section="myDue"]'); if (!panel) return;
    var lb = document.getElementById('lockBadge'); if (lb && lb.classList.contains('show')) return;
    var row = t.closest('tr'), to = e.relatedTarget, toRow = to && to.closest ? to.closest('tr') : null;
    if (toRow && toRow === row) return;                             // moving inside the same row
    var keepRow = toRow && panel.contains(toRow) ? toRow : null;
    var field = to && to.classList ? (to.classList.contains('note-input') ? '.note-input' : to.classList.contains('amount-input') ? '.amount-input' : null) : null;
    var moved = dueCompact(panel, keepRow);
    if (moved && keepRow && moved !== keepRow && field) {           // the row you went to moved up: the cursor follows it
      setTimeout(function () { var el = moved.querySelector(field); if (el) { el.focus(); try { el.select(); } catch (x) {} } }, 0);
    }
  }, true);
  setInterval(dueRows, 1500);
  addEventListener('resize', soon);
  addEventListener('load', function () {
    wrapState();
    wrapSmState();
    dueRows();
    ccRefresh();
    ['loadForDate', 'applyState', 'recalc'].forEach(wrap);
    soon();
    setInterval(soon, 2000);   // cheap safety net for values set without an event
  });
})();
