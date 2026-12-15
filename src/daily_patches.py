"""Changes made to the shop Daily Hisab sheet (the `daily` page inside the hisab script).

The sheet's HTML lives in the hisab script as a JavaScript string (SRC.daily). build.py calls
patch_hisab_js(), which decodes that string, applies the edits below and puts it back.
Each edit must match exactly once, so a change in the shop app is reported instead of silently skipped.
"""
import json

EDITS = [
    # Add works like Shopon and Modina: 50 rows, at least 22 rows in the box, one spare empty row
    # appears after the last entry once entries go past row 22.
    ("{key:'add',        label:'Add',            flow:'out',     placement:'ledger', col:2, note:true,  count:44, notePH:'Note', amtPH:'0', scrollRows:20},",
     "{key:'add',        label:'Add',            flow:'out',     placement:'ledger', col:2, note:true,  count:50, notePH:'Note', amtPH:'0', scrollRows:22},"),
    ("""    if(sec.key === 'add'){                       // Add (top) + Commission (below) together are as tall as Modina
      const mp = document.querySelector('.panel[data-section="modina"]'), cp = document.querySelector('.panel[data-section="commission"]');
      const rh = trs[0].offsetHeight, hh = (panel.querySelector('.panel-head') || {}).offsetHeight || 0;
      if(mp && cp && mp.offsetHeight > 0 && rh > 0){
        const gap = parseFloat(getComputedStyle(panel.parentElement).rowGap) || 0;
        sec.scrollRows = Math.max(5, Math.floor((mp.offsetHeight - cp.offsetHeight - gap - hh - 2) / rh));
      }
    }
""", ""),
    ("    const minRows = sec.key === 'add' ? 20 : sec.scrollRows;   // Add always holds 20 rows inside its scroll block\n",
     "    const minRows = sec.scrollRows;\n"),
    # ...but the Add box is only as tall as the room left above Commission, so Commission's bottom lines up
    # exactly with the bottom of Modina (and the other columns), and Add shows as many rows as fit there:
    # no scrolling until those are filled. Applies when Add and Modina share a row.
    ("""    wrap.style.maxHeight = (scrolling && rowH) ? (rowH * sec.scrollRows) + 'px' : '';
  });""",
     """    wrap.style.maxHeight = (scrolling && rowH) ? (rowH * sec.scrollRows) + 'px' : '';
    if(sec.key === 'add'){
      const mp = document.querySelector('.panel[data-section="modina"]'), cp = document.querySelector('.panel[data-section="commission"]');
      if(mp && cp && mp.offsetHeight > 0 && Math.abs(mp.getBoundingClientRect().top - panel.getBoundingClientRect().top) < 4){
        const gap = parseFloat(getComputedStyle(panel.parentElement).rowGap) || 0;
        const below = panel.getBoundingClientRect().bottom - wrap.getBoundingClientRect().bottom;
        const room = Math.floor(mp.getBoundingClientRect().bottom - gap - cp.offsetHeight - below - wrap.getBoundingClientRect().top);
        const rh = trs[0].offsetHeight;
        if(room > 60 && rh > 0){
          // like Modina: fill the box first; only past the rows that fit do more rows (and scrolling) appear
          const fitRows = Math.max(1, Math.floor(room / rh));
          const shown = Math.max(fitRows, Math.min(sec.count, last + 1));
          trs.forEach((tr,i)=> tr.classList.toggle('row-hidden', i >= shown));
          wrap.style.maxHeight = room + 'px';
          wrap.classList.toggle('scrolling', shown > fitRows);
        }
      }
    }
  });"""),
    # Printed "Customers Will Pay" / "I Will Pay" as small tables (Name | Sum | Amount + Total)
    ('  return `<div class="print-due-h">${escapePrint(label)}</div>` +\n    rows.map(r=>{\n      const short = r.expr && r.expr.length <= 16;      // short sums stay on the name line, long ones wrap below it\n      return `<div class="print-due-row"><span>${escapePrint(r.name)}</span>${short ? `<span class="print-due-expr">${escapePrint(r.expr)}</span>` : \'\'}<span>${escapePrint(r.amount)}</span></div>` +\n             (r.expr && !short ? `<div class="print-due-exprline">${escapePrint(r.expr)}</div>` : \'\');\n    }).join(\'\') +\n    `<div class="print-due-total"><span>Total</span><span>${escapePrint(printMoney(Math.round(total*100)/100) || \'৳0\')}</span></div>`;\n',
     '  // printed as a small table: Name | Sum | Amount, with a Total row (a long sum wraps only after + or -)\n  return `<div class="print-due-h">${escapePrint(label)}</div><table class="print-due-tbl"><thead><tr><th class="pdn">Name</th><th class="pde">Sum</th><th class="pda">Amount</th></tr></thead><tbody>` +\n    rows.map(r=>`<tr><td class="pdn">${escapePrint(r.name)}</td><td class="pde">${r.expr ? escapePrint(r.expr).replace(/([+-])/g,\'$1<wbr>\') : \'\'}</td><td class="pda">${escapePrint(r.amount)}</td></tr>`).join(\'\') +\n    `</tbody><tfoot><tr><td class="pdn">Total</td><td class="pde"></td><td class="pda">${escapePrint(printMoney(Math.round(total*100)/100) || \'৳0\')}</td></tr></tfoot></table>`;\n'),
    # Note boxes (Add / Daily Cost): latest suggestion first; Enter takes it and moves to the amount box
    ('    found.sort((a,b)=> a.starts-b.starts || b.h.count-a.h.count || (b.h.last>a.h.last?1:-1) || a.h.name.localeCompare(b.h.name));',
     '    found.sort((a,b)=> a.starts-b.starts || (b.h.last>a.h.last?1:b.h.last<a.h.last?-1:0) || b.h.count-a.h.count || a.h.name.localeCompare(b.h.name));   // latest used first'),
    ("    else if((e.key === 'Enter' || e.key === 'Tab') && activeIdx >= 0){\n      e.preventDefault(); e.stopPropagation(); pick(items[activeIdx].name);\n    }",
     "    else if(e.key === 'Enter' && !e.shiftKey && items.length){\n      e.preventDefault(); e.stopImmediatePropagation();\n      const t = target; pick(items[activeIdx >= 0 ? activeIdx : 0].name); toAmount(t);\n    }\n    else if(e.key === 'Tab' && activeIdx >= 0){\n      e.preventDefault(); e.stopPropagation(); pick(items[activeIdx].name);\n    }"),
    ("  window.addEventListener('scroll', hide, true);\n  window.addEventListener('resize', hide);\n\n  loadHistory();",
     '  // a note box: Enter (no suggestion open) goes straight to the amount box of the same row\n  function toAmount(t){\n    if(!t) return;\n    const a = document.querySelector(`.amount-input[data-section="${t.dataset.section}"][data-idx="${t.dataset.idx}"]`);\n    if(a && !a.readOnly){ a.focus(); if(a.select) a.select(); }\n  }\n  document.addEventListener(\'keydown\', e=>{\n    if(e.key !== \'Enter\' || e.shiftKey || e.ctrlKey || e.altKey || !isTarget(e.target)) return;\n    if(box && box.classList.contains(\'show\')) return;\n    e.preventDefault(); e.stopImmediatePropagation(); remember(e.target.value, \'z\'); toAmount(e.target);\n  }, true);\n  window.addEventListener(\'scroll\', hide, true);\n  window.addEventListener(\'resize\', hide);\n\n  loadHistory();'),
    # Print: "Total Cash = 7,47,570/-"; Customers Will Pay / I Will Pay hold up to 60 rows (15 shown, + adds more)
    ("  cashAmountEl.textContent = cashSign + '৳' + Math.abs(cashCountTotal).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});",
     "  cashAmountEl.textContent = '= ' + cashSign + Math.abs(cashCountTotal).toLocaleString('en-IN',{maximumFractionDigits:2}) + '/-';   // printed as: Total Cash = 7,47,570/-"),
    ("  {key:'customerDue', label:'Customers Will Pay', flow:'neutral', placement:'ledger', col:7, note:true,  count:15, notePH:'Name', amtPH:'0', expr:true},",
     "  {key:'customerDue', label:'Customers Will Pay', flow:'neutral', placement:'ledger', col:7, note:true,  count:60, notePH:'Name', amtPH:'0', expr:true},   // 15 shown, + adds more"),
    ("  {key:'myDue',       label:'I Will Pay',         flow:'neutral', placement:'ledger', col:8, note:true,  count:15, notePH:'Name', amtPH:'0', expr:true},",
     "  {key:'myDue',       label:'I Will Pay',         flow:'neutral', placement:'ledger', col:8, note:true,  count:60, notePH:'Name', amtPH:'0', expr:true},   // 15 shown, + adds more"),
    # Commission gets a Note column on the left, like Add and Daily Cost
    ("  {key:'commission', label:'Commission',     flow:'neutral', placement:'ledger', col:2, note:false, count:10, amtPH:'0'},   // fixed: all 10 inputs always visible",
     "  {key:'commission', label:'Commission',     flow:'neutral', placement:'ledger', col:2, note:true,  count:10, notePH:'Note', amtPH:'0'},   // fixed: all 10 rows visible; note on the left"),
]


def _find_string(js, key):
    """Return (start, end) of the JSON string literal that follows `key:` in js."""
    i = js.index(key + ':"') + len(key) + 1
    j = i + 1
    while True:
        c = js[j]
        if c == '\\':
            j += 2
            continue
        if c == '"':
            return i, j + 1
        j += 1


def patch_hisab_js(js, fail):
    i, j = _find_string(js, 'daily')
    src = json.loads(js[i:j])
    for old, new in EDITS:
        n = src.count(old)
        if n != 1:
            fail('daily patch: expected 1 match, found %d: %s' % (n, old.strip()[:70]))
        src = src.replace(old, new)
    enc = json.dumps(src).replace('</', '<\\/')
    return js[:i] + enc + js[j:]
