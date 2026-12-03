(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var player = $('player'), fx = $('fx');
  var DATA = null, story = null, page = 0, raf = 0, stopAt = 0;
  var voice = load('voice', 'female');
  var stars = load('stars', {});
  var SPEEDS = [
    { rate: 0.7, label: '🐢 Chậm' },
    { rate: 1.0, label: '🚶 Vừa' },
    { rate: 1.25, label: '🐇 Nhanh' }
  ];
  var speedIdx = load('speed', 1);
  var showVi = false;

  // ---------- storage (safe on private mode) ----------
  function load(k, d) { try { var v = localStorage.getItem('bd_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('bd_' + k, JSON.stringify(v)); } catch (e) {} }

  // ---------- boot ----------
  fetch('stories.json').then(function (r) { return r.json(); }).then(function (d) { DATA = d; renderHome(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});

  // ---------- home ----------
  function renderHome() {
    document.querySelectorAll('.vbtn').forEach(function (b) {
      b.classList.toggle('on', b.dataset.voice === voice);
      b.onclick = function () {
        voice = b.dataset.voice; save('voice', voice); renderHome();
        playFx('good');
      };
    });
    var html = '';
    DATA.stories.forEach(function (s, i) {
      var got = 0;
      s.pages.forEach(function (_, p) { got += stars[s.id + '_' + p] || 0; });
      var max = s.pages.length * 3;
      html += '<button class="book" data-i="' + i + '" style="--c:' + s.color + '">' + Scenes.render(s.pages[0].scene) +
        '<div class="info"><div class="t">' + s.title + '</div><div class="s">' + s.titleVi + '</div>' +
        '<div class="stars">' + (got ? '⭐ ' + got + ' / ' + max : '✨ Truyện mới') + '</div></div></button>';
    });
    $('shelf').innerHTML = html;
    document.querySelectorAll('.book').forEach(function (b) {
      b.onclick = function () { openStory(DATA.stories[+b.dataset.i]); };
    });
  }

  function show(id) {
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('active', s.id === id); });
  }

  // ---------- reader ----------
  function openStory(s) {
    story = s; page = 0; show('reader'); renderPage(true);
  }

  function words() { return story.pages[page].timings[voice]; }

  function renderPage(autoplay) {
    stopAll();
    var p = story.pages[page];
    $('scene').innerHTML = Scenes.render(p.scene);
    $('text').innerHTML = words().map(function (w, i) { return '<span class="w" data-i="' + i + '">' + w.w + '</span>'; }).join(' ');
    $('vi').textContent = p.vi;
    $('vi').classList.toggle('hidden', !showVi);
    $('btnVi').classList.toggle('on', showVi);
    $('btnSpeed').textContent = SPEEDS[speedIdx].label;
    $('result').classList.add('hidden');
    $('dots').innerHTML = story.pages.map(function (_, i) { return '<i class="' + (i === page ? 'on' : '') + '"></i>'; }).join('');
    $('btnPrev').disabled = page === 0;
    $('btnNext').textContent = page === story.pages.length - 1 ? '🏁' : '▶';
    document.querySelectorAll('#text .w').forEach(function (el) {
      el.onclick = function () { playWord(+el.dataset.i); };
    });
    if (autoplay) playPage();
  }

  function audioUrl() { return 'audio/' + story.id + '/' + voice + '/p' + (page + 1) + '.mp3'; }

  function playPage() {
    clearMarks();
    playSegment(0, 0);
  }

  function playWord(i) {
    var w = words()[i];
    clearMarks();
    playSegment(Math.max(0, w.s - 0.05), w.e + 0.1);
  }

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
    for (var i = 0; i < ws.length; i++) {
      els[i].classList.toggle('on', t >= ws[i].s && t < ws[i].e + 0.05);
      els[i].classList.toggle('done', t >= ws[i].e + 0.05 && !stopAt);
    }
    if (stopAt && t >= stopAt) { player.pause(); }
    if (!player.paused && !player.ended) raf = requestAnimationFrame(tick);
    else els.forEach(function (e) { e.classList.remove('on'); });
  }

  function clearMarks() {
    document.querySelectorAll('#text .w').forEach(function (e) { e.className = 'w'; });
  }

  function stopAll() { player.pause(); cancelAnimationFrame(raf); stopRec(); stopVi(); }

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

  function playFx(key) {
    fx.src = 'audio/feedback/' + voice + '/' + key + '.mp3';
    var pr = fx.play(); if (pr && pr.catch) pr.catch(function () {});
  }

  // ---------- speech recognition & scoring ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, recTimer = 0;

  var ALIASES = {
    mimi: ['meme', 'mimmy', 'mini', 'me', 'mee', 'mimi\'s', 'memes', 'mimmi', 'neemi', 'mommy'],
    meow: ['mew', 'meo', 'miao', 'me', 'mia', 'now', 'wow'],
    a: ['uh', 'ah', 'the'], the: ['a', 'da', 'de'],
    duck: ['doc', 'dock', 'dog', 'duc', 'tuck'],
    sees: ['see', 'sea', 'seas', 'cease'], runs: ['run'], jumps: ['jump'],
    cat: ['cap', 'cut', 'kat', 'cats'], mat: ['map'], red: ['read', 'rat'],
    ball: ['bow', 'bowl', 'bal'], pond: ['pound', 'bond', 'palm'],
    swim: ['seem', 'swing'], night: ['nite', 'knight'], look: ['luke', 'luck'],
    yellow: ['yell', 'jello'], little: ['lil', 'litter'], splash: ['flash', 'splashed']
  };

  function norm(s) { return s.toLowerCase().replace(/[^a-z']/g, ''); }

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
    var heard = transcript.split(/\s+/).map(norm).filter(Boolean);
    var ok = expected.map(function () { return false; });
    var j = 0;
    for (var i = 0; i < expected.length; i++) {
      for (var k = j; k < Math.min(heard.length, j + 4); k++) {
        if (same(expected[i], heard[k])) { ok[i] = true; j = k + 1; break; }
      }
    }
    return ok;
  }

  function startRec() {
    if (!SR) {
      showResult('<span>😢 Máy chưa hỗ trợ nhận giọng nói.</span><br><small>iPhone/iPad: mở bằng Safari, bật Cài đặt → Siri → và Cài đặt → Bàn phím → Bật Đọc chính tả.</small>');
      return;
    }
    player.pause(); fx.pause();
    clearMarks();
    $('result').classList.add('hidden');
    var expected = words().map(function (w) { return norm(w.w); });
    rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    var best = expected.map(function () { return false; });
    var heardAny = false;
    var apply = function () {
      document.querySelectorAll('#text .w').forEach(function (el, i) { el.classList.toggle('good', best[i]); });
    };
    rec.onresult = function (e) {
      var full = ['', '', '', '', ''];
      for (var r = 0; r < e.results.length; r++) {
        for (var a = 0; a < e.results[r].length; a++) full[a] += ' ' + e.results[r][a].transcript;
      }
      full.forEach(function (t) {
        if (!t.trim()) return;
        heardAny = true;
        var ok = score(expected, t);
        for (var i = 0; i < ok.length; i++) best[i] = best[i] || ok[i];
      });
      apply();
      if (best.every(Boolean)) rec.stop();
    };
    rec.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        showResult('🎤 Bé cần cho phép dùng micro nhé!<br><small>Cài đặt → Safari → Micro → Cho phép. Và bật Siri / Đọc chính tả.</small>');
      }
    };
    rec.onend = function () {
      clearTimeout(recTimer);
      $('btnRead').classList.remove('rec');
      if (!rec) return;
      rec = null;
      finish(best, heardAny);
    };
    try { rec.start(); } catch (err) { rec = null; return; }
    $('btnRead').classList.add('rec');
    var dur = words()[words().length - 1].e;
    recTimer = setTimeout(function () { if (rec) rec.stop(); }, (dur * 2.5 + 4) * 1000);
  }

  function stopRec() {
    clearTimeout(recTimer);
    if (rec) { var r = rec; rec = null; try { r.abort(); } catch (e) {} }
    $('btnRead').classList.remove('rec');
  }

  function finish(ok, heardAny) {
    if (!heardAny) { showResult('🙉 Cô chưa nghe thấy. Bé nói to hơn nhé!'); return; }
    var n = ok.filter(Boolean).length, ratio = n / ok.length;
    var st = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
    document.querySelectorAll('#text .w').forEach(function (el, i) { el.classList.add(ok[i] ? 'good' : 'miss'); });
    var key = story.id + '_' + page;
    if (st > (stars[key] || 0)) { stars[key] = st; save('stars', stars); }
    var msg = st === 3 ? 'Giỏi quá! 🎉' : st === 2 ? 'Tốt lắm! Bấm từ màu xám để nghe lại nhé' : 'Cố lên! Mình nghe cô đọc rồi đọc lại nhé';
    showResult('<span class="big-stars">' + '⭐'.repeat(st) + '☆'.repeat(3 - st) + '</span>' + msg);
    playFx(st === 3 ? 'great' : st === 2 ? 'good' : 'try');
    if (st === 3) confetti();
  }

  function showResult(html) { var r = $('result'); r.innerHTML = html; r.classList.remove('hidden'); }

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
  $('btnRead').onclick = function () { if (rec) rec.stop(); else startRec(); };
  $('btnPrev').onclick = function () { if (page > 0) { page--; renderPage(true); } };
  $('btnNext').onclick = function () {
    if (page < story.pages.length - 1) { page++; renderPage(true); }
    else { stopAll(); renderHome(); show('home'); confetti(); }
  };
  $('btnHome').onclick = function () { stopAll(); renderHome(); show('home'); };
  $('btnVi').onclick = function () {
    showVi = !showVi;
    $('vi').classList.toggle('hidden', !showVi);
    $('btnVi').classList.toggle('on', showVi);
    if (showVi) { player.pause(); stopRec(); speakVi(story.pages[page].vi); } else stopVi();
  };
  $('vi').onclick = function () { speakVi(story.pages[page].vi); };
  $('btnSpeed').onclick = function () {
    speedIdx = (speedIdx + 1) % SPEEDS.length; save('speed', speedIdx);
    $('btnSpeed').textContent = SPEEDS[speedIdx].label;
    playPage();
  };
  player.addEventListener('ended', function () { cancelAnimationFrame(raf); tick(); });
})();
