// Hand-made animated SVG scenes (original art, free to use commercially).
// Each scene returns an SVG string, viewBox 0 0 400 260.
(function () {
  function sky(night) {
    if (night) {
      return '<defs><linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#1B2A5C"/><stop offset="1" stop-color="#3E4F8F"/></linearGradient></defs>' +
        '<rect width="400" height="260" fill="url(#skyN)"/>' +
        '<circle cx="330" cy="55" r="28" fill="#FFF6C8"/><circle cx="342" cy="47" r="26" fill="#2A3A72"/>' +
        star(60, 40, 0) + star(120, 80, 0.6) + star(200, 30, 1.2) + star(260, 90, 0.3) + star(90, 120, 0.9) + star(370, 120, 1.5);
    }
    return '<defs><linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#8FD8FF"/><stop offset="1" stop-color="#DDF4FF"/></linearGradient></defs>' +
      '<rect width="400" height="260" fill="url(#skyD)"/>' +
      '<g class="spin"><circle cx="345" cy="45" r="24" fill="#FFD43B"/>' +
      rays() + '</g>' +
      cloud(70, 50, 'drift') + cloud(220, 35, 'drift2');
  }
  function rays() {
    var s = '';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      s += '<line x1="' + (345 + Math.cos(a) * 30) + '" y1="' + (45 + Math.sin(a) * 30) + '" x2="' + (345 + Math.cos(a) * 40) +
        '" y2="' + (45 + Math.sin(a) * 40) + '" stroke="#FFD43B" stroke-width="5" stroke-linecap="round"/>';
    }
    return s;
  }
  function star(x, y, d) {
    return '<path class="twinkle" style="animation-delay:' + d + 's" d="M' + x + ' ' + (y - 8) + ' L' + (x + 2.5) + ' ' + (y - 2.5) + ' L' + (x + 8) + ' ' + y +
      ' L' + (x + 2.5) + ' ' + (y + 2.5) + ' L' + x + ' ' + (y + 8) + ' L' + (x - 2.5) + ' ' + (y + 2.5) + ' L' + (x - 8) + ' ' + y + ' L' + (x - 2.5) + ' ' + (y - 2.5) + 'Z" fill="#FFF3A0"/>';
  }
  function cloud(x, y, cls) {
    return '<g class="' + cls + '" fill="#fff"><ellipse cx="' + x + '" cy="' + y + '" rx="30" ry="15"/>' +
      '<circle cx="' + (x - 12) + '" cy="' + (y - 8) + '" r="14"/><circle cx="' + (x + 10) + '" cy="' + (y - 12) + '" r="17"/></g>';
  }
  function grass() {
    return '<path d="M0 190 Q100 170 200 188 T400 182 V260 H0Z" fill="#7BD66B"/>' +
      '<path d="M0 215 Q120 200 240 215 T400 210 V260 H0Z" fill="#5CC24E"/>';
  }
  function flower(x, y, c) {
    return '<g class="sway">' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y + 22) + '" stroke="#3E9B35" stroke-width="3"/>' +
      '<circle cx="' + (x - 6) + '" cy="' + y + '" r="6" fill="' + c + '"/><circle cx="' + (x + 6) + '" cy="' + y + '" r="6" fill="' + c + '"/>' +
      '<circle cx="' + x + '" cy="' + (y - 6) + '" r="6" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y + 6) + '" r="6" fill="' + c + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#FFE066"/></g>';
  }

  // ---------- Mimi the cat ----------
  // mood: 'normal' | 'happy' (closed ^^ eyes)
  function cat(x, y, s, mood, cls) {
    var eyes = mood === 'happy'
      ? '<path d="M-17 -48 q6 -8 12 0" stroke="#333" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M5 -48 q6 -8 12 0" stroke="#333" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
      : '<g class="blink"><ellipse cx="-11" cy="-48" rx="5" ry="7" fill="#333"/><ellipse cx="11" cy="-48" rx="5" ry="7" fill="#333"/>' +
        '<circle cx="-9" cy="-51" r="2" fill="#fff"/><circle cx="13" cy="-51" r="2" fill="#fff"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="' + (cls || 'bob') + '">' +
      '<path class="wag" d="M28 10 q40 -5 30 -45" stroke="#F28C28" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="5" rx="34" ry="30" fill="#F9A03F"/>' +
      '<ellipse cx="0" cy="12" rx="20" ry="18" fill="#FFE3C2"/>' +
      '<ellipse cx="-16" cy="33" rx="11" ry="7" fill="#F9A03F"/><ellipse cx="16" cy="33" rx="11" ry="7" fill="#F9A03F"/>' +
      '<path d="M-30 -62 L-24 -95 L-4 -72Z" fill="#F9A03F"/><path d="M30 -62 L24 -95 L4 -72Z" fill="#F9A03F"/>' +
      '<path d="M-24 -68 L-22 -86 L-12 -73Z" fill="#FFB6C1"/><path d="M24 -68 L22 -86 L12 -73Z" fill="#FFB6C1"/>' +
      '<circle cx="0" cy="-45" r="34" fill="#F9A03F"/>' +
      '<path d="M-8 -76 l3 10 M0 -78 l0 11 M8 -76 l-3 10" stroke="#E07B12" stroke-width="3" stroke-linecap="round"/>' +
      eyes +
      '<ellipse cx="-22" cy="-35" rx="6" ry="4" fill="#FF9AA2" opacity=".7"/><ellipse cx="22" cy="-35" rx="6" ry="4" fill="#FF9AA2" opacity=".7"/>' +
      '<path d="M-4 -38 h8 l-4 5z" fill="#FF6F91"/>' +
      '<path d="M0 -33 q-5 6 -10 2 M0 -33 q5 6 10 2" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M-14 -38 h-22 M-14 -34 l-20 4 M14 -38 h22 M14 -34 l20 4" stroke="#333" stroke-width="1.6" stroke-linecap="round"/>' +
      '</g></g>';
  }
  function ball(x, y, cls) {
    return '<g class="' + (cls || '') + '"><circle cx="' + x + '" cy="' + y + '" r="22" fill="#F03E3E"/>' +
      '<path d="M' + (x - 22) + ' ' + y + ' q22 -14 44 0" stroke="#fff" stroke-width="4" fill="none"/>' +
      '<circle cx="' + (x - 8) + '" cy="' + (y - 9) + '" r="5" fill="#fff" opacity=".6"/></g>';
  }
  function heart(x, y, d) {
    return '<path class="floatup" style="animation-delay:' + d + 's" d="M' + x + ' ' + y +
      ' c-6 -8 -18 -4 -12 6 l12 12 l12 -12 c6 -10 -6 -14 -12 -6z" fill="#FF6B8B"/>';
  }

  // ---------- Little Duck ----------
  function duck(x, y, s, mood, cls, flip) {
    var eye = mood === 'sleep'
      ? '<path d="M8 -40 q5 4 10 0" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>'
      : '<g class="blink"><circle cx="13" cy="-42" r="5" fill="#333"/><circle cx="15" cy="-44" r="1.8" fill="#fff"/></g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')"><g class="' + (cls || 'bob') + '">' +
      '<path d="M-38 0 q-14 -20 -2 -26 q8 10 14 12z" fill="#FFC72C"/>' +
      '<ellipse cx="0" cy="5" rx="40" ry="27" fill="#FFD93B"/>' +
      '<path class="flap" d="M-18 0 q14 -18 30 0 q-14 14 -30 0z" fill="#FFC72C"/>' +
      '<circle cx="8" cy="-38" r="24" fill="#FFD93B"/>' +
      '<path d="M4 -62 q4 -12 10 -2" stroke="#FFC72C" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      eye +
      '<ellipse cx="22" cy="-30" rx="5" ry="3.5" fill="#FF9AA2" opacity=".7"/>' +
      '<path d="M28 -36 q20 0 22 6 q-6 6 -22 4z" fill="#FF8C1A"/>' +
      '</g></g>';
  }
  function pond(cx, cy, rx, ry) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#4DABF7"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy - 4) + '" rx="' + (rx - 14) + '" ry="' + (ry - 8) + '" fill="#74C0FC"/>' +
      '<ellipse class="ripple" cx="' + (cx - 30) + '" cy="' + cy + '" rx="20" ry="5" fill="none" stroke="#fff" stroke-width="2"/>' +
      '<ellipse class="ripple" style="animation-delay:1s" cx="' + (cx + 40) + '" cy="' + (cy + 8) + '" rx="16" ry="4" fill="none" stroke="#fff" stroke-width="2"/>';
  }
  function reed(x, y) {
    return '<g class="sway"><path d="M' + x + ' ' + y + ' q-4 -40 2 -60" stroke="#2F9E44" stroke-width="4" fill="none"/>' +
      '<ellipse cx="' + (x + 2) + '" cy="' + (y - 62) + '" rx="5" ry="12" fill="#8B5A2B"/></g>';
  }
  function drops(x, y) {
    var s = '';
    var pts = [[-40, -20], [-20, -40], [0, -48], [22, -40], [42, -20]];
    for (var i = 0; i < pts.length; i++) {
      s += '<circle class="splash" style="animation-delay:' + (i * 0.08) + 's" cx="' + (x + pts[i][0]) + '" cy="' + (y + pts[i][1]) + '" r="5" fill="#A5D8FF"/>';
    }
    return s;
  }
  function zzz(x, y) {
    return '<g class="floatup" fill="#fff" font-family="Fredoka, sans-serif" font-weight="700">' +
      '<text x="' + x + '" y="' + y + '" font-size="18">z</text><text x="' + (x + 14) + '" y="' + (y - 16) + '" font-size="24">Z</text></g>';
  }
  function speech(x, y, text) {
    return '<g class="pop"><rect x="' + x + '" y="' + y + '" width="' + (text.length * 14 + 24) + '" height="38" rx="19" fill="#fff" stroke="#333" stroke-width="2"/>' +
      '<text x="' + (x + 12) + '" y="' + (y + 26) + '" font-size="22" font-family="Fredoka, sans-serif" font-weight="700" fill="#E8590C">' + text + '</text></g>';
  }


  // ---------- Movers / Flyers story helpers ----------
  function tree(x, y) {
    return '<rect x="' + (x - 8) + '" y="' + (y - 50) + '" width="16" height="55" rx="5" fill="#A0522D"/>' +
      '<g class="sway"><circle cx="' + x + '" cy="' + (y - 75) + '" r="38" fill="#51CF66"/><circle cx="' + (x - 25) + '" cy="' + (y - 55) + '" r="24" fill="#40C057"/>' +
      '<circle cx="' + (x + 26) + '" cy="' + (y - 56) + '" r="24" fill="#40C057"/><circle cx="' + (x - 10) + '" cy="' + (y - 85) + '" r="5" fill="#FF6B6B"/><circle cx="' + (x + 14) + '" cy="' + (y - 70) + '" r="5" fill="#FF6B6B"/></g>';
  }
  function rainSky() {
    var s = '<defs><linearGradient id="skyR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A9BB0"/><stop offset="1" stop-color="#C9D3DD"/></linearGradient></defs>' +
      '<rect width="400" height="260" fill="url(#skyR)"/>' +
      '<g fill="#6C7A89"><ellipse cx="110" cy="45" rx="60" ry="24"/><circle cx="85" cy="32" r="24"/><circle cx="125" cy="25" r="28"/>' +
      '<ellipse cx="290" cy="50" rx="70" ry="26"/><circle cx="270" cy="34" r="26"/><circle cx="315" cy="30" r="30"/></g>';
    for (var i = 0; i < 26; i++) {
      var x = (i * 47) % 400 + 8, y = 70 + (i * 37) % 120;
      s += '<line class="rain" style="animation-delay:' + ((i % 7) * 0.13).toFixed(2) + 's" x1="' + x + '" y1="' + y + '" x2="' + (x - 5) + '" y2="' + (y + 14) + '" stroke="#4DABF7" stroke-width="3" stroke-linecap="round"/>';
    }
    return s;
  }
  function hill() { return '<path d="M40 262 Q200 60 360 262Z" fill="#69DB7C"/><path d="M110 262 Q200 130 290 262Z" fill="#51CF66" opacity=".6"/>'; }
  function wind(y, d) {
    return '<path class="gust" style="animation-delay:' + d + 's" d="M20 ' + y + ' q40 -14 80 0 t80 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>';
  }
  function speedLines(x, y) {
    return '<g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"><line x1="' + x + '" y1="' + y + '" x2="' + (x - 36) + '" y2="' + y + '"/>' +
      '<line x1="' + (x + 4) + '" y1="' + (y + 18) + '" x2="' + (x - 30) + '" y2="' + (y + 18) + '"/></g>';
  }

  var S = {
    mimi1: function () { return sky() + grass() + flower(60, 200, '#FF8FAB') + flower(340, 205, '#B197FC') + flower(310, 222, '#FFA94D') + cat(200, 200, 1.15); },
    mimi2: function () { return sky() + grass() + flower(40, 215, '#FF8FAB') + cat(120, 200, 1.05) + ball(290, 200, 'bounce') +
      '<text class="pop" x="160" y="70" font-size="34" fill="#E8590C">!</text>'; },
    mimi3: function () { return sky() + grass() + '<g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"><line x1="60" y1="120" x2="100" y2="120"/><line x1="50" y1="140" x2="95" y2="140"/><line x1="65" y1="160" x2="100" y2="160"/></g>' +
      cat(170, 175, 1.0, 'normal', 'jump') + ball(300, 210, 'roll'); },
    mimi4: function () { return sky() + grass() + flower(70, 205, '#FF8FAB') + flower(330, 210, '#FFA94D') + ball(320, 215) +
      cat(190, 200, 1.15, 'happy', 'wiggle') + heart(130, 90, 0) + heart(250, 80, 0.7) + heart(200, 60, 1.4) + speech(235, 95, 'Meow!'); },
    duck1: function () { return sky() + grass() + flower(70, 205, '#FFA94D') + flower(330, 208, '#FF8FAB') + duck(200, 195, 1.3, 'normal', 'waddle'); },
    duck2: function () { return sky() + grass() + pond(270, 215, 110, 34) + reed(170, 215) + reed(380, 210) + duck(90, 190, 1.0, 'normal', 'bob') +
      '<text class="pop" x="120" y="100" font-size="34" fill="#1971C2">?</text>'; },
    duck3: function () { return sky() + grass() + pond(200, 212, 170, 42) + reed(40, 212) + reed(365, 205) + drops(200, 200) + duck(200, 205, 1.1, 'normal', 'float') +
      '<text class="pop" x="40" y="100" font-size="30" font-family="Fredoka, sans-serif" font-weight="700" fill="#1971C2">Splash!</text>'; },
    duck4: function () { return sky(true) + '<path d="M0 200 Q100 185 200 198 T400 192 V260 H0Z" fill="#2B8A3E"/>' + pond(260, 225, 120, 26) +
      duck(150, 210, 1.15, 'sleep', 'breathe') + zzz(185, 140); },
    park1: function () { return sky() + grass() + tree(60, 200) + tree(350, 195) + flower(150, 222, '#FF8FAB') + cat(160, 200, 0.9) + duck(265, 200, 0.95, 'normal', 'waddle'); },
    park2: function () { return sky() + grass() + tree(370, 195) + cat(90, 205, 0.85) + speedLines(205, 175) + duck(250, 198, 0.9, 'normal', 'waddle') + ball(330, 215, 'bounce'); },
    park3: function () { return rainSky() + grass() + tree(340, 200) + cat(140, 205, 0.9, 'normal', 'wiggle') + duck(250, 205, 0.9, 'normal', 'breathe'); },
    park4: function () { return sky(true) + '<path d="M0 200 Q100 185 200 198 T400 192 V260 H0Z" fill="#2B8A3E"/>' +
      cat(140, 210, 0.95, 'happy', 'breathe') + duck(270, 212, 0.95, 'sleep', 'breathe') + zzz(185, 120) + heart(330, 120, 0.5); },
    fly1: function () { return sky() + grass() + flower(70, 205, '#FFA94D') + duck(200, 195, 1.25, 'normal', 'waddle') + speech(250, 75, 'Fly!'); },
    fly2: function () { return sky() + hill() + flower(110, 235, '#FF8FAB') + flower(300, 238, '#B197FC') + duck(205, 112, 0.8, 'normal', 'bob') +
      '<text class="pop" x="250" y="60" font-size="34" fill="#1971C2">?</text>'; },
    fly3: function () { return sky() + hill() + wind(70, 0) + wind(140, 0.6) + wind(200, 1.2) + duck(200, 95, 0.85, 'normal', 'float') +
      '<text class="pop" x="250" y="55" font-size="28" font-family="Fredoka, sans-serif" font-weight="700" fill="#1971C2">Whoosh!</text>'; },
    fly4: function () { return sky() + grass() + pond(200, 212, 170, 42) + reed(40, 212) + reed(365, 205) + drops(200, 200) + duck(200, 205, 1.05, 'happy', 'float') +
      heart(120, 110, 0) + heart(290, 100, 0.7); }
  };

  var uid = 0;
  window.Scenes = {
    parts: { cat: cat, duck: duck, heart: heart, star: star, speech: speech, cloud: cloud, ball: ball, flower: flower },
    add: function (id, fn) { S[id] = fn; },
    render: function (id) {
      var body = S[id] ? S[id]() : '';
      uid++;
      body = body.replace(/sky([A-Z])/g, 'sky$1' + uid);
      return '<svg viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" role="img">' + body + '</svg>';
    }
  };
})();
