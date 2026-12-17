(function () {
  'use strict';

  var S = window.SIM;
  var ST = window.SIMSTORE;
  var LOGO = window.SIMLOGO;
  var IC = window.SIMICON;
  var PIC = window.SIMICON_PRODUCT;
  var rp = S.rp, nf = S.nf, pc = S.pc, jt = S.jt, pctText = S.pctText;
  var PRODUCTS = S.PRODUCTS, productById = S.productById;

  var screenEl = document.getElementById('screen');
  var overlayEl = document.getElementById('overlay');
  var toastRoot = document.getElementById('toast-root');
  var appEl = document.getElementById('app');

  var state = {
    view: 'kalkulator',
    productId: null,
    prevView: null,
    calc: { up: 0, t: 12, harga: 0, dp: 20 },
    result: null,
    fromHistory: false,
    history: ST.loadHistory(),
    tab: 'kalkulator',
    toastTimer: null,
    sheet: null,
    dialog: null,
    splash: true,
    calculated: false,
    liveCalc: false,
    calcResult: null
  };

  var TITLES = { home: 'Beranda', kalkulator: 'Kalkulator', riwayat: 'Riwayat', tentang: 'Tentang' };

  /* ================= helpers ================= */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function colorVars(r) {
    var t = r || S.KUPEDES_COLOR;
    return '--t:' + t.c1 + ';--c2:' + t.c2 + ';--soft:' + t.soft + ';--t2:' + t.t2;
  }

  function resetColors() {
    setColors(S.KUPEDES_COLOR);
  }

  function setColors(c) {
    c = c || S.KUPEDES_COLOR;
    appEl.style.setProperty('--t', c.c1);
    appEl.style.setProperty('--t2', c.t2 || S.shade(c.c1, 0.82));
    appEl.style.setProperty('--c2', c.c2);
    appEl.style.setProperty('--soft', c.soft);
    appEl.style.setProperty('--t-rgb', S.rgbOf(c.c1));
  }

  function markActiveTab(tab) {
    var tabs = document.querySelectorAll('.tabbar .tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('on', tabs[i].getAttribute('data-tab') === tab);
    }
  }

  function historyCount() { return state.history.length; }

  function toast(msg) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    toastRoot.innerHTML = '<div class="toast">' + IC('check', 15) + '<span>' + esc(msg) + '</span></div>';
    state.toastTimer = setTimeout(function () { toastRoot.innerHTML = ''; }, 2200);
  }

  function syncTheme() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', S.KUPEDES_COLOR.c1);
  }

  /* ================= shared chrome ================= */

  function tabbar(active) {
    var items = [
      ['kalkulator', 'home', 'Beranda'],
      ['riwayat', 'history', 'Riwayat'],
      ['tentang', 'info', 'Tentang']
    ];
    return '<nav class="tabbar" role="tablist">' + items.map(function (it) {
      return '<button class="tab' + (it[0] === active ? ' on' : '') + '" data-tab="' + it[0] + '" role="tab" aria-label="' + it[2] + '">' +
        '<span class="e">' + IC(it[1], 21) + '</span>' + it[2] + '</button>';
    }).join('') + '</nav>';
  }

  function hero(opts) {
    var o = opts || {};
    var cls = 'hero' + (o.tall ? ' tall' : '');
    var blobs = '<span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span>';
    if (o.back) {
      return '<header class="' + cls + '">' + blobs +
        '<div class="nav">' +
        '<button class="b" data-act="back" aria-label="Kembali">' + IC('back', 20) + '</button>' +
        '<h3>' + esc(o.title) + '</h3>' +
        '<button class="b" data-act="' + (o.rightAct || 'noop') + '" aria-label="' + esc(o.rightLabel || 'Menu') + '">' + (o.rightIcon || IC('info', 20)) + '</button>' +
        '</div>' +
        (o.sub ? '<p class="sub">' + o.sub + '</p>' : '') +
        '</header>';
    }
    return '<header class="' + cls + '">' + blobs +
      '<div class="nav">' +
      '<div class="greet">' + esc(o.greet || '') + '<b>' + esc(o.title || '') + '</b></div>' +
      (o.rightIcon ? '<button class="b" data-act="' + (o.rightAct || 'noop') + '" aria-label="' + (o.rightLabel || '') + '">' + o.rightIcon + '</button>' : '') +
      '</div>' +
      (o.sub ? '<p class="sub">' + o.sub + '</p>' : '') +
      '</header>';
  }

  /* ================= views ================= */

  function viewHome() {
    return viewKalkulator();
  }

  function viewKalkulator() {
    var items = PRODUCTS.map(function (p) {
      return '<button class="lst reveal" data-act="open-product" data-id="' + p.id + '" style="--a:' + p.c1 + ';--b:' + p.c2 + '">' +
        '<div class="e ico-solid">' + PIC(p.id, 22) + '</div>' +
        '<div class="ix"><b>' + esc(p.n) + '</b><small>' + rp(p.min) + ' – ' + rp(p.max) + '</small></div>' +
        '<span class="arrow">' + IC('chevron', 16) + '</span></button>';
    }).join('');
    var header = '<div class="home-sec"><h4>Pilih Produk</h4><span>' + PRODUCTS.length + ' produk</span></div>';
    return hero({ greet: 'Selamat datang', title: 'Simulasi Pinjaman', rightIcon: IC('moon', 20), rightAct: 'toggle-theme', rightLabel: 'Ganti tema', sub: 'Hitung angsuran cepat, akurat, dan sesuai tabel tarif resmi.' }) +
      '<div class="scroll home-scroll">' + header + items + '</div>' + tabbar('kalkulator');
  }

  function viewIntro() {
    var p = productById(state.productId);
    return hero({ back: true, title: p.n, rightAct: 'open-about', rightIcon: IC('info', 20), rightLabel: 'Tentang' }) +
      '<div class="scroll no-tab intro" style="padding-top:0">' +
      '<div class="glass">' +
      '<div class="art">' + PIC(p.id, 64) + '</div>' +
      '<span class="pill">' + esc(p.tag) + '</span>' +
      '<h1>' + esc(p.n) + '</h1>' +
      '<p>' + esc(p.long) + '</p>' +
      '<div class="stats">' +
      '<div><b>' + (p.syar ? 'Syariah' : 'Konvensional') + '</b><small>SKEMA</small></div>' +
      '<div><b>' + p.ten[0] + '–' + p.ten[p.ten.length - 1] + '</b><small>BULAN</small></div>' +
      '<div><b>' + pctText(p.r) + '%</b><small>' + (p.syar ? 'MARGIN/BLN' : 'BUNGA/BLN') + '</small></div>' +
      '</div>' +
      (p.facts && p.facts.length ? '<div class="facts">' + p.facts.map(function (f) { return '<span class="pill">' + IC('check', 12) + esc(f) + '</span>'; }).join('') + '</div>' : '') +
      '<button class="cta" style="margin-top:18px" data-act="start-calc"><span>Mulai Simulasi</span>' + IC('arrowRight', 18) + '</button>' +
      '</div></div>';
  }

  function currentCalc() {
    var p = productById(state.productId);
    return S.calc(p, state.calc.up, state.calc.t, state.calc.harga, state.calc.dp);
  }

  function viewCalc() {
    var p = productById(state.productId);
    var c = state.calc;
    var up = c.up;
    var kup = p.id === 'kupedes';
    var errUp = S.kupedesError(up, c.t);
    var errTenor = (c.t == null) ? 'Jangka waktu wajib dipilih.' : '';
    var invalid = !!errUp;
    var rr = S.rateFor(p, up, c.t);
    var g = p.id === 'kupedes' ? S.kupedesGroup(up) : null;
    var step = p.step || 1000000;

    var extra = '';
    if (p.id === 'amanah') {
      extra += '<div class="lbl" style="margin-top:0">Harga kendaraan <em>' + (c.harga ? rp(c.harga) : 'belum diisi') + '</em></div>' +
        '<div class="amt plain"><span>Rp</span><input id="in-harga" inputmode="numeric" autocomplete="off" aria-label="Harga kendaraan" value="' + (c.harga ? nf(c.harga) : '') + '" placeholder="0"></div>';
    }

    var tenorChips = p.ten.map(function (t) {
      return '<button class="chip' + (t === c.t ? ' on' : '') + '" data-act="set-tenor" data-t="' + t + '">' + t + '<small>bulan</small></button>';
    }).join('');

    var upInput = p.id === 'amanah'
      ? '<div class="amt plain" style="background:#F1F2F8;border-color:transparent"><span style="color:var(--mute)">Rp</span><input id="in-up" inputmode="numeric" autocomplete="off" aria-label="Pokok pembiayaan" value="' + (up ? nf(up) : '') + '" placeholder="0" disabled style="color:var(--mute)"></div>'
      : '<div class="amt' + (invalid ? ' err' : '') + '"><span>Rp</span><input id="in-up" inputmode="numeric" autocomplete="off" aria-label="Pokok pinjaman" value="' + (up ? nf(up) : '') + '" placeholder="0"></div>';

    var quick = '';
    var sliderBlock = '';

    var hint;
    if (p.id === 'amanah') hint = '<div class="hint">Pokok = harga kendaraan − uang muka.</div>';
    else if (up == null) hint = '<div class="hint">Ketik nominal pokok pinjaman sesuai plafon ' + jt(p.min) + ' – ' + jt(p.max) + '.</div>';
    else if (errUp) hint = '<div class="hint err">' + esc(errUp) + '</div>';
    else if (kup) hint = '<div class="hint">' + esc(rr.group) + (g ? ' · Admin ' + rp(g.admin) + ' · Provisi ' + (g.provisiBp === 0 ? 'Tidak ada' : pctText(g.provisiBp / 100) + '% dari UP') : '') + '</div>';
    else hint = '<div class="hint">Plafon ' + rp(p.min) + ' – ' + rp(p.max) + '.</div>';

    var rateNote = kup
      ? (rr.fromTable ? (rr.group + ' · tarif resmi') : (rr.group || 'Pilih nominal'))
      : (up == null || c.t == null ? 'Isi nominal & jangka waktu' : (p.syar ? 'Skema syariah' : 'Metode flat'));
    var rateLabel = c.t == null ? 'Pilih jangka waktu' : (rr.rate ? pc(rr.rate) + ' / bulan' : '');
    if (!kup && up == null) rateLabel = '';

    var est;
    if (errUp || errTenor || c.t == null || invalid) est = rp(0, 2);
    else {
      var rrNow = isFinite(rr.rate) ? rr.rate : 0;
      var admNow = rr.admin != null ? rr.admin : (p.adm || 0);
      var pvNow = rr.provisiBp != null ? rr.provisiBp / 100 : (p.pv || 0);
      est = rp((up * (1 + rrNow / 100 * c.t) + admNow + up * pvNow / 100) / c.t, 2);
    }
    var canCalc = !(errUp || errTenor);

    return hero({ back: true, title: 'Simulasi ' + p.n, rightAct: 'open-about', rightIcon: IC('info', 20), rightLabel: 'Tentang' }) +
      '<div class="scroll no-tab" style="padding-top:0">' +
      '<div class="glass">' +
      '<div class="lbl" style="margin-top:0">Produk <em><span data-act="open-product" data-id="' + p.id + '">' + esc(p.n) + ' ' + IC('chevron', 13) + '</span></em></div>' +
      extra +
      '<div class="lbl">' + (p.id === 'amanah' ? 'Pokok pembiayaan' : 'Pokok pinjaman') + ' <em>' + (kup ? 'Rp20,1 jt – Rp500 jt' : rp(p.min) + ' – ' + rp(p.max)) + '</em></div>' +
      upInput + quick + sliderBlock + hint +
      '<div class="lbl">Jangka waktu <em>' + (c.t == null ? 'belum dipilih' : c.t + ' bulan') + '</em></div>' +
      '<div class="chips">' + tenorChips + '</div>' +
      (errTenor ? '<div class="hint err" id="err-tenor">' + esc(errTenor) + '</div>' : '<div class="hint err" id="err-tenor" style="display:none"></div>') +
      '<div class="lbl">' + (p.syar ? 'Margin (mu’nah)' : 'Bunga') + ' per bulan <em>' + IC('sun', 13) + ' otomatis</em></div>' +
      '<div class="auto"><div class="ic">' + IC('lock', 18) + '</div><div><b>' + (rateLabel || '—') + '</b><small class="mut">' + esc(rateNote) + '</small></div></div>' +
      '<div class="est"><small>Estimasi angsuran</small><b id="live-ang">' + est + '</b><span>/bulan</span></div>' +
      '<div class="row2"><button class="cta g2" data-act="clear">' + IC('reset', 17) + '<span>Reset</span></button><button class="cta" data-act="hitung"' + (canCalc ? '' : ' disabled') + '>' + IC('calculator', 18) + '<span>Hitung</span></button></div>' +
      '</div>' +
      '<div class="card" style="margin-top:12px" id="live-result">' +
      '<div style="text-align:center;padding:18px 8px" class="mut"><b style="display:block;font-family:var(--font-display);font-size:14px;color:var(--ink);margin-bottom:4px">Hasil belum tersedia</b>Isi pokok pinjaman, pilih tenor, lalu tekan Hitung.</div>' +
      '</div>' +
      '</div>';
  }

  function viewHasil() {
    var r = state.result;
    if (!r) return viewKalkulator();
    var fromH = state.fromHistory;
    var label = r.syar ? 'Margin per bulan' : 'Sewa modal per bulan';
    var totLabel = r.syar ? 'Total margin' : 'Total sewa modal';
    var pvTxt = r.pvv ? ' (' + pctText(r.pv) + '%)' : '';
    var rows = '';
    if (r.harga && r.dp) {
      rows += '<div class="rw"><span>Harga kendaraan</span><b>' + rp(r.harga) + '</b></div>' +
        '<div class="rw"><span>Uang muka</span><b>' + rp(r.harga * r.dp / 100) + ' (' + pctText(r.dp) + '%)</b></div>';
    }
    rows += '<div class="rw"><span>' + (r.harga ? 'Pokok pembiayaan' : 'Pokok pinjaman') + '</span><b>' + rp(r.up) + '</b></div>' +
      (r.group ? '<div class="rw"><span>Kelompok pinjaman</span><b>' + esc(r.group) + '</b></div>' : '') +
      '<div class="rw"><span>Jangka waktu</span><b>' + r.t + ' bulan</b></div>' +
      '<div class="rw"><span>' + (r.syar ? 'Margin' : 'Bunga') + '</span><b>' + pc(r.rate) + ' per bulan</b></div>' +
      '<div class="rw"><span>' + label + '</span><b>' + rp(r.sw) + '</b></div>' +
      '<div class="rw"><span>' + totLabel + '</span><b>' + rp(r.tot) + '</b></div>' +
      '<div class="rw"><span>Biaya administrasi</span><b>' + rp(r.adm) + '</b></div>' +
      '<div class="rw"><span>Biaya provisi' + pvTxt + '</span><b>' + rp(r.pvv) + '</b></div>' +
      '<div class="rw t"><span>Total biaya</span><b>' + rp(r.biaya) + '</b></div>';

    var actions = fromH
      ? '<div class="row2"><button class="cta" data-act="unduh-pdf">' + IC('pdf', 18) + '<span>Unduh PDF</span></button>' +
        '<button class="cta g2" data-act="calc-again">' + IC('reset', 17) + '<span>Hitung Ulang</span></button></div>'
      : '<div class="row2"><button class="cta" data-act="simpan">' + IC('save', 18) + '<span>Simpan</span></button><button class="cta o" data-act="unduh-pdf">' + IC('pdf', 18) + '<span>Unduh PDF</span></button></div>';

    return hero({ back: true, title: 'Hasil ' + r.n, rightAct: 'open-about', rightIcon: IC('info', 20), rightLabel: 'Tentang', tall: false }) +
      '<div class="scroll no-tab" style="padding-top:0">' +
      '<div class="hero-r">' +
      '<small>Angsuran per bulan</small><strong id="res-ang">' + rp(r.ang, 2) + '</strong>' +
      '<div class="s2"><span>Total pengembalian</span><b>' + rp(r.kem) + '</b></div>' +
      '</div>' +
      '<div class="card" style="margin-top:12px">' +
      '<div class="prop">' +
      '<div class="donut" style="background:conic-gradient(var(--t) 0 ' + r.pokokPct + '%,var(--c2) ' + r.pokokPct + '% 100%)"><div><span><b>' + r.pokokPct + '%</b>pokok</span></div></div>' +
      '<div class="leg">' +
      '<div><i style="background:var(--t)"></i>Pokok ' + rp(r.up) + '</div>' +
      '<div><i style="background:var(--c2)"></i>Biaya ' + rp(r.biaya) + '</div>' +
      '<div class="mut sm">' + r.t + ' bulan · ' + pc(r.rate) + '/bln' + (r.group ? ' · ' + esc(r.group) : '') + '</div>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:12px;padding:8px 16px">' + rows + '</div>' +
      '<div style="margin-top:14px">' + actions + '</div>' +
      '<p class="mut sm" style="text-align:center;margin-top:12px">Hasil hanya simulasi, bukan penawaran yang mengikat.</p>' +
      '</div>';
  }

  function viewRiwayat() {
    var H = state.history;
    var list;
    if (!H.length) {
      list = '<div class="card" data-empty="1" style="text-align:center;padding:34px 20px;margin-top:6px">' +
        '<div class="ico" style="width:64px;height:64px;border-radius:20px;background:var(--soft);color:var(--t);display:grid;place-items:center;margin:0 auto 12px">' + IC('history', 28) + '</div>' +
        '<b style="display:block;font-family:var(--font-display);font-size:14px">Belum ada riwayat</b>' +
        '<p class="mut" style="margin-top:6px">Hasil simulasi yang kamu simpan akan muncul di sini.</p>' +
        '<button class="cta" style="margin-top:18px" data-act="go-kalkulator">' + IC('calculator', 18) + '<span>Mulai Simulasi</span></button></div>';
    } else {
      list = H.map(function (h) {
        return '<button class="lst reveal" data-act="open-history" data-ts="' + h.ts + '" style="--a:' + (h.i1 || h.c1) + ';--b:' + (h.i2 || h.c2) + '">' +
          '<div class="e ico-solid">' + PIC(h.id, 22) + '</div>' +
          '<div class="ix">' +
          '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>' + esc(h.n) + '</b><span class="dt">' + esc(ST.fmtDate(h.ts)) + '</span></div>' +
          '<b class="amt-row">' + rp(h.ang, 2) + '</b>' +
          '<small>' + rp(h.up) + ' · ' + h.t + ' bln · ' + pc(h.rate) + '</small>' +
          '</div>' +
          '<span class="arrow">' + IC('chevron', 16) + '</span></button>';
      }).join('');
    }

    var head = '<div class="hrow">' +
      '<span class="pill white">' + IC('save', 13) + H.length + ' tersimpan</span>' +
      (H.length ? '<button class="mini" data-act="ask-clear">' + IC('trash', 13) + 'Hapus semua</button>' : '') +
      '</div>';

    return hero({ tall: true, back: true, title: 'Riwayat', rightAct: 'open-about', rightIcon: IC('info', 20), rightLabel: 'Tentang', sub: 'Simulasi yang pernah kamu simpan.' }) +
      '<div class="scroll">' + head + list + '</div>' + tabbar('riwayat');
  }

  function viewAbout() {
    var gcards = S.KUPEDES_GROUPS.map(function (g) {
      return '<div class="gcard"><h4><em>' + g.id + '</em>' + rp(g.min) + ' – ' + rp(g.max) + '</h4>' +
        '<p>Admin ' + rp(g.admin) + ' &middot; Provisi ' + (g.provisiBp === 0 ? 'Tidak ada' : pctText(g.provisiBp / 100) + '% dari UP') + '</p>' +
        '<div class="ggrid">' + [12, 18, 24, 36, 48, 60].map(function (t) {
          return '<div>' + t + ' bln<b>' + pctText(g.rate[t]) + '</b></div>';
        }).join('') + '</div></div>';
    }).join('');

    return hero({ tall: true, back: true, title: 'Tentang', rightAct: 'open-about', rightIcon: IC('info', 20), rightLabel: 'Tentang', sub: 'Cara hitung dan tabel tarif resmi.' }) +
      '<div class="scroll no-tab about">' +
      '<div class="glass">' +
      '<h2 style="font-size:17px;display:flex;align-items:center;gap:8px">' + IC('shield', 18) + 'Tentang Aplikasi</h2>' +
      '<p style="font-size:12.5px;line-height:1.6;color:var(--mute);margin-top:6px">Menghitung angsuran otomatis dengan metode sewa modal flat berdasarkan kelompok nominal dan tenor. Hasil hanya simulasi dan bukan penawaran yang mengikat.</p>' +
      '</div>' +
      '<div class="card" style="margin-top:12px">' +
      '<h2 style="font-size:14px;margin-bottom:8px">Rumus</h2>' +
      '<ol class="formula">' +
      '<li>Sewa modal per bulan = UP × bunga</li>' +
      '<li>Total sewa modal = sewa modal × tenor</li>' +
      '<li>Total biaya = total sewa modal + administrasi + provisi</li>' +
      '<li>Total pengembalian = UP + total biaya</li>' +
      '<li>Angsuran per bulan = total pengembalian ÷ tenor</li>' +
      '</ol></div>' +
      '<div class="lbl" style="color:var(--ink);margin:18px 4px 10px">Tabel Bunga Kupedes per Bulan</div>' +
      gcards +
      '<div class="card" style="margin-top:12px">' +
      '<h2 style="font-size:14px;margin-bottom:6px">Catatan</h2>' +
      '<p class="mut" style="line-height:1.6">Angka Kupedes berasal dari tabel tarif. Produk lain memakai angka contoh. Hasil hanya simulasi dan bukan penawaran yang mengikat.</p>' +
      '</div>' +
      '<div class="card" style="margin-top:12px;text-align:center">' +
      '<p class="mut sm" style="margin-bottom:10px">Simulasi Pinjaman · v1.0</p>' +
      '<button class="cta sm" data-act="go-kalkulator">Mulai Simulasi</button>' +
      '</div></div>' + tabbar('tentang');
  }

  /* ================= render ================= */

  function render() {
    var html = '';
    switch (state.view) {
      case 'kalkulator': html = viewKalkulator(); break;
      case 'intro': html = viewIntro(); break;
      case 'calc': html = viewCalc(); break;
      case 'hasil': html = viewHasil(); break;
      case 'riwayat': html = viewRiwayat(); break;
      case 'about': html = viewAbout(); break;
      default: state.view = 'kalkulator'; html = viewKalkulator();
    }
    screenEl.innerHTML = html;
    screenEl.style.display = 'flex';
    renderOverlay();
    syncTheme();
  }

  function renderOverlay() {
    var html = '';
    if (state.sheet) html += state.sheet;
    if (state.dialog) html += state.dialog;
    overlayEl.innerHTML = html;
  }

  var ORDER = { home: 0, kalkulator: 0, intro: 1, calc: 1, hasil: 2, riwayat: 3, about: 4 };

  function go(view, keepColors, dir) {
    var prev = state.view;
    state.view = view;
    state.sheet = null;
    state.dialog = null;
    if (['home', 'kalkulator', 'riwayat', 'about'].indexOf(view) >= 0) {
      state.tab = view;
      if (!keepColors) resetColors();
    }
    render();
    var anim = dir;
    if (!anim) {
      var a = ORDER[prev], b = ORDER[view];
      anim = (a != null && b != null && b < a) ? 'back' : 'forward';
    }
    screenEl.classList.remove('view-anim', 'view-back', 'view-forward');
    void screenEl.offsetWidth;
    screenEl.classList.add(anim === 'back' ? 'view-back' : anim === 'forward' ? 'view-forward' : 'view-anim');
    var sc = screenEl.querySelector('.scroll');
    if (sc) sc.scrollTop = 0;
    setupReveal();
    animateCounters();
  }

  function setupReveal() {
    if (state.io && state.io.disconnect) { try { state.io.disconnect(); } catch (e) {} }
    var items = screenEl.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('in');
      return;
    }
    var root = screenEl.querySelector('.scroll');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { root: root || null, rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    for (var j = 0; j < items.length; j++) io.observe(items[j]);
    state.io = io;
  }

  function animateCounters() {
    var el = document.getElementById('res-ang');
    if (!el || !state.result) return;
    var r = state.result;
    var target = r.ang;
    var finalText = rp(target, 2);
    el.textContent = finalText;
    return;
    var start = null, dur = 750;
    el.textContent = rp(0, 2);
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = rp(target * eased, 2);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = finalText;
    }
    requestAnimationFrame(step);
  }

  function attachRipple(e) {
    var el = e.target.closest ? e.target.closest('.bt,.lst,.last,.cta,.tab,.chip,.pill,.xbtn,.nav .b') : null;
    if (!el || el.disabled) return;
    var rect = el.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var dot = document.createElement('span');
    dot.className = 'ripple-dot' + (el.matches('.cta.g2,.cta.o,.chip,.pill,.tab,.xbtn,.lst,.last') ? ' dark' : '');
    dot.style.width = dot.style.height = size + 'px';
    dot.style.left = (e.clientX - rect.left - size / 2) + 'px';
    dot.style.top = (e.clientY - rect.top - size / 2) + 'px';
    el.appendChild(dot);
    setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 600);
  }
  document.addEventListener('pointerdown', attachRipple, true);

  /* ================= actions ================= */

  function openProduct(id) {
    var p = productById(id);
    state.productId = id;
    state.fromHistory = false;
    setColors(p);
    go('intro');
  }

  function resetCalcForm(p) {
    state.calc = { up: null, t: null, harga: null, dp: 20 };
    state.calculated = false;
    state.calcResult = null;
    state.liveCalc = false;
  }

  function startCalc() {
    var p = productById(state.productId);
    resetCalcForm(p);
    setColors(p);
    go('calc');
  }

  function clearCalc() {
    var p = productById(state.productId);
    resetCalcForm(p);
    render();
  }

  function readUpInput() {
    var el = document.getElementById('in-up');
    if (!el) return null;
    var v = parseInt(String(el.value).replace(/[^\d]/g, ''), 10);
    return isNaN(v) ? 0 : v;
  }

  function readHargaInput() {
    var el = document.getElementById('in-harga');
    if (!el) return null;
    var v = parseInt(String(el.value).replace(/[^\d]/g, ''), 10);
    return isNaN(v) ? 0 : v;
  }

  function syncCalcFromDom() {
    var p = productById(state.productId);
    if (p.id === 'amanah') {
      var h = readHargaInput();
      if (h != null) state.calc.harga = h;
    } else {
      var el = document.getElementById('in-up');
      if (el) {
        var digits = String(el.value).replace(/[^\d]/g, '');
        state.calc.up = digits ? parseInt(digits, 10) : null;
      }
    }
  }

  function hitung() {
    var p = productById(state.productId);
    syncCalcFromDom();
    var up = state.calc.up;
    var e = S.kupedesError(up, state.calc.t);
    if (e) { toast(e); render(); return; }
    state.result = S.calc(p, up, state.calc.t, state.calc.harga, state.calc.dp);
    state.calculated = true;
    state.liveCalc = true;
    state.calcResult = state.result;
    liveRecalc(true);
    var box = document.getElementById('live-result');
    if (box && box.scrollIntoView) setTimeout(function () { try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (err) {} }, 60);
  }

  function simpanLive() {
    if (!state.calcResult) return;
    var p = productById(state.productId);
    state.result = S.calc(p, state.calc.up, state.calc.t, state.calc.harga, state.calc.dp);
    state.history = ST.addHistory(state.result);
    toast('Tersimpan ke riwayat');
    var btn = document.querySelector('[data-act="simpan-live"]');
    if (btn) { btn.disabled = true; btn.textContent = '✓ TERSIMPAN'; }
  }

  function simpan() {
    if (!state.result) return;
    state.history = ST.addHistory(state.result);
    toast('Tersimpan ke riwayat');
  }

  function simpanLive() {
    if (!state.calcResult) return;
    var p = productById(state.productId);
    state.result = S.calc(p, state.calc.up, state.calc.t, state.calc.harga, state.calc.dp);
    state.history = ST.addHistory(state.result);
    toast('Tersimpan ke riwayat');
    var box = document.querySelector('[data-act="simpan-live"]');
    if (box) { box.disabled = true; box.innerHTML = IC('check', 17) + 'Tersimpan'; }
  }

  function askClear() {
    state.dialog = '<div class="ov" role="dialog" aria-modal="true">' +
      '<div class="dim" data-act="close-dialog"></div>' +
      '<div class="dlg">' +
      '<div class="ico">' + IC('trash', 24) + '</div>' +
      '<h2>Hapus semua riwayat?</h2>' +
      '<p>' + state.history.length + ' simulasi tersimpan akan dihapus permanen.</p>' +
      '<div class="row2"><button class="cta g2" data-act="close-dialog">Batal</button><button class="cta danger" data-act="clear-history">' + IC('trash', 16) + '<span>Ya, Hapus</span></button></div>' +
      '</div></div>';
    renderOverlay();
  }

  function clearHistory() {
    state.history = ST.clearHistory();
    state.dialog = null;
    render();
    toast('Riwayat dihapus');
  }

  function openHistory(ts) {
    var item = state.history.filter(function (h) { return h.ts === ts; })[0];
    if (!item) return;
    state.result = S.historyToRecord(item);
    state.fromHistory = true;
    state.sheet = null;
    go('hasil', true);
  }

  function calcAgain() {
    openProduct(state.result ? state.result.id : 'kupedes');
    startCalc();
  }

  function closeOverlay() {
    state.sheet = null;
    state.dialog = null;
    renderOverlay();
  }

  function onKey(e) {
    if (e.key === 'Escape' && state.dialog) closeOverlay();
  }
  document.addEventListener('keydown', onKey);

  /* ================= PDF (print) ================= */

  function printStyles() {
    return '<style id="print-css">' +
      '@page{size:A4;margin:16mm}' +
      'body{font-family:Inter,"Segoe UI",system-ui,sans-serif;color:#0F172A;margin:0;padding:24px;max-width:760px}' +
      '.ph{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #2563EB;padding-bottom:10px;margin-bottom:18px}' +
      '.ph b{font-size:16px}.ph small{color:#64748B;font-size:11px}' +
      'h1{font-size:20px;margin:0 0 4px}.mut{color:#64748B;font-size:11px}' +
      '.big{background:#EAF1FF;border-radius:12px;padding:14px 16px;margin:14px 0}' +
      '.big small{font-size:11px;color:#64748B}.big strong{display:block;font-size:26px;color:#1D4ED8}' +
      '.big .s2{display:flex;justify-content:space-between;font-size:12px;margin-top:8px}' +
      '.rw{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px dashed #E2E8F0;font-size:12px}' +
      '.rw span{color:#64748B}.rw.t{font-weight:800;border:0;color:#1D4ED8}' +
      '.ft{margin-top:24px;font-size:10px;color:#94A3B8;text-align:center}' +
      '</style>';
  }

  function buildPrintHtml(r) {
    var label = r.syar ? 'Margin per bulan' : 'Sewa modal per bulan';
    var totLabel = r.syar ? 'Total margin' : 'Total sewa modal';
    var pvTxt = r.pvv ? ' (' + pctText(r.pv) + '%)' : '';
    var rows = '';
    if (r.harga && r.dp) {
      rows += '<div class="rw"><span>Harga kendaraan</span><b>' + rp(r.harga) + '</b></div>' +
        '<div class="rw"><span>Uang muka</span><b>' + rp(r.harga * r.dp / 100) + ' (' + pctText(r.dp) + '%)</b></div>';
    }
    rows += '<div class="rw"><span>' + (r.harga ? 'Pokok pembiayaan' : 'Pokok pinjaman') + '</span><b>' + rp(r.up) + '</b></div>' +
      (r.group ? '<div class="rw"><span>Kelompok pinjaman</span><b>' + esc(r.group) + '</b></div>' : '') +
      '<div class="rw"><span>Jangka waktu</span><b>' + r.t + ' bulan</b></div>' +
      '<div class="rw"><span>' + (r.syar ? 'Margin' : 'Bunga') + '</span><b>' + pc(r.rate) + ' per bulan</b></div>' +
      '<div class="rw"><span>' + label + '</span><b>' + rp(r.sw) + '</b></div>' +
      '<div class="rw"><span>' + totLabel + '</span><b>' + rp(r.tot) + '</b></div>' +
      '<div class="rw"><span>Biaya administrasi</span><b>' + rp(r.adm) + '</b></div>' +
      '<div class="rw"><span>Biaya provisi' + pvTxt + '</span><b>' + rp(r.pvv) + '</b></div>' +
      '<div class="rw t"><span>Total biaya</span><b>' + rp(r.biaya) + '</b></div>';

    return '<div class="ph"><b>Simulasi Pinjaman</b><small>' + ST.fmtDate(Date.now()) + '</small></div>' +
      '<h1>Simulasi ' + esc(r.n) + '</h1>' +
      '<p class="mut">Ringkasan hasil simulasi angsuran – ' + ST.fmtDate(Date.now()) + '</p>' +
      '<div class="big"><small>Angsuran per bulan</small><strong>' + rp(r.ang, 2) + '</strong>' +
      '<div class="s2"><span>Total pengembalian</span><b>' + rp(r.kem) + '</b></div></div>' +
      rows +
      '<p class="ft">Hasil hanya simulasi, bukan penawaran yang mengikat.</p>';
  }

  function unduhPdf() {
    if (!state.result) return;
    var r = state.result;
    var frame = document.getElementById('pdf-frame');
    if (frame) frame.remove();
    frame = document.createElement('iframe');
    frame.id = 'pdf-frame';
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    frame.style.visibility = 'hidden';
    document.body.appendChild(frame);

    var doc = frame.contentWindow.document;
    doc.open();
    doc.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Simulasi ' + esc(r.n) + '</title>' + printStyles() + '</head><body>' + buildPrintHtml(r) + '</body></html>');
    doc.close();

    toast('Menyiapkan PDF…');
    setTimeout(function () {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (e) {
        toast('Gagal membuka dialog print');
      }
    }, 260);
  }

  /* ================= events ================= */

  document.addEventListener('click', function (e) {
    var target = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!target) return;
    var act = target.getAttribute('data-act');

    if (act === 'back') {
      if (state.view === 'hasil' && state.fromHistory) { state.fromHistory = false; state.result = null; go('riwayat'); return; }
      if (state.view === 'hasil') { go('calc'); return; }
      if (state.view === 'calc') { go('intro'); return; }
      if (state.view === 'intro') { go('kalkulator'); return; }
      if (state.view === 'about') { go(state.tab && state.tab !== 'about' ? state.tab : 'kalkulator'); return; }
      go('kalkulator');
      return;
    }

    switch (act) {
      case 'noop': break;
      case 'open-product':
        openProduct(target.getAttribute('data-id'));
        break;
      case 'start-calc':
        startCalc();
        break;
      case 'go-kalkulator':
        go('kalkulator');
        break;
      case 'open-about':
        go('about');
        break;
      case 'set-tenor':
        syncCalcFromDom();
        state.calc.t = parseInt(target.getAttribute('data-t'), 10) || null;
        if (state.calculated || state.liveCalc) liveRecalc(true);
        else updateCalcLive();
        break;
      case 'set-quick':
        syncCalcFromDom();
        state.calc.up = parseInt(target.getAttribute('data-v'), 10) || 0;
        var qin = document.getElementById('in-up');
        if (qin) qin.value = nf(state.calc.up);
        if (state.calculated || state.liveCalc) liveRecalc(true);
        else updateCalcLive();
        break;
      case 'simpan-live':
        simpanLive();
        break;
      case 'unduh-pdf-live':
        if (state.calcResult) { state.result = state.calcResult; unduhPdf(); }
        break;
      case 'clear':
        clearCalc();
        toast('Input direset');
        break;
      case 'hitung':
        hitung();
        break;
      case 'simpan':
        simpan();
        break;
      case 'unduh-pdf':
        unduhPdf();
        break;
      case 'calc-again':
        calcAgain();
        break;
      case 'open-history':
        openHistory(parseInt(target.getAttribute('data-ts'), 10));
        break;
      case 'ask-clear':
        askClear();
        break;
      case 'close-dialog':
        closeOverlay();
        break;
      case 'clear-history':
        clearHistory();
        break;
      case 'close-sheet':
        closeOverlay();
        break;
      case 'toggle-theme':
        toggleTheme();
        break;
      case 'random-product':
        randomProduct();
        break;
    }
  });

  function toggleTheme() {
    var root = document.documentElement;
    var applied = root.getAttribute('data-theme') === 'dark';
    if (applied) root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('simpin.theme.v1', applied ? 'light' : 'dark'); } catch (e) {}
    toast(applied ? 'Mode terang aktif' : 'Mode gelap aktif');
  }

  function randomProduct() {
    var p = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    openProduct(p.id);
  }

  document.addEventListener('click', function (e) {
    var tab = e.target.closest ? e.target.closest('.tab[data-tab]') : null;
    if (!tab) return;
    var t = tab.getAttribute('data-tab');
    state.tab = t;
    if (t === 'kalkulator') { state.fromHistory = false; go('kalkulator'); }
    else if (t === 'riwayat') { state.fromHistory = false; go('riwayat'); }
    else if (t === 'tentang') { go('about'); }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!t || !t.id) return;

    if (t.id === 'in-up' || t.id === 'in-harga') {
      var digits = String(t.value).replace(/[^\d]/g, '');
      var num = digits ? parseInt(digits, 10) : 0;
      var caretToEnd = t.selectionStart === String(t.value).length;
      var formatted = digits ? nf(num) : '';
      if (formatted !== t.value) {
        t.value = formatted;
        if (caretToEnd) {
          try { t.setSelectionRange(formatted.length, formatted.length); } catch (err) {}
        }
      }
      if (t.id === 'in-harga') {
        state.calc.harga = digits ? num : null;
        state.calc.up = digits ? Math.round(num * (1 - state.calc.dp / 100)) : null;
        var upIn = document.getElementById('in-up');
        if (upIn) upIn.value = state.calc.up ? nf(state.calc.up) : '';
        updateCalcLive();
      } else {
        state.calc.up = digits ? num : null;
        updateCalcLive();
      }
      return;
    }

  });

  function calcStateFlags() {
    var p = productById(state.productId);
    var up = state.calc.up;
    var t = state.calc.t;
    var kup = p.id === 'kupedes';
    var errUp = S.kupedesError(up, t);
    var errTenor = (t == null) ? 'Jangka waktu wajib dipilih.' : '';
    var invalid = !!errUp;
    var rr = S.rateFor(p, up, t);
    var g = p.id === 'kupedes' ? S.kupedesGroup(up) : null;
    var canCalc = !(errUp || errTenor);
    var est = rp(0, 2);
    if (canCalc && t != null) {
      var rrNow = isFinite(rr.rate) ? rr.rate : 0;
      var admNow = rr.admin != null ? rr.admin : (p.adm || 0);
      var pvNow = rr.provisiBp != null ? rr.provisiBp / 100 : (p.pv || 0);
      est = rp((up * (1 + rrNow / 100 * t) + admNow + up * pvNow / 100) / t, 2);
    }
    return { p: p, up: up, t: t, kup: kup, errUp: errUp, errTenor: errTenor, invalid: invalid, canCalc: canCalc, rr: rr, g: g, est: est };
  }

  function rebuildCalcCard() {
    if (state.view !== 'calc') return;
    var sc = screenEl.querySelector('.scroll');
    var top = sc ? sc.scrollTop : 0;
    render();
    var sc2 = screenEl.querySelector('.scroll');
    if (sc2) sc2.scrollTop = top;
    screenEl.classList.remove('view-anim', 'view-back', 'view-forward');
  }

  function updateCalcLive() {
    if (state.view !== 'calc') return;
    var f = calcStateFlags();
    var p = f.p, up = f.up, t = f.t;
    var rr = f.rr;

    var liveEl = document.getElementById('live-ang');
    if (liveEl) {
      liveEl.textContent = f.est;
      liveEl.classList.remove('bump');
      void liveEl.offsetWidth;
      liveEl.classList.add('bump');
    }

    var amt = document.querySelector('.amt');
    if (amt && p.id !== 'amanah') amt.classList.toggle('err', !!f.errUp);
    var hints = screenEl.querySelectorAll('.hint');
    var hint = hints[0];
    if (hint) {
      if (p.id === 'amanah') {
        hint.classList.remove('err');
        hint.textContent = 'Pokok = harga kendaraan − uang muka.';
      } else if (up == null) {
        hint.classList.remove('err');
        hint.textContent = 'Ketik nominal pokok pinjaman sesuai plafon ' + jt(p.min) + ' – ' + jt(p.max) + '.';
      } else if (f.errUp) {
        hint.classList.add('err');
        hint.textContent = f.errUp;
      } else if (p.id === 'kupedes') {
        hint.classList.remove('err');
        hint.textContent = f.rr.group + (f.g ? ' · Admin ' + rp(f.g.admin) + ' · Provisi ' + (f.g.provisiBp === 0 ? 'Tidak ada' : pctText(f.g.provisiBp / 100) + '% dari UP') : '');
      } else {
        hint.classList.remove('err');
        hint.textContent = 'Plafon ' + rp(p.min) + ' – ' + rp(p.max) + '.';
      }
    }
    var errTenorEl = document.getElementById('err-tenor');
    if (errTenorEl) {
      if (!f.errTenor) errTenorEl.style.display = 'none';
      else { errTenorEl.style.display = ''; errTenorEl.textContent = f.errTenor; }
    }
    var btn = screenEl.querySelector('[data-act="hitung"]');
    if (btn) btn.disabled = !f.canCalc;

    var auto = screenEl.querySelector('.auto');
    if (auto) {
      var rateLabel = t == null ? 'Pilih jangka waktu' : (rr.rate ? pc(rr.rate) + ' / bulan' : '—');
      if (p.id !== 'kupedes' && (up == null || t == null)) rateLabel = up == null ? '' : 'Pilih jangka waktu';
      var note = p.id === 'kupedes'
        ? (rr.fromTable ? (rr.group + ' · tarif resmi') : (rr.group || 'Pilih nominal'))
        : (up == null || t == null ? 'Isi nominal & jangka waktu' : (p.syar ? 'Skema syariah' : 'Metode flat'));
      auto.innerHTML = '<div class="ic">' + IC('lock', 18) + '</div><div><b>' + rateLabel + '</b><small class="mut">' + note + '</small></div>';
    }

    var qs = screenEl.querySelectorAll('#quick-up .chip');
    for (var i = 0; i < qs.length; i++) {
      qs[i].classList.toggle('on', parseInt(qs[i].getAttribute('data-v'), 10) === up);
    }
    var chips = screenEl.querySelectorAll('.chips .chip');
    for (var j = 0; j < chips.length; j++) {
      chips[j].classList.toggle('on', parseInt(chips[j].getAttribute('data-t'), 10) === t);
    }

    if (state.calcResult || state.liveCalc) liveRecalc(false);
  }

  function liveRecalc(force) {
    if (state.view !== 'calc') return;
    var f = calcStateFlags();
    var box = document.getElementById('live-result');
    if (!box) return;
    if (!f.canCalc) {
      state.calcResult = null;
      box.innerHTML = '<div style="text-align:center;padding:18px 8px" class="mut"><b style="display:block;font-family:var(--font-display);font-size:14px;color:var(--ink);margin-bottom:4px">Hasil belum tersedia</b>Isi pokok pinjaman, pilih tenor, lalu tekan Hitung.</div>';
      return;
    }
    var p = f.p;
    var rec = S.calc(p, f.up, f.t, state.calc.harga, state.calc.dp);
    state.calcResult = rec;
    var label = rec.syar ? 'Margin per bulan' : 'Sewa modal per bulan';
    var totLabel = rec.syar ? 'Total margin' : 'Total sewa modal';
    var rows = '';
    if (rec.harga && rec.dp) {
      rows += '<div class="rw"><span>Harga kendaraan</span><b>' + rp(rec.harga) + '</b></div>' +
        '<div class="rw"><span>Uang muka</span><b>' + rp(rec.harga * rec.dp / 100) + ' (' + pctText(rec.dp) + '%)</b></div>';
    }
    rows += '<div class="rw"><span>' + (rec.harga ? 'Pokok pembiayaan' : 'Pokok pinjaman') + '</span><b>' + rp(rec.up) + '</b></div>' +
      (rec.group ? '<div class="rw"><span>Kelompok pinjaman</span><b>' + esc(rec.group) + '</b></div>' : '') +
      '<div class="rw"><span>Jangka waktu</span><b>' + rec.t + ' bulan</b></div>' +
      '<div class="rw"><span>' + (rec.syar ? 'Margin' : 'Bunga') + '</span><b>' + pc(rec.rate) + ' per bulan</b></div>' +
      '<div class="rw"><span>' + label + '</span><b>' + rp(rec.sw) + '</b></div>' +
      '<div class="rw"><span>' + totLabel + '</span><b>' + rp(rec.tot) + '</b></div>' +
      '<div class="rw"><span>Biaya administrasi</span><b>' + rp(rec.adm) + '</b></div>' +
      '<div class="rw"><span>Biaya provisi' + (rec.pvv ? ' (' + pctText(rec.pv) + '%)' : '') + '</span><b>' + rp(rec.pvv) + '</b></div>' +
      '<div class="rw t"><span>Total biaya</span><b>' + rp(rec.biaya) + '</b></div>';

    var banner = '<div class="est" style="margin:10px 0 12px"><small>Angsuran per bulan</small><b>' + rp(rec.ang, 2) + '</b><span>× ' + rec.t + '</span></div>' +
      '<div class="mut sm" style="margin-bottom:8px;text-align:right">Total pengembalian <b style="color:var(--ink)">' + rp(rec.kem) + '</b></div>';
    box.innerHTML = banner + rows +
      '<div class="row2" style="margin-top:14px"><button class="cta" data-act="simpan-live">' + IC('save', 18) + '<span>Simpan</span></button><button class="cta o" data-act="unduh-pdf-live">' + IC('pdf', 18) + '<span>Unduh PDF</span></button></div>';
  }

  /* ================= boot ================= */

  function splashNode() {
    var bgc = S.KUPEDES_COLOR;
    return '<div class="splash" id="splash" style="' + colorVars(bgc) + '">' +
      LOGO(168, 'sp') +
      '<div><h1>Simulasi Pinjaman</h1><p>Hitung angsuran cepat dan akurat</p></div>' +
      '<div class="ft"><button class="cta" data-act="splash-start">Mulai Sekarang ' + IC('arrowRight', 18) + '</button>' +
      '<small>Hasil hanya simulasi, bukan penawaran mengikat.</small></div>' +
      '<style>.splash .logo-art,.splash h1,.splash p,.splash .ft{animation:none!important;opacity:1!important;transform:none!important}</style></div>';
  }

  function hideSplash() {
    var sp = document.getElementById('splash');
    if (!sp) return;
    if (state.splash) {
      state.splash = false;
      try { sessionStorage.setItem('simpin.splash.v1', '1'); } catch (err) {}
    }
    sp.classList.add('hide');
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 480);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act="splash-start"]') : null;
    if (t) hideSplash();
  });

  function boot() {
    var app = document.getElementById('app');
    try { if (localStorage.getItem('simpin.theme.v1') === 'dark') document.documentElement.setAttribute('data-theme', 'dark'); } catch (e) {}
    var seenSplash = false;
    try { seenSplash = sessionStorage.getItem('simpin.splash.v1') === '1'; } catch (err) {}
    if (!seenSplash) app.insertAdjacentHTML('beforeend', splashNode());
    else state.splash = false;
    render();
    setupReveal();
    animateCounters();
    var sp = document.getElementById('splash');
    if (sp) {
      sp.addEventListener('click', function (e) { if (e.target === sp) hideSplash(); });
      setTimeout(function () { if (state.splash) hideSplash(); }, 2600);
    }

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
      });
    }
  }

  boot();
})();
