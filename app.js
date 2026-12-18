/* دوري — helpers مشتركة */
(function () {
  const CFG = window.DAWRY_CONFIG || {};
  const BASE = (CFG.url || '').replace(/\/+$/, '');

  async function rpc(fn, args) {
    const res = await fetch(BASE + '/api/rpc/' + fn, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(args || {})
    });
    const txt = await res.text();
    let data = null;
    if (txt) { try { data = JSON.parse(txt); } catch (e) { data = txt; } }
    if (!res.ok) {
      const msg = (data && (data.message || data.hint || data.details)) || ('خطأ في الاتصال (' + res.status + ')');
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  const $ = (id) => document.getElementById(id);

  function showErr(id, msg) {
    const e = $(id); if (!e) return;
    e.textContent = msg || '';
    e.style.display = msg ? 'block' : 'none';
  }
  function showOk(id, msg) {
    const e = $(id); if (!e) return;
    e.textContent = msg || '';
    e.style.display = msg ? 'block' : 'none';
  }

  let toastTimer = null;
  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast'; t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function todayStr(offsetDays) {
    const d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  function dayLabel(iso) {
    try {
      const d = new Date(iso + 'T12:00:00');
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })
        .format(d);
    } catch (e) { return iso; }
  }

  function shortTime(ts) {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      return new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit' }).format(d);
    } catch (e) { return ''; }
  }

  const STORE = 'dawry_clinic_v1';
  function saveClinic(obj) { localStorage.setItem(STORE, JSON.stringify(obj)); }
  function loadClinic() {
    try { return JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { return null; }
  }
  function clearClinic() { localStorage.removeItem(STORE); }

  const TICKET = 'dawry_ticket_v1';
  function saveTicket(obj) { localStorage.setItem(TICKET, JSON.stringify(obj)); }
  function loadTicket() {
    try { return JSON.parse(localStorage.getItem(TICKET) || 'null'); } catch (e) { return null; }
  }

  function waLink(phone, text) {
    const num = String(phone || '').replace(/[^\d]/g, '');
    const intl = num.startsWith('0') ? '20' + num.slice(1) : num;
    return 'https://wa.me/' + intl + '?text=' + encodeURIComponent(text || '');
  }

  function qs(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const STATUS_AR = {
    booked: 'محجوز', waiting: 'مستني', called: 'بيتنادى', done: 'خلص', noshow: 'لم يحضر'
  };

  window.D = {
    rpc, $, showErr, showOk, toast, todayStr, dayLabel, shortTime,
    saveClinic, loadClinic, clearClinic, saveTicket, loadTicket,
    waLink, qs, esc, STATUS_AR
  };
})();
