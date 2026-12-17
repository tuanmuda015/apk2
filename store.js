(function (global) {
  'use strict';
  var KEY = 'simpin.history.v1';

  function loadHistory() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (x) { return x && typeof x.id === 'string' && typeof x.ts === 'number'; });
    } catch (e) { return []; }
  }

  function saveHistory(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function addHistory(item) {
    var list = loadHistory();
    list.unshift(Object.assign({}, item, { ts: Date.now() }));
    list = list.slice(0, 50);
    saveHistory(list);
    return list;
  }

  function removeHistory(ts) {
    var list = loadHistory().filter(function (x) { return x.ts !== ts; });
    saveHistory(list);
    return list;
  }

  function clearHistory() { saveHistory([]); return []; }

  function fmtDate(ts) {
    try {
      return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(ts));
    } catch (e) { return ''; }
  }

  global.SIMSTORE = {
    loadHistory: loadHistory, saveHistory: saveHistory, addHistory: addHistory,
    removeHistory: removeHistory, clearHistory: clearHistory, fmtDate: fmtDate
  };
})(window);
