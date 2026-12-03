(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var player = $('player'), fx = $('fx');
  var DATA = null, story = null, page = 0, raf = 0, stopAt = 0;
  var SPEEDS = [
    { rate: 0.7, label: '🐢 Chậm' },
    { rate: 1.0, label: '🚶 Vừa' },
    { rate: 1.25, label: '🐇 Nhanh' }
  ];
  var AVATARS = ['🐱', '🐶', '🐰', '🐻', '🦊', '🐼', '🐸', '🦁', '🐥', '🦄'];
  var speedIdx = load('speed', 1);
  var showVi = false;
  var homeTab = load('tab', 'story'), levelFilter = 0;

  // ---------- storage (safe on private mode) ----------
  function load(k, d) { try { var v = localStorage.getItem('bd_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('bd_' + k, JSON.stringify(v)); } catch (e) {} }
  function del(k) { try { localStorage.removeItem('bd_' + k); } catch (e) {} }

  // ---------- child profiles: every child has separate data ----------
  // bd_profiles = [{id, name, avatar}], bd_pid = current id
  // bd_p_<id>_stars    {storyId_page: best stars ever}
  // bd_p_<id>_history  [{t, s, p, st, miss:[wordIdx]}]  every 🎤 attempt
  // bd_p_<id>_sessions {storyId: [{id, start, last, page, pages:{p:stars}, done, end, total}]}
  // bd_p_<id>_voice    'female' | 'male'
  var profiles = load('profiles', null);
  if (!profiles) {
    profiles = [{ id: 'p1', name: 'Bé', avatar: '🐱' }];
    save('profiles', profiles);
    // migrate data from the first version (no profiles)
    ['stars', 'history', 'voice'].forEach(function (k) {
      var v = load(k, null); if (v !== null) { save('p_p1_' + k, v); del(k); }
    });
    del('finished');
  }
  var pid = load('pid', profiles[0].id);
  if (!profileById(pid)) pid = profiles[0].id;
  var D, voice;
  function pk(k) { return 'p_' + pid + '_' + k; }
  function loadProfile() {
    D = { stars: load(pk('stars'), {}), history: load(pk('history'), []), sessions: load(pk('sessions'), {}) };
    voice = load(pk('voice'), 'female');
  }
  function saveD(k) { save(pk(k), D[k]); }
  function profileById(id) { for (var i = 0; i < profiles.length; i++) if (profiles[i].id === id) return profiles[i]; return null; }
  function me() { return profileById(pid); }
  loadProfile();

  // ---------- boot ----------
  fetch('stories.json').then(function (r) { return r.json(); }).then(function (d) { DATA = d; renderHome(); });
  if ('serviceWorker' in navigator) {
    // reload once when a new version takes over, so the child never stays on an old build
    var hadController = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      reg.update();
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update(); });
    }).catch(function () {});
  }

  function storyById(id) {
    for (var i = 0; i < DATA.stories.length; i++) if (DATA.stories[i].id === id) return DATA.stories[i];
    return null;
  }
  function levelBadge(s) { return s.type === 'talk' ? '<span class="lv lv' + s.level + '">' + DATA.levels[s.level].label + '</span>' : ''; }

  // ---------- reading sessions (lượt đọc) ----------
  var sess = null; // current session object (lives inside D.sessions[story.id])
  function sessionsOf(sid) { return D.sessions[sid] || []; }
  function openSession(s) { var l = sessionsOf(s.id); var x = l[l.length - 1]; return x && !x.done ? x : null; }
  function bestSession(s) {
    var best = null;
    sessionsOf(s.id).forEach(function (x) { if (x.done && (!best || x.total > best.total)) best = x; });
    return best;
  }
  function sessTotal(x) { var t = 0; Object.keys(x.pages).forEach(function (k) { t += x.pages[k]; }); return t; }
  function newSession(s) {
    var x = { id: Date.now(), start: Date.now(), last: Date.now(), page: 0, pages: {}, done: false };
    (D.sessions[s.id] = D.sessions[s.id] || []).push(x);
    if (D.sessions[s.id].length > 50) D.sessions[s.id] = D.sessions[s.id].slice(-50);
    saveD('sessions');
    return x;
  }
  function touchSession() { if (!sess) return; sess.page = page; sess.last = Date.now(); saveD('sessions'); }

  // ---------- home ----------
  function renderHome() {
    if ($('ver')) $('ver').textContent = window.APP_VERSION || '';
    $('meBtn') && ($('meBtn').innerHTML = me().avatar + ' ' + esc(me().name));
    document.querySelectorAll('.vbtn').forEach(function (b) {
      b.classList.toggle('on', b.dataset.voice === voice);
      b.onclick = function () { setVoice(b.dataset.voice); renderHome(); playFx('good'); };
    });
    document.querySelectorAll('.tab').forEach(function (b) {
      b.classList.toggle('on', b.dataset.tab === homeTab);
      b.onclick = function () { homeTab = b.dataset.tab; save('tab', homeTab); renderHome(); };
    });
    var lv = $('levels');
    lv.classList.toggle('hidden', homeTab !== 'talk');
    if (homeTab === 'talk') {
      var h = '<button class="lvbtn' + (levelFilter === 0 ? ' on' : '') + '" data-l="0">Tất cả</button>';
      Object.keys(DATA.levels).forEach(function (k) {
        h += '<button class="lvbtn lv' + k + (levelFilter === +k ? ' on' : '') + '" data-l="' + k + '">' + DATA.levels[k].label + '<small>' + DATA.levels[k].desc + '</small></button>';
      });
      lv.innerHTML = h;
      lv.querySelectorAll('.lvbtn').forEach(function (b) { b.onclick = function () { levelFilter = +b.dataset.l; renderHome(); }; });
    }

    var html = '';
    DATA.stories.forEach(function (s, i) {
      if ((s.type || 'story') !== homeTab) return;
      if (homeTab === 'talk' && levelFilter && s.level !== levelFilter) return;
      html += '<button class="book" data-i="' + i + '" style="--c:' + s.color + '">' +
        '<span class="cover">' + Scenes.render(s.pages[0].scene) + '</span>' +
        '<span class="info"><span class="t">' + s.title + ' ' + levelBadge(s) + '</span><span class="s">' + s.titleVi + '</span>' +
        '<span class="stars">' + cardStatus(s) + '</span></span></button>';
    });
    $('shelf').innerHTML = html;
    document.querySelectorAll('#shelf .book').forEach(function (b) {
      b.onclick = function () { openStory(DATA.stories[+b.dataset.i]); };
    });
  }
  function cardStatus(s) {
    var open = openSession(s), best = bestSession(s), max = s.pages.length * 3;
    var parts = [];
    if (best) parts.push('🏆 ' + best.total + '/' + max + ' ⭐');
    if (open && (open.page > 0 || sessTotal(open) > 0)) parts.push('<span class="doing">📖 Đọc dở trang ' + (open.page + 1) + '/' + s.pages.length + '</span>');
    return parts.length ? parts.join(' · ') : '✨ Truyện mới';
  }
  function setVoice(v) { voice = v; save(pk('voice'), v); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
    window.scrollTo(0, 0);
  }

  // ---------- modal (resume / profiles) ----------
  function modal(html) {
    var m = $('modal');
    if (!m) { m = document.createElement('div'); m.id = 'modal'; m.className = 'modal'; document.body.appendChild(m); }
    m.innerHTML = '<div class="sheet">' + html + '</div>';
    m.classList.remove('hidden');
    m.onclick = function (e) { if (e.target === m) closeModal(); };
    return m;
  }
  function closeModal() { var m = $('modal'); if (m) m.classList.add('hidden'); }
  function parentGate(cb) {
    var a = 3 + Math.floor(Math.random() * 5), b = 2 + Math.floor(Math.random() * 6);
    var ans = prompt('Dành cho bố mẹ: ' + a + ' × ' + b + ' = ?');
    if (ans !== null && +ans === a * b) cb();
  }

  // ---------- profiles screen ----------
  function openProfiles() {
    var h = '<h2>Ai đang học nào? 👋</h2><div class="kids">';
    profiles.forEach(function (p) {
      h += '<button class="kid' + (p.id === pid ? ' on' : '') + '" data-id="' + p.id + '"><span class="av">' + p.avatar + '</span>' + esc(p.name) + '</button>';
    });
    h += '<button class="kid add" id="kidAdd"><span class="av">➕</span>Thêm bé</button></div>' +
      '<div class="sheet-foot"><button class="linkbtn" id="kidEdit">✏️ Sửa / xoá (bố mẹ)</button><button class="pill" id="kidClose">Đóng</button></div>';
    var m = modal(h);
    m.querySelectorAll('.kid[data-id]').forEach(function (b) {
      b.onclick = function () { pid = b.dataset.id; save('pid', pid); loadProfile(); closeModal(); renderHome(); };
    });
    $('kidAdd').onclick = function () { editProfile(null); };
    $('kidEdit').onclick = function () { parentGate(function () { editProfile(me()); }); };
    $('kidClose').onclick = closeModal;
  }
  function editProfile(p) {
    var isNew = !p, av = p ? p.avatar : AVATARS[profiles.length % AVATARS.length];
    var h = '<h2>' + (isNew ? 'Thêm bé mới' : 'Sửa hồ sơ') + '</h2>' +
      '<input id="kidName" class="namein" maxlength="12" placeholder="Tên bé" value="' + (p ? esc(p.name) : '') + '">' +
      '<div class="avs">' + AVATARS.map(function (a) { return '<button class="avb' + (a === av ? ' on' : '') + '">' + a + '</button>'; }).join('') + '</div>' +
      '<div class="sheet-foot">' + (!isNew && profiles.length > 1 ? '<button class="linkbtn danger" id="kidDel">🗑️ Xoá hồ sơ này</button>' : '<span></span>') +
      '<button class="pill on" id="kidSave">Lưu</button></div>';
    var m = modal(h);
    m.querySelectorAll('.avb').forEach(function (b) {
      b.onclick = function () { av = b.textContent; m.querySelectorAll('.avb').forEach(function (x) { x.classList.toggle('on', x === b); }); };
    });
    $('kidSave').onclick = function () {
      var name = $('kidName').value.trim() || 'Bé';
      if (isNew) { p = { id: 'p' + Date.now(), name: name, avatar: av }; profiles.push(p); pid = p.id; save('pid', pid); loadProfile(); }
      else { p.name = name; p.avatar = av; }
      save('profiles', profiles); closeModal(); renderHome();
    };
    var d = $('kidDel');
    if (d) d.onclick = function () {
      if (!confirm('Xoá hồ sơ "' + p.name + '" và toàn bộ sao, lịch sử của bé?')) return;
      ['stars', 'history', 'sessions', 'voice'].forEach(function (k) { del('p_' + p.id + '_' + k); });
      profiles = profiles.filter(function (x) { return x.id !== p.id; });
      pid = profiles[0].id; save('profiles', profiles); save('pid', pid); loadProfile(); closeModal(); renderHome();
    };
  }

  // ---------- "Bé đã đọc" (reading log) ----------
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function fmtTime(t) {
    var d = new Date(t), now = new Date();
    var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (dayKey(t) === dayKey(now)) return 'Hôm nay ' + hm;
    if (dayKey(t) === dayKey(now.getTime() - 864e5)) return 'Hôm qua ' + hm;
    return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + hm;
  }
  function activeDays() {
    var days = {};
    D.history.forEach(function (h) { days[dayKey(h.t)] = 1; });
    Object.keys(D.sessions).forEach(function (k) { D.sessions[k].forEach(function (x) { days[dayKey(x.last)] = 1; }); });
    return days;
  }
  function streak(days) {
    var n = 0, t = Date.now();
    if (!days[dayKey(t)]) t -= 864e5;
    while (days[dayKey(t)]) { n++; t -= 864e5; }
    return n;
  }

  function renderLog() {
    var totalStars = 0, doneCount = 0, days = activeDays();
    Object.keys(D.stars).forEach(function (k) { totalStars += D.stars[k]; });
    Object.keys(D.sessions).forEach(function (k) { D.sessions[k].forEach(function (x) { if (x.done) doneCount++; }); });

    var html = '<div class="who">' + me().avatar + ' <b>' + esc(me().name) + '</b></div><div class="stats">' +
      stat('⭐', totalStars, 'sao cao nhất') + stat('✅', doneCount, 'lượt đọc xong') +
      stat('📅', Object.keys(days).length, 'ngày đã học') + stat('🔥', streak(days), 'ngày liên tiếp') + '</div>';

    var touched = DATA.stories.filter(function (s) { return sessionsOf(s.id).length; });
    touched.sort(function (a, b) { return lastOf(b) - lastOf(a); });
    html += '<h2>📚 Truyện & bài thuyết trình đã đọc</h2>';
    if (!touched.length) html += '<p class="empty">Bé chưa đọc truyện nào. Chọn một truyện và bấm 🎤 để bắt đầu nhé!</p>';
    touched.forEach(function (s) {
      var list = sessionsOf(s.id), max = s.pages.length * 3, best = bestSession(s), open = openSession(s);
      var done = list.filter(function (x) { return x.done; }).length;
      var status = open && (open.page > 0 || sessTotal(open) > 0)
        ? '<span class="badge doing">📖 Đang đọc dở · trang ' + (open.page + 1) + '/' + s.pages.length + '</span>'
        : (done ? '<span class="badge ok">✅ Đã đọc xong</span>' : '<span class="badge">Mới mở</span>');
      var pct = best ? Math.round(best.total / max * 100) : 0;
      html += '<div class="logcard" style="--c:' + s.color + '">' +
        '<button class="logrow" data-id="' + s.id + '"><span class="thumb">' + Scenes.render(s.pages[0].scene) + '</span>' +
        '<span class="lr"><b>' + s.title + '</b> ' + levelBadge(s) + '<br><small>' + s.titleVi + '</small><br>' + status + '</span><span class="go">▶</span></button>' +
        '<div class="best"><span>🏆 Cao nhất: <b>' + (best ? best.total + '/' + max + ' ⭐' : 'chưa có') + '</b></span>' +
        '<span>Đọc xong <b>' + done + '</b> lượt</span></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<details><summary>Xem các lượt đọc (' + list.length + ')</summary><ol class="sess">' +
        list.slice().reverse().slice(0, 10).map(function (x) {
          var t = x.done ? x.total : sessTotal(x);
          return '<li><span>' + fmtTime(x.last) + '</span><span>' + (x.done ? '✅ Xong' : '📖 Dở trang ' + (x.page + 1)) + '</span><b>' + t + '/' + max + ' ⭐' +
            (best && x.id === best.id ? ' 🏆' : '') + '</b></li>';
        }).join('') + '</ol></details></div>';
    });

    // words to practice
    var need = {}, order = [];
    D.history.forEach(function (h) {
      var s = storyById(h.s); if (!s || !s.pages[h.p]) return;
      s.pages[h.p].timings[voice].forEach(function (w, i) {
        var key = h.s + '|' + h.p + '|' + i;
        if (h.miss.indexOf(i) >= 0) { if (!need[key]) order.push(key); need[key] = { s: h.s, p: h.p, i: i, w: w.w.replace(/[^A-Za-z'-]/g, '') }; }
        else delete need[key];
      });
    });
    var chips = order.filter(function (k) { return need[k]; }).slice(-12);
    if (chips.length) {
      html += '<h2>🎯 Từ cần luyện thêm</h2><p class="hint">Bấm vào từ để nghe cô đọc</p><div class="chips">' +
        chips.map(function (k) { var n = need[k]; return '<button class="chip" data-s="' + n.s + '" data-p="' + n.p + '" data-i="' + n.i + '">🔈 ' + n.w + '</button>'; }).join('') + '</div>';
    }
    if (D.history.length || touched.length) html += '<button id="btnClear" class="clear">🗑️ Xoá lịch sử của ' + esc(me().name) + ' (bố mẹ)</button>';
    $('logBody').innerHTML = html;

    document.querySelectorAll('#logBody .logrow').forEach(function (b) {
      b.onclick = function () { openStory(storyById(b.dataset.id)); };
    });
    document.querySelectorAll('#logBody .chip').forEach(function (b) {
      b.onclick = function () { playClip(storyById(b.dataset.s), +b.dataset.p, +b.dataset.i); };
    });
    var clr = $('btnClear');
    if (clr) clr.onclick = function () {
      parentGate(function () {
        D = { stars: {}, history: [], sessions: {} };
        saveD('stars'); saveD('history'); saveD('sessions');
        renderLog();
      });
    };
  }
  function lastOf(s) { var l = sessionsOf(s.id); return l.length ? l[l.length - 1].last : 0; }
  function stat(icon, n, label) { return '<div class="stat"><span>' + icon + '</span><b>' + n + '</b><small>' + label + '</small></div>'; }

  function playClip(s, p, i) {
    var w = s.pages[p].timings[voice][i];
    player.setAttribute('src', 'audio/' + s.id + '/' + voice + '/p' + (p + 1) + '.mp3');
    var go = function () {
      player.currentTime = Math.max(0, w.s - 0.05); player.playbackRate = 0.85;
      var pr = player.play(); if (pr && pr.catch) pr.catch(function () {});
      var stop = function () { if (player.currentTime >= w.e + 0.12) player.pause(); else requestAnimationFrame(stop); };
      requestAnimationFrame(stop);
    };
    if (player.readyState >= 1) go(); else player.addEventListener('loadedmetadata', go, { once: true });
  }

  // ---------- reader ----------
  function openStory(s) {
    var open = openSession(s);
    if (open && (open.page > 0 || sessTotal(open) > 0)) {
      var m = modal('<div class="resume-cover">' + Scenes.render(s.pages[open.page].scene) + '</div>' +
        '<h2>' + s.title + '</h2><p>Lần trước bé đọc đến <b>trang ' + (open.page + 1) + '/' + s.pages.length + '</b> (' + sessTotal(open) + ' ⭐)</p>' +
        '<div class="sheet-btns"><button class="big listen" id="rsGo">▶<span>Đọc tiếp</span></button>' +
        '<button class="big readit" id="rsNew">🔁<span>Đọc từ đầu</span></button></div>');
      $('rsGo').onclick = function () { closeModal(); startReading(s, open, open.page); };
      $('rsNew').onclick = function () {
        // the unfinished one stays in history as "đọc dở"; start a fresh lượt
        open.abandoned = true; saveD('sessions');
        closeModal(); startReading(s, newSession(s), 0);
      };
      return;
    }
    startReading(s, open || newSession(s), 0);
  }
  function startReading(s, x, p) { story = s; sess = x; page = p; show('reader'); renderPage(true); }

  function words() { return story.pages[page].timings[voice]; }

  function renderPage(autoplay) {
    stopAll();
    var p = story.pages[page], ws = words();
    $('scene').innerHTML = Scenes.render(p.scene);
    $('text').innerHTML = ws.map(function (w, i) { return '<span class="w" data-i="' + i + '">' + w.w + '</span>'; }).join(' ');
    $('text').className = 'text' + (ws.length > 12 ? ' xlong' : ws.length > 7 ? ' long' : '');
    $('vi').textContent = p.vi;
    $('vi').classList.toggle('hidden', !showVi);
    $('btnVi').classList.toggle('on', showVi);
    $('btnSpeed').innerHTML = SPEEDS[speedIdx].label.replace(' ', ' <span class="lbl">') + '</span>';
    $('btnVoice').innerHTML = voice === 'female' ? '👩 <span class="lbl">Cô</span>' : '👨 <span class="lbl">Thầy</span>';
    $('result').classList.add('hidden');
    $('dots').innerHTML = story.pages.map(function (_, i) {
      var st = sess && sess.pages[i];
      return '<i class="' + (i === page ? 'on' : '') + (st ? ' got' : '') + '"></i>';
    }).join('');
    $('pageNo').textContent = 'Trang ' + (page + 1) + ' / ' + story.pages.length;
    $('btnPrev').disabled = page === 0;
    $('btnNext').textContent = page === story.pages.length - 1 ? '🏁' : '▶';
    document.querySelectorAll('#text .w').forEach(function (el) {
      el.onclick = function () { playWord(+el.dataset.i); };
    });
    touchSession();
    if (autoplay) playPage();
  }

  function audioUrl() { return 'audio/' + story.id + '/' + voice + '/p' + (page + 1) + '.mp3'; }
  function playPage() { clearMarks(); playSegment(0, 0); }
  function playWord(i) { var w = words()[i]; clearMarks(); playSegment(Math.max(0, w.s - 0.05), w.e + 0.1); }

  // Play page audio from `from`, stop at `to` (0 = till end). Drives karaoke.
  function playSegment(from, to) {
    stopRec(); stopVi();
    var src = audioUrl();
    if (player.getAttribute('src') !== src) player.setAttribute('src', src);
    stopAt = to;
    var start = function () {
      player.currentTime = from;
      player.playbackRate = SPEEDS[speedIdx].rate;
      player.defaultPlaybackRate = SPEEDS[speedIdx].rate;
      player.preservesPitch = true; player.webkitPreservesPitch = true;
      var pr = player.play();
      if (pr && pr.catch) pr.catch(function () {});
      cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    };
    if (player.readyState >= 1) start(); else player.addEventListener('loadedmetadata', start, { once: true });
  }

  function tick() {
    var t = player.currentTime, ws = words();
    var els = document.querySelectorAll('#text .w');
    for (var i = 0; i < ws.length && i < els.length; i++) {
      els[i].classList.toggle('on', t >= ws[i].s && t < ws[i].e + 0.05);
      els[i].classList.toggle('done', t >= ws[i].e + 0.05 && !stopAt);
    }
    if (stopAt && t >= stopAt) { player.pause(); }
    if (!player.paused && !player.ended) raf = requestAnimationFrame(tick);
    else els.forEach(function (e) { e.classList.remove('on'); });
  }

  function clearMarks() { document.querySelectorAll('#text .w').forEach(function (e) { e.className = 'w'; }); }
  function stopAll() { player.pause(); fx.pause(); cancelAnimationFrame(raf); stopRec(); stopVi(); }

  // ---------- Vietnamese translation (built-in iOS/macOS voice, free) ----------
  function viVoice() {
    if (!window.speechSynthesis) return null;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^vi/i.test(v.lang); });
    return vs[0] || null;
  }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () {};
  function speakVi(text) {
    if (!window.speechSynthesis) return;
    stopVi();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    var v = viVoice(); if (v) u.voice = v;
    u.rate = SPEEDS[speedIdx].rate * 0.95;
    speechSynthesis.speak(u);
  }
  function stopVi() { if (window.speechSynthesis) speechSynthesis.cancel(); }

  var lastFxAt = 0;
  function playFx(key) {
    fx.src = 'audio/feedback/' + voice + '/' + key + '.mp3';
    lastFxAt = Date.now();
    var pr = fx.play(); if (pr && pr.catch) pr.catch(function () {});
  }

  // ---------- speech recognition & scoring ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  var ALIASES = {
    mimi: ['meme', 'mimmy', 'mini', 'me', 'mee', 'mimi\'s', 'memes', 'mimmi', 'neemi', 'mommy'],
    meow: ['mew', 'meo', 'miao', 'me', 'mia', 'now', 'wow'],
    a: ['uh', 'ah', 'the'], the: ['a', 'da', 'de'], an: ['and', 'a', 'in'],
    duck: ['doc', 'dock', 'dog', 'duc', 'tuck'],
    sees: ['see', 'sea', 'seas', 'cease'], runs: ['run'], jumps: ['jump'],
    cat: ['cap', 'cut', 'kat', 'cats'], cats: ['cat', 'cuts', 'caps'], mat: ['map'], red: ['read', 'rat'],
    ball: ['bow', 'bowl', 'bal'], pond: ['pound', 'bond', 'palm'],
    swim: ['seem', 'swing'], night: ['nite', 'knight'], look: ['luke', 'luck'],
    yellow: ['yell', 'jello'], little: ['lil', 'litter'], splash: ['flash', 'splashed'],
    bin: ['been', 'ben', 'bean', 'pin', 'bim', 'vin', 'bean\'s', 'min'],
    four: ['for', 'fore', '4'], five: ['5', 'fire'], hanoi: ['hanoy', 'annoy', 'hi', 'noi'],
    woof: ['wolf', 'woo', 'roof', 'woot', 'wolff'], moo: ['move', 'mu', 'moon', 'mood'],
    yummy: ['yummie', 'yamy', 'yum', 'gummy', 'tummy'], byebye: ['bye', 'by', 'buy'],
    apple: ['apples', 'happle'], apples: ['apple'], fruits: ['fruit', 'food'], grapes: ['grape', 'great'],
    kindergarten: ['kindergarden'], everyone: ['everybody', 'every'], noodles: ['noodle', 'needles'],
    elephant: ['elephants'], elephants: ['elephant'], its: ['it\'s', 'is'], "it's": ['its', 'is'],
    "let's": ['lets', 'let'], gray: ['grey', 'great'], pink: ['bink', 'pick']
  };

  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9']/g, ''); }

  function lev(a, b) {
    var m = [], i, j;
    for (i = 0; i <= a.length; i++) m[i] = [i];
    for (j = 0; j <= b.length; j++) m[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }

  // lenient: kids' speech is hard for ASR, so accept near misses
  function same(exp, heard) {
    if (exp === heard) return true;
    if (ALIASES[exp] && ALIASES[exp].indexOf(heard) >= 0) return true;
    if (exp.length >= 4 && lev(exp, heard) <= 1) return true;
    if (exp.length >= 6 && lev(exp, heard) <= 2) return true;
    return false;
  }

  // Returns boolean[] per expected word (in-order matching with small look-ahead).
  function score(expected, transcript) {
    var heard = transcript.replace(/-/g, '').split(/\s+/).map(norm).filter(Boolean);
    var ok = expected.map(function () { return false; });
    var j = 0;
    for (var i = 0; i < expected.length; i++) {
      for (var k = j; k < Math.min(heard.length, j + 4); k++) {
        if (same(expected[i], heard[k])) { ok[i] = true; j = k + 1; break; }
      }
    }
    return ok;
  }

  // Mic state machine. iOS Safari is fragile: never start a new session until the
  // previous one has fully ended, and give the audio session time to switch back
  // from playback (feedback voice) to recording.
  //   idle -> starting -> listening -> stopping -> idle
  var micState = 'idle';
  var mic = null;
  var lastEndAt = 0, failCount = 0, wantStart = false;

  function setMicUI(state, sub) {
    micState = state;
    var btn = $('btnRead');
    btn.classList.remove('starting', 'rec');
    $('reader').classList.toggle('listening', state === 'listening');
    if (state === 'starting') { btn.classList.add('starting'); btn.innerHTML = '⏳<span>Chờ chút…</span>'; }
    else if (state === 'listening') { btn.classList.add('rec'); btn.innerHTML = '<i class="bars"><b></b><b></b><b></b><b></b></i><span>' + (sub || 'Đang nghe') + '</span>'; }
    else if (state === 'stopping') { btn.classList.add('starting'); btn.innerHTML = '🤔<span>Cô chấm…</span>'; }
    else btn.innerHTML = '🎤<span>Bé đọc</span>';
    $('listenBanner').classList.toggle('hidden', state !== 'listening');
  }

  function micError(html, withReload) {
    showResult(html + (withReload ? '<br><button class="reload" onclick="location.reload()">🔄 Tải lại trang</button>' : ''));
  }

  function startRec() {
    if (!SR) {
      micError('😢 Máy chưa hỗ trợ nhận giọng nói.<br><small>iPhone/iPad: mở bằng Safari, bật Cài đặt → Siri, và Cài đặt chung → Bàn phím → Đọc chính tả.</small>');
      return;
    }
    if (micState === 'stopping') { wantStart = true; return; }
    if (micState !== 'idle') return;
    player.pause(); fx.pause(); stopVi(); cancelAnimationFrame(raf);
    clearMarks();
    $('result').classList.add('hidden');
    setMicUI('starting');
    var wait = Math.max(0, 450 - (Date.now() - lastEndAt), 450 - (Date.now() - lastFxAt));
    setTimeout(function () { if (micState === 'starting') openMic(false); }, wait);
  }

  function openMic(isRetry) {
    var expected = words().map(function (w) { return norm(w.w.replace(/-/g, '')); });
    var s = { rec: new SR(), best: expected.map(function () { return false; }), heard: false, started: false, aborted: false, timer: 0, watchdog: 0 };
    mic = s;
    var rec = s.rec;
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = expected.length > 7;   // long sentences: don't cut off at the first pause
    rec.maxAlternatives = 5;

    var onStarted = function () {
      if (mic !== s || s.started) return;
      s.started = true;
      clearTimeout(s.watchdog);
      failCount = 0;
      setMicUI('listening');
      var dur = words()[words().length - 1].e;
      s.timer = setTimeout(function () { if (mic === s) stopRec(true); }, (dur * 2.5 + 4) * 1000);
    };
    rec.onstart = onStarted;
    rec.onaudiostart = onStarted;
    rec.onspeechstart = function () { if (mic === s) setMicUI('listening', 'Nghe rồi! 👂'); };

    rec.onresult = function (e) {
      if (mic !== s) return;
      onStarted();
      var full = ['', '', '', '', ''];
      for (var r = 0; r < e.results.length; r++) {
        for (var a = 0; a < e.results[r].length && a < 5; a++) full[a] += ' ' + e.results[r][a].transcript;
      }
      full.forEach(function (t) {
        if (!t.trim()) return;
        s.heard = true;
        var ok = score(expected, t);
        for (var i = 0; i < ok.length; i++) s.best[i] = s.best[i] || ok[i];
      });
      document.querySelectorAll('#text .w').forEach(function (el, i) { el.classList.toggle('good', !!s.best[i]); });
      if (s.best.every(Boolean)) stopRec(true);
    };
    rec.onerror = function (e) { if (mic === s) s.error = e.error; };

    rec.onend = function () {
      clearTimeout(s.timer); clearTimeout(s.watchdog);
      lastEndAt = Date.now();
      if (mic !== s) return;
      mic = null;
      var quickFail = !s.started && !s.heard;
      setMicUI('idle');
      if (s.aborted) { if (wantStart) { wantStart = false; startRec(); } return; }
      if (s.error === 'not-allowed' || s.error === 'service-not-allowed') {
        micError('🎤 Bé cần cho phép dùng micro nhé!<br><small>Cài đặt → Safari → Micro → Cho phép. Và bật Siri + Đọc chính tả.</small>');
        return;
      }
      if (quickFail && !isRetry && s.error !== 'no-speech') {
        setMicUI('starting');
        setTimeout(function () { if (micState === 'starting') openMic(true); }, 600);
        return;
      }
      if (quickFail && s.error !== 'no-speech') {
        failCount++;
        micError('😕 Micro chưa bật được (' + (s.error || 'không rõ') + '). Bấm 🎤 thử lại nhé!', failCount >= 2);
        return;
      }
      if (wantStart) { wantStart = false; startRec(); return; }
      finish(s.best, s.heard);
    };

    s.watchdog = setTimeout(function () { if (mic === s && !s.started) { try { rec.abort(); } catch (e) {} } }, 3000);

    try { rec.start(); }
    catch (err) {
      mic = null;
      if (!isRetry) { setTimeout(function () { if (micState === 'starting') openMic(true); }, 600); return; }
      setMicUI('idle');
      failCount++;
      micError('😕 Micro đang bận. Bấm 🎤 thử lại nhé!', failCount >= 2);
    }
  }

  // graceful=true: stop and score what was heard; otherwise cancel silently
  function stopRec(graceful) {
    var s = mic;
    if (!s) { if (micState === 'starting' || micState === 'listening') setMicUI('idle'); return; }
    clearTimeout(s.timer);
    if (!graceful) s.aborted = true;
    setMicUI('stopping');
    try { if (graceful) s.rec.stop(); else s.rec.abort(); } catch (e) {}
    setTimeout(function () {   // safety net: some iOS versions never fire onend
      if (mic === s) { mic = null; lastEndAt = Date.now(); setMicUI('idle'); if (graceful) finish(s.best, s.heard); }
    }, 2500);
  }

  function finish(ok, heardAny) {
    if (!heardAny) { showResult('🙉 Cô chưa nghe thấy. Bấm 🎤 rồi đọc to hơn nhé!'); return; }
    var n = ok.filter(Boolean).length, ratio = n / ok.length;
    var st = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
    var miss = [];
    document.querySelectorAll('#text .w').forEach(function (el, i) { el.classList.add(ok[i] ? 'good' : 'miss'); if (!ok[i]) miss.push(i); });
    var key = story.id + '_' + page;
    if (st > (D.stars[key] || 0)) { D.stars[key] = st; saveD('stars'); }
    if (sess) { sess.pages[page] = Math.max(sess.pages[page] || 0, st); touchSession(); }
    D.history.push({ t: Date.now(), s: story.id, p: page, st: st, miss: miss });
    if (D.history.length > 500) D.history = D.history.slice(-500);
    saveD('history');
    var dots = $('dots').children; if (dots[page]) dots[page].classList.add('got');
    var msg = st === 3 ? 'Giỏi quá! 🎉' : st === 2 ? 'Tốt lắm! Bấm từ màu xám để nghe lại nhé' : 'Cố lên! Nghe cô đọc rồi bấm 🎤 đọc lại nhé';
    showResult('<span class="big-stars">' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + '</span>' + msg);
    playFx(st === 3 ? 'great' : st === 2 ? 'good' : 'try');
    if (st === 3) confetti();
  }

  function showResult(html) { var r = $('result'); r.innerHTML = html; r.classList.remove('hidden'); }

  function finishStory() {
    stopAll();
    var max = story.pages.length * 3, prevBest = bestSession(story);
    sess.done = true; sess.end = Date.now(); sess.total = sessTotal(sess); touchSession();
    var isBest = !prevBest || sess.total > prevBest.total;
    var st = sess.total, s = story;
    modal('<div class="done-big">🎉</div><h2>Bé đọc xong rồi!</h2>' +
      '<p class="done-score">' + st + ' / ' + max + ' ⭐</p>' +
      (isBest && st > 0 ? '<p class="newbest">🏆 Điểm cao nhất mới!</p>' : prevBest ? '<p>Cao nhất: ' + prevBest.total + '/' + max + ' ⭐</p>' : '') +
      (st < max ? '<p class="hint">Bấm 🎤 ở mỗi trang để được thêm sao nhé!</p>' : '') +
      '<div class="sheet-btns"><button class="big listen" id="dnHome">🏠<span>Trang chủ</span></button>' +
      '<button class="big readit" id="dnAgain">🔁<span>Đọc lại</span></button></div>');
    $('dnHome').onclick = function () { closeModal(); renderHome(); show('home'); };
    $('dnAgain').onclick = function () { closeModal(); startReading(s, newSession(s), 0); };
    playFx(st >= max * 0.8 ? 'great' : 'good');
    confetti();
  }

  function confetti() {
    var box = $('confetti'), cols = ['#FF6B8B', '#FFD43B', '#4DABF7', '#51CF66', '#FF922B', '#B197FC'], h = '';
    for (var i = 0; i < 40; i++) {
      h += '<i style="left:' + Math.random() * 100 + 'vw;background:' + cols[i % cols.length] + ';animation-delay:' + Math.random() * 0.5 + 's"></i>';
    }
    box.innerHTML = h;
    setTimeout(function () { box.innerHTML = ''; }, 2600);
  }

  // ---------- controls ----------
  $('btnListen').onclick = playPage;
  $('btnRead').onclick = function () {
    if (micState === 'listening') stopRec(true);
    else if (micState !== 'starting') startRec();
  };
  $('btnPrev').onclick = function () { if (page > 0) { page--; renderPage(true); } };
  $('btnNext').onclick = function () {
    if (page < story.pages.length - 1) { page++; renderPage(true); }
    else finishStory();
  };
  $('btnHome').onclick = function () { stopAll(); renderHome(); show('home'); };
  $('tabLog').onclick = function () { stopAll(); renderLog(); show('log'); };
  $('btnLogBack').onclick = function () { player.pause(); renderHome(); show('home'); };
  $('meBtn').onclick = openProfiles;
  $('btnVoice').onclick = function () {
    setVoice(voice === 'female' ? 'male' : 'female');
    renderPage(true);
  };
  $('btnVi').onclick = function () {
    showVi = !showVi;
    $('vi').classList.toggle('hidden', !showVi);
    $('btnVi').classList.toggle('on', showVi);
    if (showVi) { player.pause(); stopRec(); speakVi(story.pages[page].vi); } else stopVi();
  };
  $('vi').onclick = function () { speakVi(story.pages[page].vi); };
  $('btnSpeed').onclick = function () {
    speedIdx = (speedIdx + 1) % SPEEDS.length; save('speed', speedIdx);
    $('btnSpeed').innerHTML = SPEEDS[speedIdx].label.replace(' ', ' <span class="lbl">') + '</span>';
    playPage();
  };
  player.addEventListener('ended', function () { cancelAnimationFrame(raf); if (story && $('reader').classList.contains('active')) tick(); });
})();
