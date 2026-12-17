(function (global) {
  'use strict';

  var PATHS = {
    home: 'M3 10.6 12 3l9 7.6V20a1 1 0 0 1-1 1h-5.2v-6.2H9.2V21H4a1 1 0 0 1-1-1z',
    history: 'M3 12a9 9 0 1 0 2.6-6.4M3 4v5h5M12 7v5l3.2 2',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
    back: 'M15 5l-7 7 7 7',
    chevron: 'M9 5l7 7-7 7',
    sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1.5v2M12 20.5v2M4.6 4.6 6 6M18 18l1.4 1.4M1.5 12h2M20.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4',
    moon: 'M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    arrowRight: 'M5 12h14M13 6l6 6-6 6',
    check: 'M5 12.5l4.5 4.5L19 7',
    calculator: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8v3H8zM8 13h1.5M11.2 13h1.6M14.5 13H16M8 17h1.5M11.2 17h1.6M14.5 17H16',
    spark: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    file: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
    shield: 'M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6zM8.5 12l2.4 2.4 4.6-4.8',
    wallet: 'M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7V6a2 2 0 0 1 2-2h11v3M16 13.5h.01',
    percent: 'M6 18 18 6M7.5 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM16.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
    chart: 'M5 20V11M10 20V5M15 20V14M20 20V8',
    card: 'M3 6h18v12H3zM3 10h18M7 15h4',
    bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
    sliders: 'M4 7h10M18 7h2M4 17h2M10 17h10M15 4v6M9 14v6',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.7 2.2c-.8.4-1.2 1-1.2 1.8M12 17h.01',
    pdf: 'M7 3h7l5 5v13H7zM14 3v5h5M9.5 16.5c1.6-.3 3-2.7 3.5-4.6.3-1.2.2-2.2-.4-2.4-.8-.3-1.1.9-1.1 2 0 1.7 1 3.9 2.5 4.6 1 .4 1.9.1 2.5-.6',
    save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
    reset: 'M4 11a8 8 0 1 1 2.4 5.7M4 5v6h6',
    x: 'M6 6l12 12M18 6 6 18',
    car: 'M4 15l1.6-5.2A2.2 2.2 0 0 1 7.7 8h8.6a2.2 2.2 0 0 1 2.1 1.8L20 15v4h-2.5v-2h-11v2H4zM7 15h.01M17 15h.01',
    store: 'M4 9l2-5h12l2 5M4 9h16v11H4zM9 20v-6h6v6',
    bike: 'M5 17a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 17a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7.5 14.5l4-7h4l1.5 3 2 4M11 7.5h4',
    coins: 'M9 9c3.3 0 6-1.3 6-3S12.3 3 9 3 3 4.3 3 6s2.7 3 6 3zM3 6v5c0 1.7 2.7 3 6 3 1.3 0 2.5-.2 3.5-.5M15 12c3.3 0 6-1.3 6-3M9 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-6M3 6v5c0 1.7 2.7 3 6 3',
    growth: 'M4 20V11M10 20V5M16 20v-7M22 20H2',
    layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
    seed: 'M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 13c0-3-2.5-5.5-5.5-5.5 0 3 2.5 5.5 5.5 5.5z',
    chevronDown: 'M6 9l6 6 6-6'
  };

  var PRODUCT_ICON = {
    amanah: 'car', kupedes: 'store', 'arrum-bpkb': 'bike', 'kreasi-mg': 'coins',
    kur: 'trend', 'arrum-mg': 'layers', 'kreasi-umi': 'seed'
  };

  function icon(name, size, cls) {
    var d = PATHS[name] || PATHS.spark;
    var s = size || 20;
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  function productIcon(id, size) {
    return icon(PRODUCT_ICON[id] || 'card', size || 20);
  }

  function logoSvg(size, id) {
    size = size || 120;
    id = id || 'l';
    return '<svg class="logo-art" width="' + size + '" height="' + size + '" viewBox="0 0 120 130" style="overflow:visible">' +
      '<defs>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4F46E5"/><stop offset="1" stop-color="#0EA5E9"/></linearGradient>' +
      '<linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F43F5E"/><stop offset="1" stop-color="#FB923C"/></linearGradient>' +
      '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient>' +
      '</defs>' +
      '<g transform="rotate(40 60 60)">' +
      '<path d="M60 92C52 106 54 114 60 122C66 114 68 106 60 92Z" fill="url(#' + id + 'l)"/>' +
      '<path d="M42 58C26 66 22 82 22 94L44 82Z" fill="url(#' + id + 'f)"/>' +
      '<path d="M78 58C94 66 98 82 98 94L76 82Z" fill="url(#' + id + 'f)"/>' +
      '<path d="M60 2C80 18 86 46 82 86H38C34 46 40 18 60 2Z" fill="url(#' + id + 'b)"/>' +
      '<path d="M60 2C50 12 44 26 42 44C48 30 54 16 60 2Z" fill="#fff" fill-opacity=".3"/>' +
      '<circle cx="60" cy="46" r="13" fill="#fff"/>' +
      '<circle cx="60" cy="46" r="8" fill="#312E81"/>' +
      '<circle cx="57" cy="43" r="2.5" fill="#fff" fill-opacity=".8"/>' +
      '<rect x="42" y="84" width="36" height="8" rx="4" fill="#4C1D95"/>' +
      '</g>' +
      '<path d="M16 30l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FBBF24"/>' +
      '<circle cx="104" cy="20" r="4" fill="#06B6D4"/>' +
      '<circle cx="14" cy="96" r="3" fill="#F43F5E"/>' +
      '</svg>';
  }

  global.SIMICON = icon;
  global.SIMICON_PRODUCT = productIcon;
  global.SIMLOGO = logoSvg;
})(window);
