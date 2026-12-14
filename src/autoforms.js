/* ============================================================
   BANK PORTAL — forms made automatically from an Account Receipt.
   Printing an Account Receipt keeps its details (name, A/C, customer ID, mobile) in a "ready" list.
   The list shows at the top of Cheque Book Request, ATM Card Acknowledgement and Beneficial Owner KYC
   (and of Saved Files). One click fills that form; edit if needed, then print.
   The BO KYC Bangla fields are filled in Unicode from the English name / address (can be edited).
   Kept in the bank's cloud store (key "autoforms:all") and in this browser.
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

  /* ---------- the ready list (cloud + this browser) ---------- */
  var KEY = 'autoforms:all', LKEY = 'dbbl-autoforms-v1', MAX = 80;
  var FORM_KEYS = ['cheque', 'atm', 'kyc'];
  var FORM_NAMES = { cheque: 'Cheque Request', atm: 'ATM Form', kyc: 'BO KYC' };
  var A = { recs: [], loaded: false, cur: null, pick: null };
  function api() { try { return window.__hisabCloud && window.__hisabCloud.storeFor('dbbl'); } catch (e) { return null; } }
  function readLocal() { try { var a = JSON.parse(localStorage.getItem(LKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function writeLocal() { try { localStorage.setItem(LKEY, JSON.stringify(A.recs)); } catch (e) {} }
  function mergeRecs(a, b) {
    var m = {};
    a.concat(b).forEach(function (r) {
      if (!r || !r.id) return;
      var o = m[r.id];
      if (!o || (r.up || 0) > (o.up || 0)) m[r.id] = r;
    });
    return Object.keys(m).map(function (k) { return m[k]; }).sort(function (x, y) { return (y.at || 0) - (x.at || 0); }).slice(0, MAX);
  }
  async function load() {
    A.recs = mergeRecs(A.recs, readLocal());
    var s = api();
    if (s) { try { var r = await s.get(KEY); if (r && r.value) { var c = JSON.parse(r.value); if (c && Array.isArray(c.records)) A.recs = mergeRecs(A.recs, c.records); } } catch (e) {} }
    A.loaded = true; writeLocal(); paintAll();
  }
  async function save() {
    writeLocal();
    var s = api(); if (!s) return;
    try {
      var r = await s.get(KEY), c = null; if (r && r.value) c = JSON.parse(r.value);
      if (c && Array.isArray(c.records)) A.recs = mergeRecs(A.recs, c.records);
      await s.set(KEY, JSON.stringify({ at: Date.now(), records: A.recs }));
      writeLocal();
    } catch (e) {}
  }
  function live() { return A.recs.filter(function (r) { return !r.gone; }); }
  function pending(form) { return live().filter(function (r) { return !(r.done && r.done[form]); }).length; }
  function addFromReceipt(d) {
    var acc = String(d.acc || '').trim(), name = String(d.name || '').trim();
    if (!acc && !name) return;
    var old = live().filter(function (r) { return acc ? r.acc === acc : r.name === name; })[0], now = Date.now();
    if (old) { old.name = name; old.acc = acc; old.cid = d.cid || ''; old.mobile = d.mobile || ''; old.at = now; old.up = now; }
    else A.recs.unshift({ id: 'af' + now.toString(36) + Math.random().toString(36).slice(2, 5), at: now, up: now, name: name, acc: acc, cid: d.cid || '', mobile: d.mobile || '', done: {} });
    A.recs = mergeRecs(A.recs, []); save(); paintAll();
  }
  function rec(id) { return A.recs.filter(function (r) { return r.id === id; })[0]; }

  /* ---------- filling a form ---------- */
  function setF(k, v) {
    var e = g('fe_' + k); if (!e || v == null) return;
    if (e.tagName === 'SELECT' && v && ![].some.call(e.options, function (o) { return o.value === v; })) { var o = document.createElement('option'); o.value = v; o.textContent = v; e.appendChild(o); }
    e.value = v; e.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function fill(form, r) {
    var up = String(r.name || '').toUpperCase();
    if (form === 'cheque') { setF('name', up); setF('acc', r.acc); setF('mobile', r.mobile); }
    else if (form === 'atm') { setF('name', up); setF('acc', r.acc); }
    else if (form === 'kyc') {
      setF('acc', r.acc); setF('titleEn', up); setF('boEn', up); setF('pphone', r.mobile);
      var bn = toBangla(r.name); setF('titleBn', bn); setF('boBn', bn);
      ['titleBn', 'boBn'].forEach(function (k) { var e = g('fe_' + k); if (e) e.dataset.auto = bn; });
    }
    A.pick = r.id; paintEditor();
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

  /* ---------- panels ---------- */
  function when(t) { var d = new Date(t); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
  var CSS = '#bankApp .af-box{background:#fff;border:1px solid #d6e6dc;border-left:4px solid #1f9d55;border-radius:14px;padding:12px 14px;margin:0 0 14px}' +
    '#bankApp .af-top{display:flex;align-items:center;gap:10px;margin-bottom:8px}#bankApp .af-top b{font-size:14px;color:#0f172a}#bankApp .af-count{background:#e3f4e9;color:#166534;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700}' +
    '#bankApp .af-top .af-sp{flex:1}#bankApp .af-hint{font-size:12px;color:#64748b}' +
    '#bankApp .af-list{display:flex;flex-direction:column;gap:6px;max-height:228px;overflow:auto}' +
    '#bankApp .af-row{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid #e5e9f0;border-radius:10px;background:#fbfcfd}' +
    '#bankApp .af-row.on{border-color:#1f9d55;background:#effaf3}#bankApp .af-row.done{opacity:.62}' +
    '#bankApp .af-who{flex:1;min-width:0}#bankApp .af-who b{display:block;font-size:13.5px;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bankApp .af-who span{font-size:12px;color:#64748b}' +
    '#bankApp .af-tag{font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:#fff3d6;color:#92400e;white-space:nowrap}#bankApp .af-tag.ok{background:#e3f4e9;color:#166534}' +
    '#bankApp .af-btn{height:32px;padding:0 12px;border-radius:9px;border:1px solid #1f9d55;background:#1f9d55;color:#fff;font-weight:700;font-size:12.5px;cursor:pointer;white-space:nowrap}' +
    '#bankApp .af-btn.ghost{background:#fff;color:#166534}#bankApp .af-btn.ok{background:#fff;color:#166534;border-color:#9fd5b3}' +
    '#bankApp .af-x{width:30px;height:30px;border-radius:8px;border:1px solid #e2e8f0;background:#fff;color:#64748b;cursor:pointer;display:grid;place-items:center;flex:none}#bankApp .af-x:hover{color:#b91c1c;border-color:#f1b5b5}' +
    '#bankApp .af-x svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round}' +
    '#bankApp #afList{max-width:1054px;margin:16px auto 14px}#bankApp .bks-sub .af-n{display:inline-block;vertical-align:1px;margin-left:7px;background:#fff;color:#166534;border-radius:999px;font-size:11px;font-weight:800;padding:0 7px;line-height:18px}' +
    '@media (max-width:640px){#bankApp .af-row{flex-wrap:wrap}#bankApp .af-who{flex-basis:100%}}';
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function css() { if (!g('afCss')) { var s = document.createElement('style'); s.id = 'afCss'; s.textContent = CSS; document.head.appendChild(s); } }
  function rowWho(r) { return '<div class="af-who"><b>' + esc(r.name || '(no name)') + '</b><span>A/C ' + esc(r.acc || '-') + (r.mobile ? ' · ' + esc(r.mobile) : '') + ' · ' + when(r.at) + '</span></div>'; }
  function paintEditor() {
    var v = g('bkViewFormEd'); if (!v || FORM_KEYS.indexOf(A.cur) < 0) { var o = g('afEd'); if (o) o.remove(); return; }
    css();
    var box = g('afEd'); if (!box) { box = document.createElement('div'); box.id = 'afEd'; box.className = 'af-box'; v.insertBefore(box, v.firstChild); }
    var list = live(), n = pending(A.cur);
    if (!list.length) { box.innerHTML = '<div class="af-top"><b>Ready from Account Receipt</b><span class="af-sp"></span><span class="af-hint">Print an Account Receipt and its details appear here.</span></div>'; return; }
    box.innerHTML = '<div class="af-top"><b>Ready from Account Receipt</b>' + (n ? '<span class="af-count">' + n + ' to print</span>' : '') + '<span class="af-sp"></span><span class="af-hint">Click Fill, check, then Print (A4)</span></div><div class="af-list">' +
      list.map(function (r) {
        var dn = r.done && r.done[A.cur];
        return '<div class="af-row' + (A.pick === r.id ? ' on' : '') + (dn ? ' done' : '') + '">' + rowWho(r) +
          '<span class="af-tag' + (dn ? ' ok' : '') + '">' + (dn ? 'Printed' : 'New') + '</span>' +
          '<button type="button" class="af-btn' + (A.pick === r.id ? ' ghost' : '') + '" data-af-fill="' + r.id + '">' + (A.pick === r.id ? 'Filled' : 'Fill form') + '</button>' +
          '<button type="button" class="af-x" title="Remove from the list" aria-label="Remove" data-af-del="' + r.id + '">' + X + '</button></div>';
      }).join('') + '</div>';
  }
  function paintList() {
    var v = g('bkViewForms'); if (!v) return;
    css();
    var box = g('afList'), list = live();
    if (!list.length) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'afList'; box.className = 'af-box'; }
    if (v.firstChild !== box) v.insertBefore(box, v.firstChild);
    box.innerHTML = '<div class="af-top"><b>Ready from Account Receipt</b><span class="af-count">' + list.length + '</span><span class="af-sp"></span><span class="af-hint">Open a form already filled in</span></div><div class="af-list">' +
      list.map(function (r) {
        return '<div class="af-row">' + rowWho(r) + FORM_KEYS.map(function (f) {
          var dn = r.done && r.done[f];
          return '<button type="button" class="af-btn' + (dn ? ' ok' : '') + '" data-af-go="' + f + '" data-af-id="' + r.id + '">' + FORM_NAMES[f] + (dn ? ' · Printed' : '') + '</button>';
        }).join('') + '<button type="button" class="af-x" title="Remove from the list" aria-label="Remove" data-af-del="' + r.id + '">' + X + '</button></div>';
      }).join('') + '</div>';
  }
  function paintBadges() {
    FORM_KEYS.forEach(function (f) {
      var b = g('bkSub_' + f); if (!b) return;
      var n = pending(f), s = b.querySelector('.af-n');
      if (!n) { if (s) s.remove(); return; }
      if (!s) { s = document.createElement('span'); s.className = 'af-n'; b.appendChild(s); }
      s.textContent = n; s.title = n + ' ready from Account Receipt';
    });
  }
  function paintAll() { css(); paintEditor(); paintList(); paintBadges(); }
  // the Saved Files page redraws itself after loading: put the list back on top when that happens
  (function watch(n) {
    var v = g('bkViewForms'); if (!v) { if (n < 80) setTimeout(function () { watch(n + 1); }, 250); return; }
    new MutationObserver(function () { if (live().length && !g('afList')) paintList(); }).observe(v, { childList: true });
  })(0);

  /* ---------- hooks into the existing forms ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-af-fill],[data-af-del],[data-af-go]'); if (!t) return;
    e.preventDefault();
    if (t.dataset.afDel) { var r = rec(t.dataset.afDel); if (r) { r.gone = 1; r.up = Date.now(); if (A.pick === r.id) A.pick = null; save(); paintAll(); } return; }
    if (t.dataset.afFill) { var r2 = rec(t.dataset.afFill); if (r2) fill(A.cur, r2); return; }
    if (t.dataset.afGo) { var r3 = rec(t.dataset.afId); if (!r3 || !window.bankGo) return; window.bankGo(t.dataset.afGo); fill(t.dataset.afGo, r3); }
  });
  function hook() {
    if (!window.bankFormOpen || window.bankFormOpen.__af) return !!(window.bankFormOpen && window.bankFormOpen.__af);
    var open0 = window.bankFormOpen;
    window.bankFormOpen = function (key) {
      var r = open0.apply(this, arguments);
      A.cur = key; A.pick = null;
      if (key === 'kyc') wireKyc();
      paintAll(); if (!A.loaded) load();
      return r;
    };
    window.bankFormOpen.__af = 1;
    var print0 = window.bankFormPrint;
    window.bankFormPrint = function () {
      try {
        if (A.cur === 'receipt') {
          var d = {}; ['name', 'acc', 'cid', 'mobile'].forEach(function (k) { var el = g('fe_' + k); d[k] = el ? String(el.value).trim() : ''; });
          addFromReceipt(d);
        } else if (FORM_KEYS.indexOf(A.cur) >= 0 && A.pick) {
          var r = rec(A.pick); if (r) { r.done = r.done || {}; r.done[A.cur] = Date.now(); r.up = Date.now(); save(); paintAll(); }
        }
      } catch (e) {}
      return print0.apply(this, arguments);
    };
    var show0 = window.bankFormsShow;
    if (show0) window.bankFormsShow = function () { var r = show0.apply(this, arguments); A.cur = null; paintList(); if (!A.loaded) load(); return r; };
    return true;
  }
  (function tryHook(n) { if (!hook() && n < 80) setTimeout(function () { tryHook(n + 1); }, 250); })(0);
  // load once the bank cloud is ready, and keep badges/lists fresh from other devices
  (function first(n) { if (api() || n > 40) load(); else setTimeout(function () { first(n + 1); }, 500); })(0);
  setInterval(function () { if (document.visibilityState === 'visible' && g('bankApp') && g('bankApp').offsetParent !== null) load(); }, 60000);
})();
