/* PersonaAI Instant — free on-device reaction GIFs.
   No server, no API key, no credits: selfie cutout (MediaPipe, already loaded
   by the app) composited on animated neon scenes, encoded with gifenc
   (already loaded by the app). Self-injects its buttons next to #createBtn. */
(function () {
  'use strict';
  var PLAY_LINK = 'https://play.google.com/store/apps/details?id=com.personaai.app';
  var SIZE = 384, FRAMES = 20, DELAY = 90;

  var THEMES = {
    shock:   { c1: '#1b0b3b', c2: '#7c3aed', emoji: '😱', label: 'מה?!', labelEn: 'What?!', fx: 'stars' },
    laugh:   { c1: '#3b0b2e', c2: '#ec4899', emoji: '😂', label: 'אני מת מצחוק', labelEn: 'I\'m dying laughing', fx: 'confetti' },
    knew:    { c1: '#0b2e3b', c2: '#06b6d4', emoji: '😎', label: 'ידעתי!', labelEn: 'I knew it!', fx: 'confetti' },
    tired:   { c1: '#111827', c2: '#475569', emoji: '😩', label: 'אין לי כוח', labelEn: 'I can\'t anymore', fx: 'zzz' },
    onway:   { c1: '#052e16', c2: '#22c55e', emoji: '🏃', label: 'אני בדרך', labelEn: 'On my way', fx: 'speed' },
    won:     { c1: '#3b2f0b', c2: '#f59e0b', emoji: '🎉', label: 'ניצחנו!', labelEn: 'We won!', fx: 'confetti' },
    meeting: { c1: '#1e1b4b', c2: '#6366f1', emoji: '💼', label: 'עוד ישיבה?!', labelEn: 'Another meeting?!', fx: 'stars' },
    coaster: { c1: '#0c2a4d', c2: '#38bdf8', emoji: '🎢', label: 'למה הסכמתי?', labelEn: 'Why did I agree?', fx: 'speed' },
    birthday:{ c1: '#4a0e2e', c2: '#f472b6', emoji: '🎂', label: 'יום הולדת!', labelEn: 'Birthday!', fx: 'confetti' },
    goal:    { c1: '#052e16', c2: '#16a34a', emoji: '⚽', label: 'גול!', labelEn: 'Goal!', fx: 'confetti' },
    luck:    { c1: '#2e1065', c2: '#a78bfa', emoji: '💪', label: 'בהצלחה!', labelEn: 'Good luck!', fx: 'stars' },
    feelbetter:{ c1: '#3f1d1d', c2: '#fb7185', emoji: '🤒', label: 'תרגיש טוב', labelEn: 'Feel better', fx: 'hearts' },
    shabbat: { c1: '#1c1917', c2: '#d97706', emoji: '🕯', label: 'שבת שלום', labelEn: 'Shabbat Shalom', fx: 'stars' },
    miss:    { c1: '#4c0519', c2: '#e11d48', emoji: '❤', label: 'מתגעגע', labelEn: 'Missing you', fx: 'hearts' },
    thank_you:{ c1: '#422006', c2: '#eab308', emoji: '🙏', label: 'תודה רבה!', labelEn: 'Thank you!', fx: 'hearts' },
    congratulations:{ c1: '#3b0764', c2: '#c084fc', emoji: '🥂', label: 'מזל טוב!', labelEn: 'Congratulations!', fx: 'confetti' },
    happy_new_year:{ c1: '#020617', c2: '#facc15', emoji: '🎆', label: 'שנה טובה!', labelEn: 'Happy New Year!', fx: 'stars' }
  };
  var PACK = ['laugh', 'shock', 'knew', 'won', 'birthday', 'miss'];

  // Full HE/EN for the free module. Language comes from the existing app
  // choice (persona_lang_v11 via PersonaV11.getLang, toggled by the app's
  // HE/EN button); with no saved choice a Hebrew device gets Hebrew and
  // every other device gets English.
  var STRINGS = {
    he: {
      createFree: '⚡ צרו חינם עכשיו (במכשיר, בלי קרדיט)',
      createPack: '🎁 צרו חבילת 6 תגובות חינם',
      help: 'היצירה המהירה קורית במכשיר שלכם: התמונה לא נשלחת לשום שרת. סצנת ה-AI הפרימיום למטה עולה קרדיט אחד.',
      premiumBtn: '🎬 סצנת AI פרימיום (קרדיט אחד)',
      needPhoto: 'קודם מצלמים סלפי או בוחרים תמונה',
      proOnly: 'התבנית הזאת למנויי PRO בלבד',
      creating: '⚡ יוצרים במכשיר...',
      ready: 'מוכן! חינם, בלי קרדיט 🎉',
      readySaveFailed: 'מוכן! (השמירה לספרייה נכשלה)',
      createFailed: 'היצירה המהירה נכשלה, נסו שוב',
      packCreating: '🎁 יוצרים חבילה... ',
      packReady: 'החבילה מוכנה בספרייה: 6 תגובות חינם 🎁',
      packSavedPartial: function (n, total) { return 'נשמרו ' + n + ' מתוך ' + total + ' תגובות בספרייה'; },
      packFailed: 'יצירת החבילה נכשלה',
      packTitle: 'חבילת תגובות',
      resultHelp: 'נוצר חינם במכשיר שלכם, בלי קרדיט. שתפו לוואטסאפ!',
      shareText: 'יצרתי תגובה אישית ב-PersonaAI 😂 נסו גם: ',
      gifSaved: 'ה-GIF נשמר במכשיר',
      noVideo: 'לתגובה המהירה אין וידאו — שמרו את ה-GIF',
      shareFailed: 'השיתוף נכשל, נסו שוב',
      shareTitle: 'שתפו'
    },
    en: {
      createFree: '⚡ Create free now (on-device, no credits)',
      createPack: '🎁 Create a free pack of 6 reactions',
      help: 'Instant creation happens on your device: your photo is never sent to a server. The premium AI scene below costs one credit.',
      premiumBtn: '🎬 Premium AI scene (1 credit)',
      needPhoto: 'Take a selfie or choose a photo first',
      proOnly: 'This template is for PRO members only',
      creating: '⚡ Creating on your device...',
      ready: 'Ready! Free, no credits 🎉',
      readySaveFailed: 'Ready! (saving to your library failed)',
      createFailed: 'Instant creation failed, please try again',
      packCreating: '🎁 Creating your pack... ',
      packReady: 'Your pack is ready in your library: 6 free reactions 🎁',
      packSavedPartial: function (n, total) { return 'Saved ' + n + ' of ' + total + ' reactions to your library'; },
      packFailed: 'Creating the pack failed',
      packTitle: 'Reaction pack',
      resultHelp: 'Created free on your device, no credits. Share it on WhatsApp!',
      shareText: 'I made my own reaction GIF with PersonaAI 😂 Try it too: ',
      gifSaved: 'GIF saved to your device',
      noVideo: 'Instant reactions have no video — save the GIF',
      shareFailed: 'Sharing failed, please try again',
      shareTitle: 'Share'
    }
  };
  function getLang() {
    var savedReadable = false;
    try {
      var saved = localStorage.getItem('persona_lang_v11');
      savedReadable = true;
      if (saved === 'he' || saved === 'en') return saved;
    } catch (e) {}
    // PersonaV11.getLang falls back to 'he' when localStorage throws, so
    // only trust it when storage was readable; otherwise the device
    // language below decides (non-Hebrew device must still get English).
    if (savedReadable) {
      try {
        if (window.PersonaV11 && window.PersonaV11.getLang) {
          var v = window.PersonaV11.getLang();
          if (v === 'he' || v === 'en') return v;
        }
      } catch (e) {}
    }
    try {
      var nav = (navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
      return nav.indexOf('he') === 0 ? 'he' : 'en';
    } catch (e) { return 'en'; }
  }
  function t(key) {
    var lang = getLang();
    return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
  }
  function themeLabel(theme) {
    if (!theme) return '';
    return getLang() === 'en' ? (theme.labelEn || theme.label) : theme.label;
  }

  function $(id) { return document.getElementById(id); }
  function toast(msg, err) {
    var t = $('toast');
    if (!t) { alert(msg); return; }
    t.setAttribute('dir', getLang() === 'en' ? 'ltr' : 'rtl');
    t.textContent = msg; t.className = 'toast' + (err ? ' error' : ''); t.style.display = 'block';
    clearTimeout(t._instantTimer); t._instantTimer = setTimeout(function () { t.style.display = 'none'; }, 3200);
  }
  function activeReactionId() {
    var b = document.querySelector('.reaction.active');
    return b ? b.getAttribute('data-template-id') : null;
  }
  function hasPhoto() {
    var c = $('canvas');
    return c && !c.classList.contains('hide');
  }

  // Deterministic pseudo-random so every frame's particles are stable.
  function rand(seed) { var x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); }

  function drawFx(ctx, fx, t) {
    var i, x, y, s;
    for (i = 0; i < 42; i++) {
      var speed = 0.25 + rand(i + 7) * 0.75;
      x = rand(i + 1) * SIZE;
      y = ((rand(i + 2) + t * speed) % 1) * SIZE;
      s = 3 + rand(i + 3) * 7;
      ctx.save(); ctx.globalAlpha = 0.55 + rand(i + 4) * 0.45;
      if (fx === 'confetti') {
        ctx.fillStyle = ['#facc15', '#ec4899', '#22d3ee', '#a3e635', '#fff'][i % 5];
        ctx.translate(x, y); ctx.rotate(t * 6 + i);
        ctx.fillRect(-s / 2, -s / 4, s, s / 2);
      } else if (fx === 'hearts') {
        ctx.font = s * 2.4 + 'px serif'; ctx.fillText('❤', x, y);
      } else if (fx === 'zzz') {
        ctx.fillStyle = '#cbd5e1'; ctx.font = '900 ' + (10 + s * 2) + 'px Heebo, Arial';
        ctx.fillText('Z', x, y);
      } else if (fx === 'speed') {
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 34 - s * 4, y); ctx.stroke();
      } else {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, s / 2.4, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawFrame(ctx, person, theme, t) {
    var g = ctx.createLinearGradient(0, 0, SIZE, SIZE);
    g.addColorStop(0, theme.c1); g.addColorStop(1, theme.c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, SIZE, SIZE);
    // neon ring
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5;
    ctx.shadowColor = theme.c2; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(SIZE / 2, SIZE / 2 - 18, 128 + Math.sin(t * Math.PI * 2) * 5, 0, 7); ctx.stroke();
    ctx.restore();
    drawFx(ctx, theme.fx, t);
    // person: bounce + tilt + pop-in
    var pop = Math.min(1, t * 5);
    var scale = (0.86 + 0.14 * pop) * (1 + Math.sin(t * Math.PI * 4) * 0.035);
    var w = SIZE * 0.92 * scale, h = w;
    ctx.save();
    ctx.translate(SIZE / 2, SIZE / 2 - 14 + Math.sin(t * Math.PI * 4) * 7);
    ctx.rotate(Math.sin(t * Math.PI * 2) * 0.045);
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    ctx.drawImage(person, -w / 2, -h / 2, w, h);
    ctx.restore();
    // floating emoji
    ctx.save();
    ctx.font = '54px serif'; ctx.textAlign = 'center';
    ctx.fillText(theme.emoji, SIZE - 52, 66 + Math.sin(t * Math.PI * 4) * 8);
    ctx.restore();
    // caption pill
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var caption = themeLabel(theme), captionSize = 40;
    ctx.font = '900 ' + captionSize + 'px Heebo, Arial';
    while (captionSize > 22 && ctx.measureText(caption).width > SIZE - 80) {
      captionSize -= 2; ctx.font = '900 ' + captionSize + 'px Heebo, Arial';
    }
    var tw = Math.min(SIZE - 36, ctx.measureText(caption).width + 44);
    ctx.fillStyle = 'rgba(0,0,0,.62)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect((SIZE - tw) / 2, SIZE - 72, tw, 56, 28);
    else ctx.rect((SIZE - tw) / 2, SIZE - 72, tw, 56);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(caption, SIZE / 2, SIZE - 43, SIZE - 56);
    ctx.font = '700 15px Heebo, Arial'; ctx.globalAlpha = 0.85;
    ctx.fillText('PersonaAI', 52, 26);
    ctx.restore();
  }

  function cutout() {
    return new Promise(function (resolve) {
      var live = $('canvas');
      var src = document.createElement('canvas'); src.width = src.height = 768;
      src.getContext('2d').drawImage(live, 0, 0, 768, 768);
      var fallback = function () {
        var c = document.createElement('canvas'); c.width = c.height = 768;
        var x = c.getContext('2d');
        x.beginPath(); x.arc(384, 384, 360, 0, 7); x.clip();
        x.drawImage(src, 0, 0, 768, 768);
        resolve(c);
      };
      if (!window.SelfieSegmentation) return fallback();
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; fallback(); } }, 9000);
      try {
        var seg = new window.SelfieSegmentation({
          locateFile: function (f) { return 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/' + f; }
        });
        seg.setOptions({ modelSelection: 1 });
        seg.onResults(function (r) {
          if (done || !r.segmentationMask) return;
          done = true; clearTimeout(timer);
          var c = document.createElement('canvas'); c.width = c.height = 768;
          var x = c.getContext('2d');
          x.drawImage(src, 0, 0, 768, 768);
          x.globalCompositeOperation = 'destination-in';
          x.filter = 'blur(1px)';
          x.drawImage(r.segmentationMask, 0, 0, 768, 768);
          resolve(c);
        });
        seg.send({ image: src }).catch(function () { if (!done) { done = true; clearTimeout(timer); fallback(); } });
      } catch (e) { clearTimeout(timer); fallback(); }
    });
  }

  function encodeGif(person, theme) {
    var ready = window.__gifencReady || Promise.reject(new Error('gifenc missing'));
    var timeout = new Promise(function (_, rej) { setTimeout(function () { rej(new Error('encode timeout')); }, 45000); });
    return Promise.race([ready, timeout]).then(function (lib) {
      var encoder = lib.GIFEncoder();
      var canvas = document.createElement('canvas');
      canvas.width = canvas.height = SIZE;
      var ctx = canvas.getContext('2d', { willReadFrequently: true });
      for (var i = 0; i < FRAMES; i++) {
        drawFrame(ctx, person, theme, i / FRAMES);
        var rgba = ctx.getImageData(0, 0, SIZE, SIZE).data;
        var palette = lib.quantize(rgba, 128);
        var indexed = lib.applyPalette(rgba, palette);
        encoder.writeFrame(indexed, SIZE, SIZE, { palette: palette, delay: DELAY, repeat: i === 0 ? 0 : undefined });
      }
      encoder.finish();
      return new Blob([encoder.bytes()], { type: 'image/gif' });
    });
  }

  function saveToLibrary(blob, title) {
    return new Promise(function (resolve) {
      var settled = false;
      var finish = function (v) { if (!settled) { settled = true; resolve(v); } };
      setTimeout(function () { finish(false); }, 4000);
      try {
        var req = indexedDB.open('personaai_library_v1', 1);
        req.onupgradeneeded = function () { req.result.createObjectStore('reactions', { keyPath: 'id' }); };
        req.onsuccess = function () {
          try {
          var db = req.result;
          var tx = db.transaction('reactions', 'readwrite');
          tx.objectStore('reactions').put({
            id: 'instant_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            title: title, createdAt: Date.now(), gif: blob, video: null
          });
          tx.oncomplete = function () { db.close(); finish(true); };
          tx.onabort = function () { db.close(); finish(false); };
          tx.onerror = function () { db.close(); finish(false); };
          } catch (e) { finish(false); }
        };
        req.onerror = function () { finish(false); };
        req.onblocked = function () { finish(false); };
      } catch (e) { finish(false); }
    });
  }

  function showResult(blob, label) {
    if (window.__personaInstant && window.__personaInstant.url) {
      try { URL.revokeObjectURL(window.__personaInstant.url); } catch (e) {}
    }
    var url = URL.createObjectURL(blob);
    var qb = document.querySelector('.quality-box'); if (qb) qb.style.display = 'none';
    var rb = $('reportBtn'); if (rb) { rb.style.display = ''; if (window.PersonaReport) window.PersonaReport.applyLang(); } // AI content must stay reportable on the free result too
    var sv = $('saveVideoBtn'); if (sv) sv.disabled = true;
    var sb = $('saveBtn'); if (sb) sb.disabled = false;
    var img = $('gifPreview'), vid = $('videoPreview');
    if (img) { img.src = url; img.classList.remove('hide'); }
    if (vid) vid.classList.add('hide');
    window.__personaInstant = { blob: blob, url: url, label: label };
    var result = $('result');
    if (result) { result.classList.add('show'); try { result.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
    var help = $('resultHelp');
    if (help) { help.setAttribute('dir', getLang() === 'en' ? 'ltr' : 'rtl'); help.textContent = t('resultHelp'); }
  }

  function shareBlob(blob, label) {
    var text = t('shareText') + PLAY_LINK;
    if (window.PersonaNativeShare && window.PersonaNativeShare.shareBlob) {
      return Promise.resolve()
        .then(function () { return window.PersonaNativeShare.shareBlob(blob, 'instant', 'gif', text, t('shareTitle')); })
        .catch(function () { return shareFallback(blob, text); });
    }
    return shareFallback(blob, text);
  }
  function shareFallback(blob, text) {
    var file = new File([blob], 'PersonaAI.gif', { type: 'image/gif' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ title: 'PersonaAI', text: text, files: [file] });
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'PersonaAI.gif'; a.click();
    toast(t('gifSaved'));
    return Promise.resolve();
  }

  var busy = false;
  function createInstant(id) {
    if (busy) return Promise.resolve();
    if (!hasPhoto()) { toast(t('needPhoto'), true); return Promise.resolve(); }
    var rid = id || activeReactionId();
    var PRO_IDS = { thank_you: 1, congratulations: 1, happy_new_year: 1 };
    var hasPro = false;
    try {
      hasPro = !!((window.PersonaV11 && (window.PersonaV11.isPro || window.PersonaV11.isProPlus)) ||
        (window.PersonaV16 && ((window.PersonaV16.isPro && window.PersonaV16.isPro()) || (window.PersonaV16.isProPlus && window.PersonaV16.isProPlus()))) ||
        (window.PersonaBilling && ((window.PersonaBilling.isPro && window.PersonaBilling.isPro()) || (window.PersonaBilling.isProPlus && window.PersonaBilling.isProPlus()))) ||
        localStorage.getItem('persona_is_pro') === '1' || localStorage.getItem('persona_is_pro_plus') === '1' ||
        localStorage.getItem('personaai_is_pro') === '1' || localStorage.getItem('personaai_is_pro_plus') === '1');
    } catch (e) {}
    if (Object.prototype.hasOwnProperty.call(PRO_IDS, rid) && !hasPro) {
      toast(t('proOnly'), true);
      var pw = $('paywall'); if (pw) pw.classList.add('show');
      return Promise.resolve();
    }
    var theme = Object.prototype.hasOwnProperty.call(THEMES, rid) ? THEMES[rid] : THEMES.laugh;
    busy = true;
    var btn = $('instantBtn');
    if (btn) { btn.disabled = true; btn.textContent = t('creating'); }
    return cutout().then(function (person) {
      return encodeGif(person, theme);
    }).then(function (blob) {
      showResult(blob, themeLabel(theme));
      return saveToLibrary(blob, themeLabel(theme)).then(function (saved) { blob._saved = saved; return blob; });
    }).then(function (blob) {
      toast(blob._saved ? t('ready') : t('readySaveFailed'));
      return blob;
    }).catch(function (e) {
      toast(t('createFailed'), true);
    }).finally(function () {
      busy = false;
      if (btn) { btn.disabled = false; btn.textContent = t('createFree'); }
    });
  }

  function createPack() {
    if (busy) return;
    if (!hasPhoto()) { toast(t('needPhoto'), true); return; }
    busy = true;
    var savedCount = 0;
    var btn = $('instantPackBtn');
    if (btn) btn.disabled = true;
    cutout().then(function (person) {
      var chain = Promise.resolve(), last = null;
      PACK.forEach(function (id, i) {
        chain = chain.then(function () {
          if (btn) btn.textContent = t('packCreating') + (i + 1) + '/' + PACK.length;
          return encodeGif(person, THEMES[id]).then(function (blob) {
            last = blob;
            return saveToLibrary(blob, themeLabel(THEMES[id])).then(function (ok) { if (ok) savedCount++; });
          });
        });
      });
      return chain.then(function () { return last; });
    }).then(function (blob) {
      if (blob) showResult(blob, t('packTitle'));
      toast(savedCount === PACK.length ? t('packReady') : t('packSavedPartial')(savedCount, PACK.length));
    }).catch(function () { toast(t('packFailed'), true); })
    .finally(function () {
      busy = false;
      if (btn) { btn.disabled = false; btn.textContent = t('createPack'); }
    });
  }

  function inject() {
    var createBtn = $('createBtn');
    if (!createBtn || $('instantBtn')) return;
    var wrap = document.createElement('div');
    wrap.id = 'instantWrap';
    wrap.setAttribute('dir', getLang() === 'en' ? 'ltr' : 'rtl');
    wrap.style.cssText = 'display:grid;gap:10px;margin-top:12px';
    wrap.innerHTML =
      '<button id="instantBtn" class="btn btn-green btn-wide" style="font-size:18px;padding:16px"></button>' +
      '<button id="instantPackBtn" class="btn btn-wide"></button>' +
      '<div class="section-help" style="text-align:center"></div>';
    wrap.querySelector('#instantBtn').textContent = t('createFree');
    wrap.querySelector('#instantPackBtn').textContent = t('createPack');
    wrap.querySelector('.section-help').textContent = t('help');
    createBtn.parentNode.insertBefore(wrap, createBtn);
    createBtn.setAttribute('dir', getLang() === 'en' ? 'ltr' : 'rtl');
    createBtn.textContent = t('premiumBtn');
    // index.html handlers (select reaction / custom idea / another /
    // premium finish) reset #createBtn to a Hebrew generic label, which
    // would erase the localized premium label and its 1-credit note in
    // the normal flow. Restore it, but never clobber the creating state.
    if (typeof MutationObserver !== 'undefined' && !(createBtn.dataset && createBtn.dataset.instantPremiumGuard)) {
      if (createBtn.dataset) createBtn.dataset.instantPremiumGuard = '1';
      new MutationObserver(function () {
        var label = t('premiumBtn');
        var current = createBtn.textContent || '';
        if (current !== label && current.indexOf('⏳') !== 0) createBtn.textContent = label;
      }).observe(createBtn, { childList: true, characterData: true, subtree: true });
    }
    ['retakeBtn', 'anotherBtn', 'createBtn'].forEach(function (id) {
      var el = $(id);
      if (el && !(el.dataset && el.dataset.instantCleanup)) {
        if (el.dataset) el.dataset.instantCleanup = '1';
        el.addEventListener('click', function () {
          window.__personaInstant = null;
          var qb = document.querySelector('.quality-box'); if (qb) qb.style.display = '';
          var rb = $('reportBtn'); if (rb) rb.style.display = '';
          var sv = $('saveVideoBtn'); if (sv) sv.disabled = false;
        });
      }
    });
    $('instantBtn').addEventListener('click', function () { createInstant(); });
    $('instantPackBtn').addEventListener('click', createPack);
    // Save buttons: serve the instant blob, never a stale premium file.
    [['saveBtn', false], ['saveVideoBtn', true]].forEach(function (pair) {
      var el = $(pair[0]);
      if (!el || (el.dataset && el.dataset.instantSave)) return;
      if (el.dataset) el.dataset.instantSave = '1';
      el.addEventListener('click', function (ev) {
        var inst = window.__personaInstant;
        var img = $('gifPreview');
        if (inst && img && img.src === inst.url && !img.classList.contains('hide')) {
          ev.stopImmediatePropagation(); ev.preventDefault();
          if (pair[1]) { toast(t('noVideo'), true); return; }
          var a = document.createElement('a');
          a.href = inst.url; a.download = 'PersonaAI.gif';
          document.body.appendChild(a); a.click(); a.remove();
          toast(t('gifSaved'));
        }
      }, true);
    });
    // Share button: prefer the instant result when it is the one on screen.
    var shareBtn = $('shareBtn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function (ev) {
        var inst = window.__personaInstant;
        var img = $('gifPreview');
        if (inst && img && img.src === inst.url && !img.classList.contains('hide')) {
          ev.stopImmediatePropagation(); ev.preventDefault();
          shareBlob(inst.blob, inst.label).catch(function () { toast(t('shareFailed'), true); });
        }
      }, true);
    }
  }

  window.PersonaInstant = { create: createInstant, pack: createPack, THEMES: THEMES, PACK: PACK, PLAY_LINK: PLAY_LINK, getLang: getLang, strings: STRINGS, themeLabel: themeLabel };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
  setTimeout(inject, 600);
})();
