/* ============================================================
   BANK PORTAL — make the other forms with the same customer info.
   Account Receipt, Cheque Book Request and ATM Card Acknowledgement get buttons at the top right
   that open another form already filled with this customer's name, A/C, mobile (and customer ID).
   The BO KYC Bangla fields are filled in Unicode from the English name / address (can be edited).
   ============================================================ */
(function () {
  'use strict';
  function g(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- English → Bangla (Unicode) for names and places ---------- */
  var DICT = {
    MD: 'মোঃ', 'MD.': 'মোঃ', MOHAMMAD: 'মোহাম্মদ', MOHAMMED: 'মোহাম্মদ', MUHAMMAD: 'মুহাম্মদ', MUHAMMED: 'মুহাম্মদ', MOHAMAD: 'মোহাম্মদ', MOHAMMOD: 'মোহাম্মদ',
    MST: 'মোছাঃ', 'MST.': 'মোছাঃ', MOST: 'মোছাঃ', MOSAMMAT: 'মোছাম্মৎ', MOSAMMOT: 'মোছাম্মৎ', MOSSAMMAT: 'মোছাম্মৎ', MRS: 'মিসেস', MR: 'মিস্টার',
    SK: 'শেখ', SHEIKH: 'শেখ', SHEKH: 'শেখ', SYED: 'সৈয়দ', SAYED: 'সৈয়দ', KAZI: 'কাজী', QUAZI: 'কাজী', GAZI: 'গাজী', MIR: 'মীর', SHAH: 'শাহ',
    ABDUL: 'আব্দুল', ABDUR: 'আব্দুর', ABDULLAH: 'আব্দুল্লাহ', ABU: 'আবু', ABUL: 'আবুল', ALI: 'আলী', AHMED: 'আহমেদ', AHMAD: 'আহমদ', AKTER: 'আক্তার', AKTAR: 'আক্তার', AKHTER: 'আক্তার', AKHTAR: 'আক্তার',
    ALAM: 'আলম', ALOM: 'আলম', AMIN: 'আমিন', AMINUL: 'আমিনুল', ANWAR: 'আনোয়ার', ANOWAR: 'আনোয়ার', ARIF: 'আরিফ', ASHRAF: 'আশরাফ', AZIZ: 'আজিজ', AZIZUL: 'আজিজুল', AZAD: 'আজাদ',
    ALAMGIR: 'আলমগীর', ALOMGIR: 'আলমগীর', ANISUR: 'আনিসুর', ATIQUR: 'আতিকুর', ATIKUR: 'আতিকুর', AKHI: 'আখি', AMENA: 'আমেনা', ASMA: 'আসমা', AYESHA: 'আয়েশা', AYSHA: 'আয়েশা',
    BABU: 'বাবু', BEGUM: 'বেগম', BEGOM: 'বেগম', BIBI: 'বিবি', BELAL: 'বেলাল', BILLAL: 'বেলাল', BISWAS: 'বিশ্বাস', BEPARI: 'বেপারী', BAPARI: 'বেপারী',
    CHOWDHURY: 'চৌধুরী', CHOUDHURY: 'চৌধুরী', CHOWDHURI: 'চৌধুরী', DAS: 'দাস', DEB: 'দেব', DELWAR: 'দেলোয়ার', DILWAR: 'দেলোয়ার',
    ELIAS: 'ইলিয়াস', ILIAS: 'ইলিয়াস', FATEMA: 'ফাতেমা', FATIMA: 'ফাতিমা', FARUK: 'ফারুক', FARUQUE: 'ফারুক', FAKIR: 'ফকির', FOKIR: 'ফকির', FERDOUSI: 'ফেরদৌসী', FERDOUS: 'ফেরদৌস',
    GOLAM: 'গোলাম', HASAN: 'হাসান', HASSAN: 'হাসান', HOSSAIN: 'হোসেন', HOSSEN: 'হোসেন', HOSEN: 'হোসেন', HUSSAIN: 'হোসেন', HOSAIN: 'হোসেন', HAQUE: 'হক', HAQ: 'হক', HOQUE: 'হক', HOQ: 'হক',
    HABIB: 'হাবিব', HABIBUR: 'হাবিবুর', HAFIZ: 'হাফিজ', HELAL: 'হেলাল', HALIMA: 'হালিমা', HAWLADER: 'হাওলাদার', HOWLADER: 'হাওলাদার',
    IBRAHIM: 'ইব্রাহিম', IDRIS: 'ইদ্রিস', IQBAL: 'ইকবাল', ISLAM: 'ইসলাম', JAHAN: 'জাহান', JAHANGIR: 'জাহাঙ্গীর', JAMAL: 'জামাল', JALAL: 'জালাল', JASIM: 'জসিম', JOSIM: 'জসিম',
    JAHID: 'জাহিদ', ZAHID: 'জাহিদ', JESMIN: 'জেসমিন', JASMIN: 'জেসমিন', JANNAT: 'জান্নাত', JANNATUL: 'জান্নাতুল',
    KABIR: 'কবির', KAMAL: 'কামাল', KARIM: 'করিম', KHAN: 'খান', KHATUN: 'খাতুন', KHATUNE: 'খাতুন', KUMAR: 'কুমার', KHALED: 'খালেদ', KHALID: 'খালিদ', KHOKON: 'খোকন', KHALADUL: 'খালাদুল',
    LITON: 'লিটন', LUTFOR: 'লুৎফর', LUTFUR: 'লুৎফর', LAILA: 'লায়লা', LAYLA: 'লায়লা',
    MAHMUD: 'মাহমুদ', MAHMUDUL: 'মাহমুদুল', MAHBUB: 'মাহবুব', MAHBUBUR: 'মাহবুবুর', MALEK: 'মালেক', MAMUN: 'মামুন', MANNAN: 'মান্নান', MASUD: 'মাসুদ', MASUM: 'মাসুম',
    MIA: 'মিয়া', MIAH: 'মিয়া', MIYA: 'মিয়া', MIZANUR: 'মিজানুর', MIZAN: 'মিজান', MONIR: 'মনির', MONIRUL: 'মনিরুল', MOSTAFA: 'মোস্তফা', MUSTAFA: 'মোস্তফা', MOTIUR: 'মতিউর',
    MOLLA: 'মোল্লা', MOLLAH: 'মোল্লা', MONDOL: 'মন্ডল', MONDAL: 'মন্ডল', MRIDHA: 'মৃধা', MOMIN: 'মোমিন', MOFIZ: 'মফিজ', MUJIBUR: 'মুজিবুর', MOJIBUR: 'মুজিবুর',
    MORIUM: 'মরিয়ম', MARIAM: 'মরিয়ম', MARIUM: 'মরিয়ম', MITU: 'মিতু', MUNNI: 'মুন্নি',
    NAHAR: 'নাহার', NASRIN: 'নাসরিন', NUR: 'নুর', NOOR: 'নুর', NURUL: 'নুরুল', NAZRUL: 'নজরুল', NAZMA: 'নাজমা', NAZMUL: 'নাজমুল',
    OMAR: 'ওমর', OSMAN: 'ওসমান', PARVIN: 'পারভীন', PARVEEN: 'পারভীন', PERVIN: 'পারভীন', PRAMANIK: 'প্রামানিক',
    RAHMAN: 'রহমান', RAHIM: 'রহিম', RAHMAT: 'রহমত', RANA: 'রানা', RASHID: 'রশিদ', ROSHID: 'রশিদ', RAFIQ: 'রফিক', RAFIK: 'রফিক', RAFIQUL: 'রফিকুল', RAFIKUL: 'রফিকুল',
    REZA: 'রেজা', RUBEL: 'রুবেল', RAJU: 'রাজু', RIPON: 'রিপন', RINA: 'রিনা', RUMA: 'রুমা', ROKEYA: 'রোকেয়া', RABEYA: 'রাবেয়া', ROY: 'রায়', RAY: 'রায়',
    SAIFUL: 'সাইফুল', SALAM: 'সালাম', SARKAR: 'সরকার', SORKAR: 'সরকার', SHAHIN: 'শাহিন', SHAMIM: 'শামীম', SHAHIDUL: 'শহিদুল', SULTANA: 'সুলতানা', SUMON: 'সুমন',
    SABBIR: 'সাব্বির', SAJIB: 'সজিব', SHAFIQ: 'শফিক', SHAFIQUL: 'শফিকুল', SOHEL: 'সোহেল', SHAHADAT: 'শাহাদাত', SHIRIN: 'শিরিন', SHAHANA: 'শাহানা', SHAPLA: 'শাপলা',
    TALUKDER: 'তালুকদার', TALUKDAR: 'তালুকদার', TAREQ: 'তারেক', TARIQ: 'তারেক', TOFAZZAL: 'তোফাজ্জল', TASLIMA: 'তাসলিমা',
    UDDIN: 'উদ্দিন', UDDIIN: 'উদ্দিন', ULLAH: 'উল্লাহ', YASMIN: 'ইয়াসমিন', YESMIN: 'ইয়াসমিন', YUSUF: 'ইউসুফ', YOUSUF: 'ইউসুফ',
    ZAMAN: 'জামান', ZAKIR: 'জাকির', ZIA: 'জিয়া', ZIAUR: 'জিয়াউর',
    CHANDRA: 'চন্দ্র', NIRMAL: 'নির্মল', POLASH: 'পলাশ', PALASH: 'পলাশ', BIPLOB: 'বিপ্লব', BIPLAB: 'বিপ্লব', RONY: 'রনি', RONI: 'রনি', TANVIR: 'তানভীর', NAYEEM: 'নাঈম', NAIM: 'নাঈম',
    KAWSAR: 'কাওসার', KAUSAR: 'কাওসার', MAHFUZ: 'মাহফুজ', MAHFUZUR: 'মাহফুজুর', SHAKIL: 'শাকিল', SUMAIYA: 'সুমাইয়া', SAIDUR: 'সাইদুর', SHAHJAHAN: 'শাহজাহান', SHAHAJAHAN: 'শাহজাহান',
    SIRAJGONJ: 'সিরাজগঞ্জ', SIRAJGANJ: 'সিরাজগঞ্জ', SUNAMGANJ: 'সুনামগঞ্জ', SUNAMGONJ: 'সুনামগঞ্জ', CHHATAK: 'ছাতক', CHATAK: 'ছাতক', SINGCHAPAIR: 'সিংচাপইড়', GOBINDAGANJ: 'গোবিন্দগঞ্জ', GOBINDAGONJ: 'গোবিন্দগঞ্জ', DHAKA: 'ঢাকা', SYLHET: 'সিলেট',
    BAZAR: 'বাজার', ROAD: 'রোড', SADAR: 'সদর', PARA: 'পাড়া', PUR: 'পুর', GONJ: 'গঞ্জ', GANJ: 'গঞ্জ', NAGAR: 'নগর', VILLAGE: 'গ্রাম', HOUSE: 'বাড়ি'
  };
  var CONS = [['chh', 'ছ'], ['kh', 'খ'], ['gh', 'ঘ'], ['ch', 'চ'], ['jh', 'ঝ'], ['th', 'থ'], ['dh', 'ধ'], ['ph', 'ফ'], ['bh', 'ভ'], ['sh', 'শ'], ['rh', 'ড়'],
    ['k', 'ক'], ['g', 'গ'], ['c', 'ক'], ['j', 'জ'], ['t', 'ত'], ['d', 'দ'], ['n', 'ন'], ['p', 'প'], ['f', 'ফ'], ['b', 'ব'], ['v', 'ভ'], ['m', 'ম'],
    ['r', 'র'], ['l', 'ল'], ['s', 'স'], ['h', 'হ'], ['z', 'জ'], ['q', 'ক'], ['x', 'ক্স']];
  var VOW = [['aa', 'আ', 'া'], ['ee', 'ঈ', 'ী'], ['oo', 'উ', 'ু'], ['ou', 'ঔ', 'ৌ'], ['oi', 'ঐ', 'ৈ'], ['ai', 'আই', 'াই'],
    ['a', 'আ', 'া'], ['e', 'এ', 'ে'], ['i', 'ই', 'ি'], ['o', 'ও', 'ো'], ['u', 'উ', 'ু']];
  var JOIN = /^(nd|nt|st|mb|mp|nk|kt|kk|mm|nn|ll|bb|tt|dd|ss|pp|jj|pr|br|tr|dr|kr|gr|sr|fr|kl|pl|bl|gl|sl|sm|sn|sp|sk)$/;
  function phon(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    var out = '', prev = 'S', prevC = '', i = 0;
    while (i < w.length) {
      var rest = w.slice(i), hit = null, k;
      if (rest[0] === 'y' || rest[0] === 'w') {                       // y / w glide
        var nx = rest[1] || '';
        if (/[aeiou]/.test(nx)) {
          if (prev === 'S') out += rest[0] === 'y' ? 'ই' : 'ও';
          else if (prev === 'C' && rest[0] === 'w') out += 'ো';
          out += 'য়'; prev = 'Y'; i++; continue;
        }
        if (rest[0] === 'y') { out += prev === 'C' ? 'ি' : prev === 'S' ? 'ই' : 'য়'; prev = 'V'; i++; continue; }
        out += prev === 'C' ? 'ো' : 'ও'; prev = 'V'; i++; continue;
      }
      if (rest.indexOf('ng') === 0) {
        if (/[aeiou]/.test(rest[2] || '')) { out += 'ঙ্গ'; prev = 'C'; prevC = 'g'; i += 2; continue; }
        out += 'ং'; prev = 'V'; i += 2; continue;
      }
      for (k = 0; k < VOW.length; k++) if (rest.indexOf(VOW[k][0]) === 0) { hit = VOW[k]; break; }
      if (hit) {
        if (prev === 'C') out += hit[2];
        else if (prev === 'Y') out += hit[2];
        else if (prev === 'V' && /^(a|aa|e|o)$/.test(hit[0])) out += 'য়' + hit[2];
        else out += hit[1];
        prev = 'V'; i += hit[0].length; continue;
      }
      for (k = 0; k < CONS.length; k++) if (rest.indexOf(CONS[k][0]) === 0) { hit = CONS[k]; break; }
      if (hit) {
        var letter = hit[1];
        if (hit[0] === 'c' && /^[ei]/.test(rest[1] || '')) letter = 'স';
        if (prev === 'C' && JOIN.test(prevC + hit[0][0])) out += '্';
        out += letter; prev = 'C'; prevC = hit[0][hit[0].length - 1]; i += hit[0].length; continue;
      }
      i++;
    }
    return out;
  }
  function toBangla(s) {
    return String(s || '').split(/(\s+|[,.\-\/]+)/).map(function (part) {
      if (!/[A-Za-z]/.test(part)) return part.replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; });
      var up = part.toUpperCase();
      if (DICT[up]) return DICT[up];
      var suf = /^(.{2,}?)(GONJ|GANJ|PUR|NAGAR|PARA|BARI|DIA|HAT)$/.exec(up), SUF = { GONJ: 'গঞ্জ', GANJ: 'গঞ্জ', PUR: 'পুর', NAGAR: 'নগর', PARA: 'পাড়া', BARI: 'বাড়ি', DIA: 'দিয়া', HAT: 'হাট' };
      if (suf) return (DICT[suf[1]] || phon(suf[1])) + SUF[suf[2]];
      return phon(part);
    }).join('').replace(/মোঃ\s*\./g, 'মোঃ').replace(/মোছাঃ\s*\./g, 'মোছাঃ');
  }
  window.bnFromEnglish = toBangla;

  /* ---------- "make with same info" buttons ---------- */
  var SOURCES = ['receipt', 'cheque', 'atm'];
  var TARGETS = [['receipt', 'Account Receipt'], ['cheque', 'Cheque Request'], ['atm', 'ATM Form'], ['kyc', 'BO KYC']];
  var cur = null, last = null, openFresh = false;
  function val(k) { var e = g('fe_' + k); return e ? String(e.value).trim() : ''; }
  function setF(k, v) {
    var e = g('fe_' + k); if (!e || v == null || v === '') return;
    if (e.tagName === 'SELECT' && ![].some.call(e.options, function (o) { return o.value === v; })) { var o = document.createElement('option'); o.value = v; o.textContent = v; e.appendChild(o); }
    e.value = v; e.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function fill(form, r) {
    var up = String(r.name || '').toUpperCase();
    if (form === 'receipt') { setF('name', up); setF('acc', r.acc); setF('cid', r.cid); setF('mobile', r.mobile); }
    else if (form === 'cheque') { setF('name', up); setF('acc', r.acc); setF('mobile', r.mobile); }
    else if (form === 'atm') { setF('name', up); setF('acc', r.acc); }
    else if (form === 'kyc') {
      setF('acc', r.acc); setF('titleEn', up); setF('boEn', up); setF('pphone', r.mobile);
      var bn = toBangla(r.name); setF('titleBn', bn); setF('boBn', bn);
      ['titleBn', 'boBn'].forEach(function (k) { var e = g('fe_' + k); if (e) e.dataset.auto = bn; });
    }
  }

  /* KYC: Bangla boxes follow the English ones (until you change a Bangla box yourself) */
  var KYC_PAIRS = [['titleEn', 'titleBn'], ['boEn', 'boBn'], ['pvE', 'pvB'], ['ppoE', 'ppoB'], ['avE', 'avB'], ['apoE', 'apoB']];
  function wireKyc() {
    KYC_PAIRS.forEach(function (p) {
      var en = g('fe_' + p[0]), bnEl = g('fe_' + p[1]); if (!en || !bnEl || en.dataset.bnWired) return;
      en.dataset.bnWired = '1';
      en.addEventListener('input', function () {
        if (bnEl.value && bnEl.value !== (bnEl.dataset.auto || '')) return;     // typed by hand: leave it
        var v = toBangla(en.value); bnEl.dataset.auto = v;
        if (bnEl.value !== v) { bnEl.value = v; bnEl.dispatchEvent(new Event('input', { bubbles: true })); }
      });
    });
  }

  var CSS = '#bankApp .af-bar{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin:0;padding:18px 32px 0}@media (max-width:860px){#bankApp .af-bar{padding:12px 14px 0;justify-content:flex-start}}' +
    '#bankApp .af-bar .af-lbl{font-size:12.5px;color:#64748b;margin-right:2px}' +
    '#bankApp .af-btn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:10px;border:1px solid #1f9d55;background:#1f9d55;color:#fff;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap}' +
    '#bankApp .af-btn:hover{background:#178a48}#bankApp .af-btn svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    '#bankApp .af-btn[disabled]{opacity:.45;cursor:not-allowed}#bankApp .af-btn.af-new{background:#fff;color:#166534;margin-left:6px}#bankApp .af-btn.af-new:hover{background:#effaf3}';
  var NEW_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 18v-6M9 15h6"/></svg>';
  function css() { if (!g('afCss')) { var s = document.createElement('style'); s.id = 'afCss'; s.textContent = CSS; document.head.appendChild(s); } }
  function paintBar() {
    var v = g('bkViewFormEd'), old = g('afBar');
    if (!v || !cur) { if (old) old.remove(); return; }
    css();
    var bar = old || document.createElement('div'); bar.id = 'afBar'; bar.className = 'af-bar';
    bar.innerHTML = (SOURCES.indexOf(cur) >= 0 ? '<span class="af-lbl">Make with same info:</span>' + TARGETS.filter(function (t) { return t[0] !== cur; }).map(function (t) {
      return '<button type="button" class="af-btn" data-af-make="' + t[0] + '">' + ICON + t[1] + '</button>';
    }).join('') : '') + '<button type="button" class="af-btn af-new" data-af-new="1" title="Start a new, empty form">' + NEW_ICON + 'New</button>';
    if (v.firstChild !== bar) v.insertBefore(bar, v.firstChild);
    sync();
  }
  function sync() {                                            // the buttons wait until a name or A/C is typed
    var on = !!(val('name') || val('acc'));
    [].forEach.call(document.querySelectorAll('#afBar [data-af-make]'), function (b) { b.disabled = !on; b.title = on ? '' : 'Type the name or A/C first'; });
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id && e.target.id.indexOf('fe_') === 0 && g('afBar')) sync(); }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-af-make]'); if (!t || t.disabled) return;
    e.preventDefault();
    var r = { name: val('name'), acc: val('acc'), cid: val('cid'), mobile: val('mobile') };
    if (last && last.acc && last.acc === r.acc) { if (!r.cid) r.cid = last.cid; if (!r.mobile) r.mobile = last.mobile; }   // details the current form has no box for
    last = r;
    if (!window.bankGo) return;
    openFresh = true;
    try { window.bankGo(t.dataset.afMake); } finally { openFresh = false; }
    memClear(t.dataset.afMake);                                // a new customer: the other form starts empty, then gets this info
    fill(t.dataset.afMake, r);
    memSave();
    var v = g('bkViewFormEd'); if (v) v.scrollTop = 0; window.scrollTo(0, 0);
  });
  /* ---------- each form keeps what was typed (this device) until New ---------- */
  var MEM = 'dbbl-form-draft:';
  function memRead(k) { try { return JSON.parse(localStorage.getItem(MEM + k) || 'null'); } catch (e) { return null; } }
  function memClear(k) { try { localStorage.removeItem(MEM + k); } catch (e) {} }
  var memT = null, restoring = false;
  function memSave() {
    if (!cur || restoring) return;
    var d = { v: {}, hl: {} }, any = false;
    [].forEach.call(document.querySelectorAll('#bkViewFormEd [id^="fe_"]'), function (e) {
      var k = e.id.slice(3); d.v[k] = e.type === 'checkbox' ? !!e.checked : e.value;
    });
    [].forEach.call(document.querySelectorAll('#bkViewFormEd [id^="hl_"]'), function (e) { d.hl[e.id.slice(3)] = !!e.checked; });
    try { localStorage.setItem(MEM + cur, JSON.stringify(d)); } catch (e) {}
  }
  function memLater() { clearTimeout(memT); memT = setTimeout(memSave, 250); }
  document.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('#bkViewFormEd')) memLater(); }, true);
  document.addEventListener('change', function (e) { if (e.target && e.target.closest && e.target.closest('#bkViewFormEd')) memLater(); }, true);
  function memRestore(k) {
    var d = memRead(k); if (!d || !d.v) return false;
    restoring = true;
    try {
      var later = [];
      Object.keys(d.v).forEach(function (f) {
        var e = g('fe_' + f); if (!e) return;
        if (/^(p|a)t[EB]$/.test(f)) { later.push(f); return; }          // PS / Thana after their district
        if (e.type === 'checkbox') { if (e.checked !== !!d.v[f]) { e.checked = !!d.v[f]; e.dispatchEvent(new Event('change', { bubbles: true })); } return; }
        if (e.value === d.v[f]) return;
        if (e.tagName === 'SELECT' && d.v[f] && ![].some.call(e.options, function (o) { return o.value === d.v[f]; })) { var o = document.createElement('option'); o.value = d.v[f]; o.textContent = d.v[f]; e.appendChild(o); }
        e.value = d.v[f];
        e.dispatchEvent(new Event(e.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      });
      later.forEach(function (f) {
        var e = g('fe_' + f), v = d.v[f]; if (!e || !v) return;
        if (![].some.call(e.options, function (o) { return o.value === v; })) { var o = document.createElement('option'); o.value = v; o.textContent = v; e.appendChild(o); }
        e.disabled = false; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true }));
      });
      Object.keys(d.hl || {}).forEach(function (f) { var h = g('hl_' + f); if (h && h.checked !== !!d.hl[f]) { h.checked = !!d.hl[f]; h.dispatchEvent(new Event('change', { bubbles: true })); } });
      ['titleBn', 'boBn', 'pvB', 'ppoB', 'avB', 'apoB'].forEach(function (f) { var e = g('fe_' + f); if (e && e.value) e.dataset.auto = '\u0000'; });   // restored Bangla counts as typed
    } finally { restoring = false; }
    return true;
  }
  function newForm() {
    if (!cur) return;
    memClear(cur);
    if (window.bankFormReset) window.bankFormReset();
    sync();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-af-new]'); if (!t) return;
    e.preventDefault(); newForm();
  });

  function hook() {
    if (!window.bankFormOpen) return false;
    if (window.bankFormOpen.__af) return true;
    var open0 = window.bankFormOpen;
    window.bankFormOpen = function (key) {
      var r = open0.apply(this, arguments);
      cur = key;
      if (key === 'kyc') wireKyc();
      paintBar();
      if (!openFresh) memRestore(key);
      sync();
      return r;
    };
    window.bankFormOpen.__af = 1;
    var reset0 = window.bankFormReset;
    if (reset0) window.bankFormReset = function () { var r = reset0.apply(this, arguments); if (cur) memClear(cur); return r; };
    return true;
  }
  (function tryHook(n) { if (!hook() && n < 80) setTimeout(function () { tryHook(n + 1); }, 250); })(0);
})();
