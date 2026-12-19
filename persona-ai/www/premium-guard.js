/* PersonaAI v30 premium safety gate.
   The Cloudflare Worker code is not in this repo and its expensive FAL
   actions cannot yet be authenticated end-to-end from the client.
   Until the Worker verifies a paid job on every expensive action,
   new premium AI creation and new credit purchases are paused.
   Existing credits, PRO/PRO+ entitlements, restore, library and
   already-created pending jobs are preserved. Free on-device
   creation remains fully available. */
(function () {
  'use strict';
  var WORKER_HOST = 'billowing-shape-1d81.maty-tsoraro.workers.dev';
  var BLOCKED_ACTIONS = {
    analyze_idea: 1,
    generate_background_only: 1,
    generate_animated_reaction: 1,
    create_job: 1,
    check_video: 1
  };
  var NOTICE_HE = 'סצנת ה-AI הפרימיום מושבתת זמנית לשדרוג אבטחה. הקרדיטים וה-PRO שלכם נשמרים, ורכישות חדשות מושבתות עד שהשירות יחזור. היצירה החינמית במכשיר עובדת בלי הגבלה.';
  var NOTICE_EN = 'Premium AI scenes are temporarily paused for a security upgrade. Your credits and PRO are preserved, and new purchases are paused until it returns. Free on-device creation is unlimited.';

  function isEnglish() {
    try {
      var lang = (window.PersonaV11 && window.PersonaV11.getLang && window.PersonaV11.getLang()) ||
        localStorage.getItem('persona_lang_v11') || navigator.language || 'he';
      return String(lang).toLowerCase().indexOf('en') === 0;
    } catch (e) { return false; }
  }
  function notice() { return isEnglish() ? NOTICE_EN : NOTICE_HE; }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (t) {
      t.textContent = msg;
      t.className = 'toast';
      t.style.display = 'block';
      clearTimeout(t._premiumGuardTimer);
      t._premiumGuardTimer = setTimeout(function () { t.style.display = 'none'; }, 5200);
    } else if (window.toast) window.toast(msg, false);
  }

  // Defense in depth inside the new client: no expensive Worker action
  // can be started by any legacy/foreground/background code path.
  // Read/restore/library/pending-job actions remain available so users
  // keep access to balances, entitlements and already-created work.
  if (window.fetch && !window.fetch._personaPremiumGuard) {
    var nativeFetch = window.fetch.bind(window);
    var guardedFetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var body = init && init.body;
        if (url.indexOf(WORKER_HOST) !== -1 && typeof body === 'string') {
          var parsed = JSON.parse(body);
          if (parsed && BLOCKED_ACTIONS[parsed.action]) {
            return Promise.resolve(new Response(JSON.stringify({
              status: 'error',
              code: 'PREMIUM_PAUSED_SECURITY',
              error: notice()
            }), { status: 503, headers: { 'Content-Type': 'application/json' } }));
          }
        }
      } catch (e) { /* malformed bodies fall through to native handling */ }
      return nativeFetch(input, init);
    };
    guardedFetch._personaPremiumGuard = true;
    window.fetch = guardedFetch;
  }

  function pausedPurchase() {
    toast(notice());
    var err = new Error(notice()); err.code = 'PREMIUM_PAUSED_SECURITY'; return Promise.reject(err);
  }
  ['buyRealPack', 'buyPack', 'buyProPack', 'buyProPlusPack', 'buyPackV16'].forEach(function (name) {
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        enumerable: true,
        get: function () { return pausedPurchase; },
        set: function () { /* legacy scripts cannot re-enable purchases in v30 */ }
      });
    } catch (e) {
      try { window[name] = pausedPurchase; } catch (_) {}
    }
  });

  function applyUi() {
    var createBtn = document.getElementById('createBtn');
    if (createBtn) {
      createBtn.disabled = true;
      createBtn.setAttribute('aria-disabled', 'true');
      createBtn.textContent = isEnglish()
        ? '🎬 Premium AI scene — temporarily paused'
        : '🎬 סצנת AI פרימיום — מושבתת זמנית';
      if (!document.getElementById('premiumPausedNotice')) {
        var box = document.createElement('div');
        box.id = 'premiumPausedNotice';
        box.className = 'section-help';
        box.setAttribute('role', 'status');
        box.style.cssText = 'margin-top:10px;padding:12px;border:1px solid rgba(250,204,21,.55);border-radius:14px;background:rgba(250,204,21,.10);line-height:1.55;text-align:center';
        box.textContent = notice();
        createBtn.parentNode.insertBefore(box, createBtn.nextSibling);
      }
    }
    var custom = document.getElementById('customPromptInput');
    if (custom) {
      custom.disabled = true;
      custom.placeholder = isEnglish()
        ? 'Custom premium scenes are temporarily paused'
        : 'סצנות פרימיום אישיות מושבתות זמנית';
    }
    var buyBtn = document.getElementById('buyPackBtn');
    if (buyBtn) {
      buyBtn.disabled = true;
      buyBtn.textContent = isEnglish() ? 'Purchases temporarily paused' : 'הרכישות מושבתות זמנית';
    }
  }

  // Capture phase runs before legacy target handlers.
  document.addEventListener('click', function (ev) {
    var target = ev.target;
    if (!target || !target.closest) return;
    if (target.closest('#createBtn')) {
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      toast(notice());
      return;
    }
    if (target.closest('[data-buy], #buyPackBtn')) {
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      toast(notice());
    }
  }, true);

  window.PersonaPremiumGuard = {
    premiumEnabled: false,
    purchasesEnabled: false,
    reason: 'worker_auth_upgrade_required',
    blockedActions: Object.keys(BLOCKED_ACTIONS),
    notice: notice
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyUi);
  else applyUi();
  setTimeout(applyUi, 700);
  setTimeout(applyUi, 2200);
  setInterval(applyUi, 4000);
})();
