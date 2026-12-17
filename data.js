(function (global) {
  'use strict';

  var DEFAULT_COLOR = { c1: '#0891B2', c2: '#0E7490', soft: '#DDF6FC', t2: '#0E7490' };

  var KUPEDES_COLOR = { c1: '#0891B2', c2: '#0E7490', soft: '#DDF6FC', t2: '#0E7490' };
  function themeOf() { return KUPEDES_COLOR; }

  function rgbOf(hex) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return '37,99,235';
    return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
  }

  function shade(hex, f) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return hex;
    var r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  var KUPEDES_RATES = {
    1: { 12: 1.2, 18: 1.2, 24: 1.2, 36: 1.25, 48: 1.29, 60: 1.33 },
    2: { 12: 1.2, 18: 1.2, 24: 1.2, 36: 1.25, 48: 1.28, 60: 1.33 },
    3: { 12: 1.0, 18: 1.0, 24: 1.0, 36: 1.04, 48: 1.07, 60: 1.1 },
    4: { 12: 0.91, 18: 0.9, 24: 0.9, 36: 0.93, 48: 0.95, 60: 0.97 }
  };

  var KUPEDES_GROUPS = [
    { id: 1, label: 'Kelompok 1', key: 1, min: 20100000, max: 25000000, admin: 50000, provisiBp: 0, rate: { 12: 1.2, 18: 1.2, 24: 1.2, 36: 1.25, 48: 1.29, 60: 1.33 } },
    { id: 2, label: 'Kelompok 2', key: 2, min: 25100000, max: 50000000, admin: 100000, provisiBp: 0, rate: { 12: 1.2, 18: 1.2, 24: 1.2, 36: 1.25, 48: 1.28, 60: 1.33 } },
    { id: 3, label: 'Kelompok 3', key: 3, min: 50100000, max: 100000000, admin: 150000, provisiBp: 100, rate: { 12: 1.0, 18: 1.0, 24: 1.0, 36: 1.04, 48: 1.07, 60: 1.1 } },
    { id: 4, label: 'Kelompok 4', key: 4, min: 100100000, max: 150000000, admin: 200000, provisiBp: 100, rate: { 12: 0.91, 18: 0.9, 24: 0.9, 36: 0.93, 48: 0.95, 60: 0.97 } },
    { id: 5, label: 'Kelompok 5', key: 4, min: 150100000, max: 200000000, admin: 250000, provisiBp: 100, rate: { 12: 0.91, 18: 0.9, 24: 0.9, 36: 0.93, 48: 0.95, 60: 0.97 } },
    { id: 6, label: 'Kelompok 6', key: 4, min: 200100000, max: 250000000, admin: 250000, provisiBp: 100, rate: { 12: 0.91, 18: 0.9, 24: 0.9, 36: 0.93, 48: 0.95, 60: 0.97 } },
    { id: 7, label: 'Kelompok 7', key: 4, min: 250100000, max: 500000000, admin: 450000, provisiBp: 75, rate: { 12: 0.91, 18: 0.9, 24: 0.9, 36: 0.93, 48: 0.95, 60: 0.97 } }
  ];

  function kupedesGroup(up) {
    for (var i = 0; i < KUPEDES_GROUPS.length; i++) {
      var g = KUPEDES_GROUPS[i];
      if (up >= g.min && up <= g.max) return g;
    }
    return null;
  }

  var PRODUCTS = [
    {
      id: 'amanah', n: 'Amanah', e: '🚗', tag: 'Syariah · Kendaraan',
      c1: '#0D9488', c2: '#0F766E', soft: '#DCF5F0',
      ten: [12, 24, 36, 48, 60, 72], t: 36, r: 0.65, adm: 500000, pv: 1,
      up: 160000000, min: 20000000, max: 500000000, harga: 200000000, dp: 20,
      syar: true, step: 1000000, preview: true,
      long: 'Pembiayaan berprinsip syariah untuk membeli kendaraan bermotor baru maupun bekas, memakai skema mu’nah (bukan bunga).',
      facts: ['Syariah', 'Kendaraan baru/bekas']
    },
    {
      id: 'kupedes', n: 'Kupedes', e: '🏪', tag: 'Jaminan BPKB · Usaha',
      c1: '#0891B2', c2: '#0E7490', soft: '#DDF6FC',
      min: 20100000, max: 500000000, ten: [12, 18, 24, 36, 48, 60], t: 12,
      r: 1.2, adm: 100000, pv: 0, up: 30000000, syar: false, step: 1000000,
      long: 'Pinjaman untuk pemilik usaha dengan jaminan BPKB kendaraan bermotor. Kendaraan tetap bisa dipakai untuk usaha.',
      facts: ['Rp20,1 jt – Rp500 jt', 'Tenor 12–60 bln'],
      groupOf: function (up) {
        if (up <= 100000000) return 1;
        if (up <= 200000000) return 2;
        if (up <= 500000000) return 3;
        return 4;
      }
    },
    {
      id: 'arrum-bpkb', n: 'Arrum BPKB', e: '🏍️', tag: 'Syariah · UMKM',
      c1: '#7C3AED', c2: '#5B21B6', soft: '#EFE8FF',
      min: 3000000, max: 400000000, ten: [12, 18, 24, 30, 36], t: 24,
      r: 0.95, adm: 150000, pv: 1, up: 50000000, syar: true, step: 500000,
      long: 'Pembiayaan syariah untuk mengembangkan usaha mikro, kecil, dan menengah dengan jaminan BPKB kendaraan bermotor.',
      facts: ['Rp3 jt – Rp400 jt', 'Tenor 12–36 bln']
    },
    {
      id: 'kreasi-mg', n: 'Kreasi Multi Guna', e: '💰', tag: 'Jaminan BPKB · Karyawan',
      c1: '#2563EB', c2: '#1D4ED8', soft: '#E3EEFF',
      min: 1000000, max: 100000000, ten: [6, 12, 18, 24, 36, 48], t: 18,
      r: 1.35, adm: 100000, pv: 0, up: 25000000, syar: false, step: 500000,
      long: 'Kredit angsuran bulanan dengan jaminan BPKB untuk kebutuhan konsumtif maupun produktif.',
      facts: ['Rp1 jt – Rp100 jt', 'Angsuran bulanan']
    },
    {
      id: 'kur', n: 'KUR', e: '📈', tag: 'Program Pemerintah · UMKM',
      c1: '#D97706', c2: '#B45309', soft: '#FFF1D6',
      min: 1000000, max: 500000000, ten: [12, 24, 36, 48, 60, 72], t: 36,
      r: 0.5, adm: 0, pv: 0, up: 100000000, syar: false, step: 1000000,
      long: 'Kredit Usaha Rakyat untuk modal kerja dan investasi UMKM dengan bunga bersubsidi pemerintah.',
      facts: ['Modal kerja & investasi', 'Bunga bersubsidi']
    },
    {
      id: 'arrum-mg', n: 'Arrum Multiguna', e: '📄', tag: 'Syariah · Multiguna',
      c1: '#DB2777', c2: '#9D174D', soft: '#FFE4F1',
      min: 5000000, max: 150000000, ten: [12, 18, 24, 36, 48, 60], t: 24,
      r: 1.05, adm: 150000, pv: 0.5, up: 40000000, syar: true, step: 500000,
      long: 'Pembiayaan multiguna berprinsip syariah dengan agunan BPKB kendaraan bermotor untuk berbagai kebutuhan.',
      facts: ['Syariah', 'Agunan BPKB']
    },
    {
      id: 'kreasi-umi', n: 'Kreasi UMI', e: '🌱', tag: 'Ultra Mikro',
      c1: '#0891B2', c2: '#0E7490', soft: '#DDF6FC',
      min: 1000000, max: 20000000, ten: [6, 9, 12, 18, 24, 36], t: 12,
      r: 1.5, adm: 25000, pv: 0, up: 5000000, syar: false, step: 250000,
      long: 'Kredit angsuran bulanan untuk usaha ultra mikro dengan jaminan BPKB dan plafon kecil, mulai Rp1 jt.',
      facts: ['Mulai Rp1 jt', 'Jaminan BPKB']
    }
  ];

  function productById(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return PRODUCTS[1];
  }

  function formatNumber(n, d) {
    d = d || 0;
    return new Intl.NumberFormat('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n || 0);
  }
  function rp(n, d) { return 'Rp' + formatNumber(n, d); }
  function pc(n, d) { return formatNumber(n, d == null ? 2 : d) + '%'; }
  function jt(n) {
    var v = n / 1e6;
    var s = formatNumber(v, Number.isInteger(v) ? 0 : 1);
    return s + ' jt';
  }
  function rateText(r) { return formatNumber(r, 0) === String(r) ? formatNumber(r, 0) : formatNumber(r, 1); }
  function pctText(r) { return String(r).replace('.', ','); }

  function rateFor(p, up, t) {
    if (p.id === 'kupedes') {
      var g = kupedesGroup(up);
      if (g) {
        return {
          rate: g.rate[t] != null ? g.rate[t] : p.r,
          group: g.label,
          groupId: g.id,
          admin: g.admin,
          provisiBp: g.provisiBp,
          fromTable: g.rate[t] != null
        };
      }
      var key = p.groupOf ? p.groupOf(up, t) : 2;
      var table = KUPEDES_RATES[key];
      var rate = table && table[t] != null ? table[t] : p.r;
      var label = 'Kelompok 2';
      for (var i = 0; i < KUPEDES_GROUPS.length; i++) if (KUPEDES_GROUPS[i].key === key) label = KUPEDES_GROUPS[i].label;
      return { rate: rate, group: label, groupId: key, admin: null, provisiBp: null, fromTable: !!(table && table[t] != null) };
    }
    return { rate: p.r, group: '', groupId: 0, admin: null, provisiBp: null, fromTable: false };
  }

  function calc(p, up, t, harga, dp) {
    var rr = rateFor(p, up, t);
    if (p.id === 'amanah' && harga && dp != null) {
      var pokok = Math.round(harga * (1 - dp / 100));
      up = pokok;
    }
    var sw = up * rr.rate / 100;
    var tot = sw * t;
    var pvRate = rr.provisiBp != null ? rr.provisiBp / 100 : (p.pv || 0);
    var pvv = up * pvRate / 100;
    var adm = rr.admin != null ? rr.admin : (p.adm || 0);
    var biaya = tot + adm + pvv;
    var kem = up + biaya;
    var ang = kem / t;
    var pokokPct = kem > 0 ? Math.round(up / kem * 100) : 0;
    return {
      id: p.id, n: p.n, e: p.e, c1: p.c1, c2: p.c2, soft: p.soft, i1: p.c1, i2: p.c2, isoft: p.soft,
      t1: KUPEDES_COLOR.c1, t2c: KUPEDES_COLOR.c2, tsoft: KUPEDES_COLOR.soft,
      up: up, t: t, rate: rr.rate, group: rr.group, groupId: rr.groupId || 0, fromTable: rr.fromTable, syar: !!p.syar,
      adm: adm, pv: pvRate, pvv: pvv, sw: sw, tot: tot, biaya: biaya, kem: kem, ang: ang, pokokPct: pokokPct,
      harga: harga || 0, dp: dp || 0
    };
  }

  function kupedesError(up, t) {
    if (up == null) return 'Nominal pinjaman tidak boleh kosong.';
    if (!kupedesGroup(up)) return 'Nominal pinjaman tidak tersedia dalam ketentuan tabel tarif. Lihat rentang yang tersedia di menu Tentang.';
    if ([12, 18, 24, 36, 48, 60].indexOf(t) === -1) return 'Jangka waktu wajib dipilih.';
    return '';
  }

  function summaryText(r) {
    return r.n + ' · ' + r.t + ' bln · ' + pctText(r.rate) + '%/bln';
  }

  function calcFromRecord(p, rec) {
    return calc(p, rec.up, rec.t, rec.harga, rec.dp);
  }

  function historyToRecord(item) {
    return {
      key: item.ts,
      id: item.id, n: item.n, e: item.e, c1: item.i1 || item.c1, c2: item.i2 || item.c2, soft: item.isoft || item.soft,
      i1: item.i1 || item.c1, i2: item.i2 || item.c2, isoft: item.isoft || item.soft,
      t1: KUPEDES_COLOR.c1, t2c: KUPEDES_COLOR.c2, tsoft: KUPEDES_COLOR.soft,
      up: item.up, t: item.t, rate: item.rate, group: item.group, fromTable: !!item.fromTable, syar: !!item.syar,
      adm: item.adm, pv: item.pv || 0, pvv: item.pvv || 0, sw: item.sw, tot: item.tot,
      biaya: item.biaya, kem: item.kem, ang: item.ang, pokokPct: item.pokokPct || 0,
      harga: item.harga || 0, dp: item.dp || 0, ts: item.ts
    };
  }

  global.SIM = {
    DEFAULT_COLOR: DEFAULT_COLOR,
    KUPEDES_COLOR: KUPEDES_COLOR,
    themeOf: themeOf,
    KUPEDES_RATES: KUPEDES_RATES,
    KUPEDES_GROUPS: KUPEDES_GROUPS,
    kupedesGroup: kupedesGroup,
    kupedesError: kupedesError,
    PRODUCTS: PRODUCTS,
    productById: productById,
    rp: rp, nf: formatNumber, pc: pc, jt: jt, rateText: rateText, pctText: pctText,
    rgbOf: rgbOf, shade: shade,
    rateFor: rateFor, calc: calc, calcFromRecord: calcFromRecord, historyToRecord: historyToRecord, summaryText: summaryText
  };
})(window);
