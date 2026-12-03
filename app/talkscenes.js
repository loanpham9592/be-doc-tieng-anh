// Presentation ("Thuyết trình") scenes: Bin on a little stage + the thing Bin talks about.
// Original art, free to use commercially. Registers ids "t:<name>" into window.Scenes.
(function () {
  var P = Scenes.parts;

  function stage() {
    return '<defs><linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE8F0"/><stop offset="1" stop-color="#FFF6E0"/></linearGradient></defs>' +
      '<rect width="400" height="260" fill="url(#skyS)"/>' +
      // bunting
      '<path d="M0 22 Q100 42 200 22 T400 22" stroke="#C9A27E" stroke-width="2" fill="none"/>' +
      flag(30, 28, '#FF6B8B') + flag(80, 34, '#FFD43B') + flag(130, 34, '#4DABF7') + flag(180, 25, '#51CF66') +
      flag(230, 26, '#B197FC') + flag(280, 34, '#FF922B') + flag(330, 33, '#FF6B8B') + flag(375, 26, '#FFD43B') +
      // curtains
      '<path d="M0 0 H46 Q34 120 50 260 H0Z" fill="#E8414E"/><path d="M400 0 H354 Q366 120 350 260 H400Z" fill="#E8414E"/>' +
      '<path d="M14 0 Q8 130 22 260" stroke="#C92A3A" stroke-width="4" fill="none"/><path d="M386 0 Q392 130 378 260" stroke="#C92A3A" stroke-width="4" fill="none"/>' +
      // floor
      '<rect y="212" width="400" height="48" fill="#D9A066"/><rect y="212" width="400" height="7" fill="#B9844F"/>' +
      '<ellipse cx="200" cy="222" rx="150" ry="12" fill="#fff" opacity=".35"/>';
  }
  function flag(x, y, c) { return '<path d="M' + (x - 9) + ' ' + (y - 6) + ' L' + (x + 9) + ' ' + (y - 6) + ' L' + x + ' ' + (y + 12) + 'Z" fill="' + c + '"/>'; }

  // Bin the presenter. pose: 'point' | 'wave' | 'bow' | 'eat'
  function kid(x, y, pose, extra) {
    var armR, armL = '<path d="M-20 -52 q-18 18 -8 38" stroke="#FFD8B5" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      // mic in left hand
      '<rect x="-34" y="-26" width="7" height="20" rx="3" fill="#555" transform="rotate(-15 -30 -16)"/><circle cx="-29" cy="-28" r="7" fill="#868E96"/>';
    if (pose === 'wave') armR = '<g class="waveArm"><path d="M20 -52 q20 -14 18 -46" stroke="#FFD8B5" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="38" cy="-100" r="9" fill="#FFD8B5"/></g>';
    else if (pose === 'eat') armR = '<path d="M20 -52 q14 -6 6 -34" stroke="#FFD8B5" stroke-width="11" fill="none" stroke-linecap="round"/>';
    else if (pose === 'bow') armR = '<path d="M20 -52 q10 20 4 38" stroke="#FFD8B5" stroke-width="11" fill="none" stroke-linecap="round"/>';
    else armR = '<path d="M20 -52 q26 -2 44 -18" stroke="#FFD8B5" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="66" cy="-72" r="8" fill="#FFD8B5"/>';
    var mouth = pose === 'eat'
      ? '<ellipse cx="2" cy="-92" rx="7" ry="6" fill="#C2255C"/>'
      : '<path d="M-8 -94 q10 10 20 0" stroke="#C2255C" stroke-width="3.5" fill="#fff" stroke-linecap="round"/>';
    var body = '<g class="' + (pose === 'bow' ? 'bowing' : 'bob') + '">' +
      // legs
      '<rect x="-17" y="-14" width="12" height="34" rx="6" fill="#364FC7"/><rect x="5" y="-14" width="12" height="34" rx="6" fill="#364FC7"/>' +
      '<ellipse cx="-12" cy="21" rx="11" ry="6" fill="#E8590C"/><ellipse cx="12" cy="21" rx="11" ry="6" fill="#E8590C"/>' +
      // shirt
      '<path d="M-26 -60 Q0 -70 26 -60 L22 -8 H-22Z" fill="#FCC419"/><circle cx="0" cy="-36" r="7" fill="#FF6B8B"/>' +
      armL + armR +
      // head
      '<circle cx="0" cy="-100" r="30" fill="#FFD8B5"/>' +
      '<path d="M-31 -104 Q-30 -140 2 -136 Q34 -136 31 -104 Q20 -122 -4 -120 Q-22 -118 -31 -104Z" fill="#3B2F2F"/>' +
      '<circle cx="-29" cy="-98" r="6" fill="#FFD8B5"/><circle cx="29" cy="-98" r="6" fill="#FFD8B5"/>' +
      (pose === 'bow' || pose === 'eat'
        ? '<path d="M-15 -104 q5 -6 10 0 M5 -104 q5 -6 10 0" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>'
        : '<g class="blink"><circle cx="-10" cy="-104" r="4.5" fill="#333"/><circle cx="10" cy="-104" r="4.5" fill="#333"/><circle cx="-8.5" cy="-106" r="1.6" fill="#fff"/><circle cx="11.5" cy="-106" r="1.6" fill="#fff"/></g>') +
      '<ellipse cx="-19" cy="-92" rx="6" ry="4" fill="#FF8FAB" opacity=".7"/><ellipse cx="19" cy="-92" rx="6" ry="4" fill="#FF8FAB" opacity=".7"/>' +
      mouth + (extra || '') + '</g>';
    return '<g transform="translate(' + x + ' ' + y + ')">' + body + '</g>';
  }
  function bubble(x, y, text, color) {
    var w = text.length * 13 + 26;
    return '<g class="pop"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="40" rx="20" fill="#fff" stroke="#333" stroke-width="2"/>' +
      '<path d="M' + (x + 18) + ' ' + (y + 39) + ' l-6 14 l18 -14" fill="#fff" stroke="#333" stroke-width="2" stroke-linejoin="round"/>' +
      '<rect x="' + (x + 10) + '" y="' + (y + 34) + '" width="24" height="5" fill="#fff"/>' +
      '<text x="' + (x + 13) + '" y="' + (y + 27) + '" font-size="21" font-family="ui-rounded, Fredoka, sans-serif" font-weight="800" fill="' + (color || '#E8590C') + '">' + text + '</text></g>';
  }
  function sparkle(x, y, d) { return '<g class="twinkle" style="animation-delay:' + d + 's">' + P.star(x, y, 0).replace('#FFF3A0', '#FFD43B').replace('class="twinkle" ', '') + '</g>'; }
  function hearts(x, y) { return P.heart(x, y, 0) + P.heart(x + 40, y - 14, 0.8) + P.heart(x + 18, y - 34, 1.5); }

  // ---------- props (centered on cx, base on cy) ----------
  function apple(cx, cy, s, bite) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')"><g class="float">' +
      '<path d="M0 -38 C-30 -52 -52 -24 -44 4 C-38 30 -16 42 0 32 C16 42 38 30 44 4 C52 -24 30 -52 0 -38Z" fill="#F03E3E"/>' +
      '<ellipse cx="-20" cy="-18" rx="8" ry="12" fill="#fff" opacity=".45"/>' +
      '<path d="M0 -38 q-2 -14 6 -22" stroke="#5C3D2E" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M6 -48 q20 -14 30 0 q-18 8 -30 0z" fill="#51CF66"/>' +
      (bite ? '<circle cx="44" cy="-6" r="13" fill="#FFF6E0"/><circle cx="38" cy="10" r="10" fill="#FFF6E0"/><path d="M33 -14 q-6 14 0 30" stroke="#FFF3BF" stroke-width="6" fill="none"/>' : '') +
      '</g></g>';
  }
  function banana(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="float">' +
      '<path d="M-50 -30 Q-40 40 40 30 Q52 26 54 18 Q-10 30 -30 -36Z" fill="#FFD43B" stroke="#E0A800" stroke-width="3"/>' +
      '<path d="M-30 -36 l-4 -10 l-10 4 l-6 12z" fill="#7A5C2E"/><circle cx="54" cy="18" r="4" fill="#5C3D2E"/></g></g>';
  }
  function orange(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="float"><circle r="42" fill="#FF922B"/>' +
      '<circle cx="-14" cy="-14" r="10" fill="#fff" opacity=".35"/>' +
      '<g fill="#E8590C" opacity=".5"><circle cx="10" cy="6" r="2"/><circle cx="-6" cy="18" r="2"/><circle cx="20" cy="-14" r="2"/><circle cx="-22" cy="8" r="2"/></g>' +
      '<path d="M0 -42 q-2 -8 2 -12" stroke="#5C3D2E" stroke-width="4" fill="none"/><path d="M2 -50 q16 -10 24 2 q-14 6 -24 -2z" fill="#51CF66"/></g></g>';
  }
  function watermelon(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="float">' +
      '<path d="M-60 -10 A60 60 0 0 0 60 -10Z" fill="#2B8A3E"/><path d="M-52 -10 A52 52 0 0 0 52 -10Z" fill="#fff"/>' +
      '<path d="M-47 -10 A47 47 0 0 0 47 -10Z" fill="#FA5252"/>' +
      '<g fill="#222"><ellipse cx="-20" cy="6" rx="3" ry="5"/><ellipse cx="0" cy="14" rx="3" ry="5"/><ellipse cx="20" cy="6" rx="3" ry="5"/><ellipse cx="-8" cy="-2" rx="3" ry="5"/><ellipse cx="10" cy="-2" rx="3" ry="5"/></g>' +
      '<g transform="translate(18 -62)"><ellipse rx="40" ry="28" fill="#40C057"/><path d="M-30 -14 q8 14 0 28 M-12 -26 q8 26 0 52 M8 -27 q8 27 0 54 M26 -18 q6 18 0 36" stroke="#2B8A3E" stroke-width="5" fill="none"/></g>' +
      '</g></g>';
  }
  function grapes(cx, cy) {
    var g = '', pts = [[-24, -30], [0, -30], [24, -30], [-12, -10], [12, -10], [-24, 10], [0, 10], [24, 10], [-12, 30], [12, 30], [0, 50]];
    pts.forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#9C36B5"/><circle cx="' + (p[0] - 4) + '" cy="' + (p[1] - 4) + '" r="3.5" fill="#fff" opacity=".5"/>'; });
    return '<g transform="translate(' + cx + ' ' + (cy - 30) + ')"><g class="sway">' +
      '<path d="M0 -42 q4 -16 -6 -24" stroke="#5C3D2E" stroke-width="5" fill="none"/><path d="M0 -46 q22 -18 34 -2 q-18 10 -34 2z" fill="#51CF66"/>' + g + '</g></g>';
  }
  function at(x, y, sc, svg) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' + svg + '</g>'; }
  function basket(cx, cy) {
    return at(cx - 34, cy - 40, 0.5, grapes(0, 0)) +
      at(cx + 30, cy - 52, 0.6, orange(0, 0)) +
      at(cx + 4, cy - 60, 0.55, apple(0, 0, 1)) +
      at(cx - 6, cy - 78, 0.55, banana(0, 0)) +
      '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<path d="M-62 -30 H62 L50 30 H-50Z" fill="#C8862A"/>' +
      '<path d="M-58 -16 H58 M-54 2 H54 M-51 18 H51" stroke="#A86A1A" stroke-width="4"/>' +
      '<path d="M-30 -30 V30 M0 -30 V30 M30 -30 V30" stroke="#A86A1A" stroke-width="4"/>' +
      '<path d="M-60 -30 Q0 -130 60 -30" stroke="#A86A1A" stroke-width="7" fill="none"/></g>';
  }
  function cake(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<rect x="-50" y="-40" width="100" height="56" rx="10" fill="#FFC9DE"/><path d="M-50 -30 q12 14 25 0 q12 14 25 0 q12 14 25 0 q12 14 25 0" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>' +
      '<rect x="-60" y="14" width="120" height="10" rx="5" fill="#ADB5BD"/>' +
      '<text x="-14" y="-46" font-size="56" font-family="ui-rounded, sans-serif" font-weight="900" fill="#4DABF7">4</text>' +
      '<path class="flicker" d="M2 -108 q-8 10 0 16 q8 -6 0 -16z" fill="#FF922B"/>' +
      '<circle cx="-30" cy="-6" r="5" fill="#F03E3E"/><circle cx="0" cy="0" r="5" fill="#51CF66"/><circle cx="30" cy="-6" r="5" fill="#FFD43B"/></g>';
  }
  function school(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<rect x="-60" y="-70" width="120" height="90" fill="#FFE066"/><path d="M-72 -70 L0 -118 L72 -70Z" fill="#F03E3E"/>' +
      '<rect x="-14" y="-24" width="28" height="44" rx="4" fill="#8B5A2B"/>' +
      '<rect x="-48" y="-52" width="24" height="20" fill="#74C0FC"/><rect x="24" y="-52" width="24" height="20" fill="#74C0FC"/>' +
      '<line x1="0" y1="-118" x2="0" y2="-146" stroke="#555" stroke-width="3"/><path class="sway" d="M0 -146 h22 l-6 7 l6 7 h-22z" fill="#51CF66"/>' +
      '<text x="-23" y="-78" font-size="20" font-weight="900" font-family="ui-rounded, sans-serif" fill="#fff">ABC</text></g>';
  }
  function person(x, y, s, shirt, hair, long) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="bob">' +
      '<rect x="-15" y="-10" width="11" height="30" rx="5" fill="#495057"/><rect x="4" y="-10" width="11" height="30" rx="5" fill="#495057"/>' +
      '<path d="M-24 -56 Q0 -64 24 -56 L20 -6 H-20Z" fill="' + shirt + '"/>' +
      (long ? '<path d="M-28 -96 Q-30 -130 0 -128 Q30 -130 28 -96 L30 -60 H-30Z" fill="' + hair + '"/>' : '') +
      '<circle cx="0" cy="-90" r="26" fill="#FFD8B5"/>' +
      '<path d="M-27 -94 Q-26 -124 0 -120 Q26 -124 27 -94 Q14 -110 0 -108 Q-14 -110 -27 -94Z" fill="' + hair + '"/>' +
      '<circle cx="-9" cy="-92" r="4" fill="#333"/><circle cx="9" cy="-92" r="4" fill="#333"/>' +
      '<path d="M-8 -80 q8 8 16 0" stroke="#C2255C" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>';
  }
  function family(cx, cy) {
    return person(cx - 52, cy, 1, '#4DABF7', '#3B2F2F') + person(cx + 52, cy, 1, '#FF8FAB', '#5C3D2E', true) +
      '<path d="M' + (cx - 25) + ' ' + (cy - 140) + ' c-6 -8 -18 -4 -12 6 l12 12 l12 -12 c6 -10 -6 -14 -12 -6z" fill="#FF6B8B" class="pop" transform="translate(25 0)"/>';
  }
  function noodles(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<g class="floatup" stroke="#ADB5BD" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-20 -60 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M10 -60 q-8 -12 0 -24 q8 -12 0 -24"/></g>' +
      '<path d="M-40 -40 Q-30 -60 -10 -42 Q0 -64 14 -42 Q30 -60 40 -40" stroke="#FFE066" stroke-width="7" fill="none"/>' +
      '<path d="M-60 -40 H60 Q56 16 0 20 Q-56 16 -60 -40Z" fill="#4DABF7"/><path d="M-50 -22 H50" stroke="#fff" stroke-width="4" stroke-dasharray="8 8"/>' +
      '<line x1="20" y1="-76" x2="64" y2="-30" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/><line x1="30" y1="-80" x2="70" y2="-36" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="-56" cy="-90" r="24" fill="#339AF0" class="pop"/><text x="-74" y="-84" font-size="15" font-weight="900" fill="#fff" font-family="ui-rounded, sans-serif" class="pop">blue</text></g>';
  }
  function doctorBadge(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="float">' +
      '<rect x="-46" y="-90" width="92" height="92" rx="20" fill="#fff" stroke="#FA5252" stroke-width="5"/>' +
      '<rect x="-12" y="-74" width="24" height="60" rx="4" fill="#FA5252"/><rect x="-30" y="-56" width="60" height="24" rx="4" fill="#FA5252"/></g></g>';
  }
  var stetho = '<path d="M-14 -62 q-6 30 14 34 q20 -4 14 -34" stroke="#495057" stroke-width="3.5" fill="none"/><circle cx="0" cy="-26" r="6" fill="#ADB5BD" stroke="#495057" stroke-width="2"/>';

  function dog(cx, cy, s) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + (s || 1) + ')"><g class="bob">' +
      '<path class="wag" d="M38 -10 q24 -10 22 -36" stroke="#C08552" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="0" rx="44" ry="28" fill="#D9A066"/>' +
      '<rect x="-34" y="10" width="14" height="22" rx="7" fill="#D9A066"/><rect x="18" y="10" width="14" height="22" rx="7" fill="#D9A066"/>' +
      '<circle cx="-36" cy="-36" r="28" fill="#D9A066"/>' +
      '<ellipse cx="-58" cy="-38" rx="9" ry="18" fill="#8B5A2B" transform="rotate(20 -58 -38)"/><ellipse cx="-14" cy="-38" rx="9" ry="18" fill="#8B5A2B" transform="rotate(-20 -14 -38)"/>' +
      '<g class="blink"><circle cx="-46" cy="-42" r="4.5" fill="#333"/><circle cx="-26" cy="-42" r="4.5" fill="#333"/></g>' +
      '<ellipse cx="-36" cy="-24" rx="14" ry="10" fill="#F1D3B3"/><ellipse cx="-36" cy="-30" rx="6" ry="4" fill="#333"/>' +
      '<path d="M-36 -26 v6 M-42 -18 q6 4 12 0" stroke="#333" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M-38 -14 q2 10 6 0" fill="#FF6B8B"/></g></g>';
  }
  function cow(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="bob">' +
      '<ellipse cx="10" cy="0" rx="52" ry="32" fill="#fff" stroke="#333" stroke-width="2.5"/>' +
      '<path d="M0 -26 q20 -6 22 14 q-14 10 -22 -14z M30 6 q14 -6 18 10 q-12 10 -18 -10z" fill="#333"/>' +
      '<rect x="-26" y="20" width="13" height="26" rx="5" fill="#fff" stroke="#333" stroke-width="2.5"/><rect x="34" y="20" width="13" height="26" rx="5" fill="#fff" stroke="#333" stroke-width="2.5"/>' +
      '<path class="wag" d="M60 -8 q16 10 8 30" stroke="#333" stroke-width="4" fill="none"/>' +
      '<path d="M-58 -62 q-10 -14 -2 -20 M-20 -62 q10 -14 2 -20" stroke="#E6C27A" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="-40" cy="-40" rx="28" ry="30" fill="#fff" stroke="#333" stroke-width="2.5"/>' +
      '<ellipse cx="-72" cy="-50" rx="12" ry="7" fill="#fff" stroke="#333" stroke-width="2.5"/><ellipse cx="-8" cy="-50" rx="12" ry="7" fill="#fff" stroke="#333" stroke-width="2.5"/>' +
      '<g class="blink"><circle cx="-50" cy="-46" r="4.5" fill="#333"/><circle cx="-30" cy="-46" r="4.5" fill="#333"/></g>' +
      '<ellipse cx="-40" cy="-22" rx="22" ry="14" fill="#FFB3C6"/><ellipse cx="-48" cy="-22" rx="3" ry="5" fill="#C2255C"/><ellipse cx="-32" cy="-22" rx="3" ry="5" fill="#C2255C"/></g></g>';
  }
  function pig(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="bob">' +
      '<path d="M50 -6 q16 -4 10 8 q-8 6 -4 -6" stroke="#F783AC" stroke-width="4" fill="none"/>' +
      '<ellipse cx="6" cy="0" rx="50" ry="34" fill="#FFA8C5"/>' +
      '<rect x="-28" y="20" width="13" height="22" rx="6" fill="#FFA8C5"/><rect x="26" y="20" width="13" height="22" rx="6" fill="#FFA8C5"/>' +
      '<circle cx="-34" cy="-30" r="30" fill="#FFB8CF"/>' +
      '<path d="M-58 -52 l-6 -22 l20 12z M-12 -54 l6 -22 l-20 12z" fill="#F783AC"/>' +
      '<g class="blink"><circle cx="-44" cy="-38" r="4.5" fill="#333"/><circle cx="-24" cy="-38" r="4.5" fill="#333"/></g>' +
      '<ellipse cx="-34" cy="-18" rx="15" ry="11" fill="#F783AC"/><ellipse cx="-39" cy="-18" rx="3" ry="4.5" fill="#A61E4D"/><ellipse cx="-29" cy="-18" rx="3" ry="4.5" fill="#A61E4D"/></g></g>';
  }
  function elephant(cx, cy, flap) {
    return '<g transform="translate(' + cx + ' ' + cy + ')"><g class="bob">' +
      '<ellipse cx="20" cy="-10" rx="58" ry="42" fill="#ADB5BD"/>' +
      '<rect x="-14" y="16" width="20" height="30" rx="8" fill="#ADB5BD"/><rect x="44" y="16" width="20" height="30" rx="8" fill="#ADB5BD"/>' +
      '<path d="M76 -20 q12 6 8 20" stroke="#868E96" stroke-width="4" fill="none"/>' +
      '<ellipse class="' + (flap ? 'earflap' : '') + '" cx="-12" cy="-40" rx="30" ry="36" fill="#CED4DA" stroke="#868E96" stroke-width="3"/>' +
      '<circle cx="-40" cy="-40" r="32" fill="#ADB5BD"/>' +
      '<path class="' + (flap ? 'trunk' : '') + '" d="M-60 -30 Q-80 0 -70 26 Q-66 36 -58 28" stroke="#ADB5BD" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<g class="blink"><circle cx="-48" cy="-48" r="4.5" fill="#333"/></g>' +
      '<path d="M-56 -20 q-4 8 4 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>';
  }
  function barn(cx, cy) {
    return '<g transform="translate(' + cx + ' ' + cy + ')">' +
      '<rect x="-50" y="-70" width="100" height="90" fill="#E03131"/><path d="M-60 -70 L0 -112 L60 -70Z" fill="#A61E4D"/>' +
      '<rect x="-20" y="-30" width="40" height="50" fill="#fff"/><path d="M-20 -30 L20 20 M20 -30 L-20 20" stroke="#E03131" stroke-width="5"/>' +
      '<path d="M-110 0 H110 M-110 -18 H110" stroke="#C8862A" stroke-width="6"/>' +
      '<path d="M-100 -28 V12 M-70 -28 V12 M70 -28 V12 M100 -28 V12" stroke="#C8862A" stroke-width="6"/></g>';
  }
  function confettiBits() {
    return sparkle(250, 70, 0) + sparkle(320, 110, 0.5) + sparkle(280, 150, 1) + sparkle(340, 60, 1.4) + hearts(250, 140);
  }

  var K = 120, KY = 210; // kid position
  var T = {
    hello: function () { return stage() + kid(150, KY, 'wave') + bubble(190, 60, 'Hello!'); },
    cake4: function () { return stage() + kid(K, KY, 'point') + cake(270, 190); },
    cat: function () { return stage() + kid(K, KY, 'point') + P.cat(275, 200, 1.0) + P.heart(320, 80, 0); },
    thanks: function () { return stage() + kid(150, KY, 'bow') + confettiBits(); },
    school: function () { return stage() + kid(K, KY, 'point') + school(275, 196); },
    apple: function () { return stage() + kid(K, KY, 'point') + apple(275, 140, 1.15); },
    applebite: function () { return stage() + kid(150, KY, 'eat', '') + apple(186, 112, 0.6, true) + hearts(250, 110); },
    yummy: function () { return stage() + kid(150, KY, 'eat') + apple(186, 112, 0.6, true) + bubble(220, 50, 'Yummy!', '#2B8A3E') + hearts(280, 150); },
    family: function () { return stage() + kid(K, KY, 'point') + family(285, 206); },
    noodles: function () { return stage() + kid(K, KY, 'point') + noodles(280, 190); },
    doctor: function () { return stage() + kid(K, KY, 'point', stetho) + doctorBadge(280, 170); },
    basket: function () { return stage() + kid(K, KY, 'point') + basket(275, 180); },
    banana: function () { return stage() + kid(K, KY, 'point') + banana(275, 140); },
    orange: function () { return stage() + kid(K, KY, 'point') + orange(275, 140); },
    watermelon: function () { return stage() + kid(K, KY, 'point') + watermelon(275, 170); },
    grapes: function () { return stage() + kid(K, KY, 'point') + grapes(275, 170); },
    dog: function () { return stage() + kid(K, KY, 'point') + dog(290, 185); },
    dogbark: function () { return stage() + kid(K, KY, 'point') + dog(290, 185) + bubble(200, 50, 'Woof! Woof!', '#8B5A2B'); },
    doglove: function () { return stage() + kid(K, KY, 'point') + dog(290, 185) + hearts(230, 90); },
    bye: function () { return stage() + kid(130, KY, 'wave') + dog(300, 185, 0.9) + bubble(200, 50, 'Bye-bye!'); },
    farm: function () { return stage() + kid(K, KY, 'wave') + barn(280, 200); },
    cow: function () { return stage() + kid(K, KY, 'point') + cow(285, 175) + bubble(270, 40, 'Moo!', '#333'); },
    pig: function () { return stage() + kid(K, KY, 'point') + pig(290, 180); },
    elephant: function () { return stage() + kid(K, KY, 'point') + elephant(280, 170); },
    elephant2: function () { return stage() + kid(K, KY, 'point') + elephant(280, 170, true); }
  };
  Object.keys(T).forEach(function (k) { Scenes.add('t:' + k, T[k]); });
})();
