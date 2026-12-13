/* Tablut – the board game Carl Linnaeus wrote down in the Lule Sámi area of Lapland in 1732.
   9 × 9 squares. The king and 8 defenders in the middle, 16 attackers at the edges.
   Everyone moves like a rook (straight, any distance, not over pieces). Only the king may
   stand on the throne (the middle square), and nobody else passes over it.
   Capture: an enemy is taken when you move so it stands between two of yours (or between one
   of yours and the empty throne). The king helps the defenders capture. The king himself is
   taken by two attackers on opposite sides; next to the throne by attackers on his three other
   sides; on the throne by four. Defenders win when the king reaches any edge square
   (Linnaeus's rule). A side that cannot move loses. 75 moves each without a result: a draw.
   Attackers begin (Linnaeus's notes do not say; modern readings differ).
   Side 0 = attackers, side 1 = defenders. Board: 0 empty, 1 attacker, 2 defender, 3 king. */
(function () {
  'use strict';
  var N = 9, A = 1, D = 2, K = 3, TRON = 40, MAX_N = 150;
  var DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  function rc(i) { return [(i / N) | 0, i % N]; }
  function id(r, c) { return r * N + c; }
  function inne(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
  function kant(i) { var p = rc(i); return p[0] === 0 || p[0] === N - 1 || p[1] === 0 || p[1] === N - 1; }

  var START_A = [3, 4, 5, 13, 27, 36, 45, 37, 35, 44, 53, 43, 75, 76, 77, 67];
  var START_D = [22, 31, 49, 58, 38, 39, 41, 42];

  function mk(o) {
    var b = []; for (var i = 0; i < 81; i++) b.push(0);
    (o.A || START_A).forEach(function (c) { b[c] = A; });
    (o.D || START_D).forEach(function (c) { b[c] = D; });
    b[o.K === undefined ? TRON : o.K] = K;
    return { b: b, tur: o.tur || 0, n: 0, kung: o.K === undefined ? TRON : o.K, fangad: false };
  }
  function egen(p, side) { return side === 0 ? p === A : (p === D || p === K); }

  /* which pieces would be taken if `side` moves a piece from `fran` to `till` */
  function fangar(b, fran, till, side) {
    var ut = null, p = rc(till);
    for (var k = 0; k < 4; k++) {
      var d = DIRS[k], r1 = p[0] + d[0], c1 = p[1] + d[1], r2 = p[0] + 2 * d[0], c2 = p[1] + 2 * d[1];
      if (!inne(r2, c2)) continue;
      var y = id(r1, c1), z = id(r2, c2), py = b[y];
      if (!py || py === K || egen(py, side)) continue;
      var pz = z === fran ? 0 : b[z];
      if (egen(pz, side) || (z === TRON && !pz)) (ut = ut || []).push(y);
    }
    return ut;
  }
  /* is the king at kp taken (after an attacker moved next to him)? */
  function kungFangad(b, kp) {
    var p = rc(kp), runt = 0, motstaende = false, vidTron = false;
    var s = [];
    for (var k = 0; k < 4; k++) {
      var r = p[0] + DIRS[k][0], c = p[1] + DIRS[k][1];
      var x = inne(r, c) ? id(r, c) : -1;
      s.push(x >= 0 && b[x] === A);
      if (x === TRON) vidTron = true;
      if (x >= 0 && b[x] === A) runt++;
    }
    if (kp === TRON) return runt === 4;
    if (vidTron) return runt === 3;
    motstaende = (s[0] && s[2]) || (s[1] && s[3]);
    return motstaende;
  }

  function drag(st) {
    var b = st.b, ut = [], side = st.tur;
    for (var i = 0; i < 81; i++) {
      if (!egen(b[i], side)) continue;
      var p = rc(i), arKung = b[i] === K;
      for (var k = 0; k < 4; k++) {
        var r = p[0], c = p[1];
        for (;;) {
          r += DIRS[k][0]; c += DIRS[k][1];
          if (!inne(r, c)) break;
          var t = id(r, c);
          if (b[t]) break;
          if (t === TRON && !arKung) break;
          var m = { sel: i, to: t };
          var f = fangar(b, i, t, side);
          if (f) m.tag = f;
          if (arKung && kant(t)) m.vinst = true;
          ut.push(m);
        }
      }
    }
    return ut;
  }

  function gor(st, m) {
    var b = st.b.slice(), side = st.tur;
    b[m.to] = b[m.sel]; b[m.sel] = 0;
    var tag = m.tag || fangar(st.b, m.sel, m.to, side);
    if (tag) tag.forEach(function (c) { if (b[c] !== K) b[c] = 0; });
    var ny = { b: b, tur: 1 - side, n: st.n + 1, kung: st.kung, fangad: false };
    if (b[m.to] === K) ny.kung = m.to;
    if (side === 0) {
      var p = rc(m.to);
      for (var k = 0; k < 4; k++) {
        var r = p[0] + DIRS[k][0], c = p[1] + DIRS[k][1];
        if (inne(r, c) && id(r, c) === ny.kung && kungFangad(b, ny.kung)) { ny.fangad = true; m.tag = (tag || []).concat([ny.kung]); }
      }
    }
    return ny;
  }

  function slut(st) {
    if (st.fangad) return { vinnare: 0, text: 'Anfallarna har fångat kungen.' };
    if (kant(st.kung)) return { vinnare: 1, text: 'Kungen nådde kanten och kom undan!' };
    if (st.n >= MAX_N) return { vinnare: null, text: 'Efter 75 drag var har ingen vunnit. Det blir oavgjort.' };
    if (!drag(st).length) return { vinnare: 1 - st.tur, text: (st.tur === 0 ? 'Anfallarna' : 'Försvararna') + ' kan inte flytta någon pjäs.' };
    return null;
  }

  function vagar(b, kp) {
    var n = 0, p = rc(kp);
    for (var k = 0; k < 4; k++) {
      var r = p[0], c = p[1], fri = true;
      for (;;) { r += DIRS[k][0]; c += DIRS[k][1]; if (!inne(r, c)) break; if (b[id(r, c)]) { fri = false; break; } }
      if (fri) n++;
    }
    return n;
  }
  function varde(st) {
    var b = st.b, a = 0, d = 0, kp = st.kung, p = rc(kp), runt = 0;
    for (var i = 0; i < 81; i++) { if (b[i] === A) a++; else if (b[i] === D) d++; }
    for (var k = 0; k < 4; k++) { var r = p[0] + DIRS[k][0], c = p[1] + DIRS[k][1]; if (inne(r, c) && b[id(r, c)] === A) runt++; }
    var v = vagar(b, kp);
    var kantAvst = Math.min(p[0], p[1], N - 1 - p[0], N - 1 - p[1]);
    /* for the defenders: */
    var val = 14 * d - 10 * a - 18 * runt - 6 * kantAvst + (v >= 2 ? 300 : v === 1 ? (st.tur === 1 ? 400 : 60) : 0);
    /* attackers like to hold the squares diagonal to the corners (a ring that stops escapes) */
    [10, 16, 64, 70, 2, 6, 18, 26, 54, 62, 74, 78].forEach(function (q) { if (b[q] === A) val -= 4; });
    return st.tur === 1 ? val : -val;
  }
  function ordna(st, ms) {
    return ms.slice().sort(function (x, y) {
      return ((y.vinst ? 4 : 0) + (y.tag ? 2 : 0)) - ((x.vinst ? 4 : 0) + (x.tag ? 2 : 0));
    });
  }

  /* ---- drawing: a reindeer-hide mat with stitched squares ---- */
  function pos(st, c) { var p = rc(c); return [50 + p[1] * 60, 50 + p[0] * 60]; }
  function ritaBrade(g, st, R) {
    R.svg('rect', { x: 2, y: 2, width: 576, height: 576, rx: 30, fill: '#8b6a4a' }, g);
    R.svg('rect', { x: 10, y: 10, width: 560, height: 560, rx: 24, fill: '#c9ab84' }, g);
    for (var i = 0; i < 14; i++) R.svg('ellipse', { cx: 40 + (i * 97) % 480, cy: 40 + (i * 157) % 480, rx: 18 + i % 4 * 5, ry: 8 + i % 3 * 3, fill: '#bf9f78', opacity: .6 }, g);
    var d = '';
    for (var k = 0; k <= 9; k++) d += 'M20 ' + (20 + k * 60) + 'H560M' + (20 + k * 60) + ' 20V560';
    R.svg('path', { d: d, fill: 'none', stroke: '#5b4026', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, g);
    var t = pos(st, TRON);
    R.svg('rect', { x: t[0] - 30, y: t[1] - 30, width: 60, height: 60, fill: '#a9845c' }, g);
    R.svg('path', { d: 'M' + (t[0] - 22) + ' ' + (t[1] - 22) + 'L' + (t[0] + 22) + ' ' + (t[1] + 22) + 'M' + (t[0] + 22) + ' ' + (t[1] - 22) + 'L' + (t[0] - 22) + ' ' + (t[1] + 22), stroke: '#5b4026', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, g);
    R.svg('rect', { x: 20, y: 20, width: 540, height: 540, fill: 'none', stroke: '#6e4f2f', 'stroke-width': 5, rx: 4 }, g);
  }
  function anfallare(g, x, y, R) {
    R.svg('circle', { cx: x, cy: y + 3, r: 23, fill: 'rgba(0,0,0,.18)' }, g);
    R.svg('circle', { cx: x, cy: y, r: 23, fill: '#4a3424', stroke: '#2a1c12', 'stroke-width': 2.5 }, g);
    /* the notches of Linnaeus's drawing */
    R.svg('path', { d: 'M' + (x - 10) + ' ' + (y - 20) + 'l4 8M' + (x + 10) + ' ' + (y - 20) + 'l-4 8M' + (x - 10) + ' ' + (y + 20) + 'l4 -8M' + (x + 10) + ' ' + (y + 20) + 'l-4 -8', stroke: '#c9ab84', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
  }
  function forsvarare(g, x, y, R) {
    R.svg('circle', { cx: x, cy: y + 3, r: 22, fill: 'rgba(0,0,0,.18)' }, g);
    R.svg('circle', { cx: x, cy: y, r: 22, fill: '#f3e3c4', stroke: '#7a5a36', 'stroke-width': 2.5 }, g);
    R.svg('circle', { cx: x, cy: y, r: 12, fill: 'none', stroke: '#c9a978', 'stroke-width': 2 }, g);
  }
  function kung(g, x, y, R) {
    R.svg('circle', { cx: x, cy: y + 4, r: 27, fill: 'rgba(0,0,0,.2)' }, g);
    R.svg('circle', { cx: x, cy: y, r: 27, fill: '#fff6df', stroke: '#7a5a36', 'stroke-width': 3 }, g);
    R.svg('circle', { cx: x, cy: y, r: 19, fill: '#e8b84a', stroke: '#7a5a36', 'stroke-width': 2 }, g);
    R.svg('path', { d: 'M' + x + ' ' + (y - 12) + 'L' + (x + 4) + ' ' + (y - 4) + 'L' + (x + 12) + ' ' + y + 'L' + (x + 4) + ' ' + (y + 4) + 'L' + x + ' ' + (y + 12) + 'L' + (x - 4) + ' ' + (y + 4) + 'L' + (x - 12) + ' ' + y + 'L' + (x - 4) + ' ' + (y - 4) + 'Z', fill: '#fff6df' }, g);
  }
  function ritaPjas(g, st, c, R) {
    var p = pos(st, c), v = st.b[c];
    if (v === A) anfallare(g, p[0], p[1], R);
    else if (v === D) forsvarare(g, p[0], p[1], R);
    else if (v === K) kung(g, p[0], p[1], R);
    else return false;
    return true;
  }
  function ikon(typ) {
    if (typ === 'a') return '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="23" fill="#4a3424" stroke="#2a1c12" stroke-width="2.5"/><path d="M20 10l4 8M40 10l-4 8M20 50l4 -8M40 50l-4 -8" stroke="#c9ab84" stroke-width="3.5" stroke-linecap="round"/></svg>';
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#fff6df" stroke="#7a5a36" stroke-width="3"/><circle cx="30" cy="30" r="19" fill="#e8b84a" stroke="#7a5a36" stroke-width="2"/><path d="M30 18L34 26L42 30L34 34L30 42L26 34L18 30L26 26Z" fill="#fff6df"/></svg>';
  }
  function info(st) {
    var a = 0, d = 0;
    st.b.forEach(function (v) { if (v === A) a++; else if (v === D) d++; });
    var v = vagar(st.b, st.kung);
    return [['Anfallare', a + ' av 16'], ['Försvarare', d + ' av 8'], ['Kungen ser kanten', v ? 'ja – ' + v + (v === 1 ? ' väg' : ' vägar') : 'nej']];
  }

  window.SPEL = {
    id: 'tablut', kort: 'tb',
    titel: 'Tablut', undertitel: 'Kungens flykt – ett brädspel från Sápmi, nedskrivet 1732',
    sidor: [
      { namn: 'Anfallarna', text: '16 mörka pjäser. Fånga kungen!', ikon: ikon('a') },
      { namn: 'Försvararna', text: 'Kungen och 8 ljusa. Få kungen till kanten!', ikon: ikon('k') }
    ],
    nivaer: { snall: { djup: 1, slump: 0.4 }, klurig: { djup: 2, slump: 0.05 }, mastare: { djup: 4, ms: 1600 } },
    nytt: function () { return mk({}); },
    drag: drag, gor: gor, slut: slut, varde: varde, ordna: ordna,
    geometri: function () { return { vb: [580, 580], hit: 30 }; },
    pos: pos, celler: function () { return 81; },
    ritaBrade: ritaBrade, ritaPjas: ritaPjas, info: info,
    varforInte: function (st, cell) {
      var v = st.b[cell];
      if (v && !egen(v, st.tur)) return 'Det är ' + (st.tur === 0 ? 'anfallarnas' : 'försvararnas') + ' tur.';
      if (v) return 'Den pjäsen kan inte flytta just nu.';
      if (cell === TRON) return 'Tronen i mitten är bara kungens.';
      return '';
    },
    kottenSager: function (st, m, G) {
      if (m.tag && m.tag.length) return 'Jag tog en pjäs! Din tur.';
      if (G.mig === 0 && vagar(st.b, st.kung)) return 'Kungen ser kanten … Din tur!';
      return 'Din tur!';
    },
    regler: [
      'Brädet har 9 × 9 rutor. Kungen och 8 försvarare står i mitten. 16 anfallare står vid kanterna.',
      'Anfallarna börjar. Sedan turas ni om.',
      'Alla pjäser går rakt, hur långt som helst – men inte över andra pjäser.',
      'Tronen i mitten är bara kungens. Andra pjäser får inte stå där eller gå över den.',
      'Ställ dig så att en fiende står mellan två av dina. Då är den tagen. Den tomma tronen hjälper till.',
      'Kungen hjälper försvararna att ta, men han kan bli tagen själv: av två anfallare på var sin sida. Bredvid tronen behövs tre, på tronen fyra.',
      'Försvararna vinner om kungen når kanten. Anfallarna vinner om de fångar kungen.',
      'Efter 75 drag var blir det oavgjort.'
    ],
    lektioner: [
      { rubrik: 'Gå rakt', text: 'Du är försvararna, de ljusa. Alla pjäser går rakt, hur långt som helst – men inte över någon. Flytta en ljus pjäs.',
        st: function () { return mk({ A: [3, 4, 5, 77], D: [22, 58], tur: 1 }); }, mal: function (m, st) { return st.b[m.sel] === D; },
        fel: 'Flytta en av de ljusa pjäserna med ring.', bra: 'Bra! Pjäserna går som tornet i schack.' },
      { rubrik: 'Ta en pjäs', text: 'Ställ en ljus pjäs så att den mörka hamnar mellan två ljusa. Då är den tagen! Flytta till rutan som lyser.',
        st: function () { return mk({ A: [33, 3, 77], D: [34, 59], tur: 1 }); }, visa: [32], mal: function (m) { return !!m.tag; },
        fel: 'Gå till rutan som lyser, så hamnar den mörka mellan två ljusa.', bra: 'Tagen! Att ställa sig bredvid är ofarligt – bara den som flyttar kan ta.' },
      { rubrik: 'Anfallarna tar också', text: 'Nu är du anfallarna, de mörka. Fånga den ljusa pjäsen mellan två mörka.',
        st: function () { return mk({ A: [47, 76, 3], D: [48, 22], tur: 0 }); }, visa: [49], mal: function (m) { return !!m.tag; },
        fel: 'Flytta en mörk pjäs till rutan som lyser.', bra: 'Bra! Båda sidor tar på samma sätt.' },
      { rubrik: 'Kungen flyr', text: 'Kungen är den stora pjäsen. Försvararna vinner om kungen når kanten. Hjälp kungen ut!',
        st: function () { return mk({ A: [6, 36, 74, 70], D: [58], K: 20, tur: 1 }); }, mal: function (m, st) { return m.sel === st.kung && kant(m.to); },
        fel: 'Flytta kungen ända ut till kanten, längs en fri rad.', bra: 'Kungen kom undan! Därför vaktar anfallarna kanterna.' },
      { rubrik: 'Fånga kungen', text: 'Du är anfallarna. En mörk pjäs står redan på ena sidan om kungen. Ställ en till på andra sidan, på rutan som lyser, så är kungen fångad!',
        st: function () { return mk({ A: [22, 60, 3, 77], D: [58], K: 23, tur: 0 }); }, visa: [24], mal: function (m) { return m.to === 24; },
        fel: 'Flytta en mörk pjäs till rutan som lyser.', bra: 'Kungen är fångad! Bredvid tronen behövs tre anfallare runt kungen, och på tronen fyra.' }
    ],
    lektionKlar: 'Anfallarna jagar, kungen flyr. Prova båda sidorna mot Kotten!',
    kultur: {
      plats: 'Sápmi, Lappland', kortPlats: 'Sápmi', kontinent: 'Europa', avstand: 'ca 80 mil från Stockholm – i Sverige', lat: 66.6, lon: 19.8,
      platsText: 'Linné skrev ner spelet i det lulesamiska området i Lappland, längs Lule älv. Sápmi är samernas land. Det sträcker sig över norra Sverige, Norge, Finland och Ryssland. Samerna är ett urfolk.',
      tid: { punkter: [{ ar: 1732 }], band: [{ fran: 400, till: 1732 }], text: 'Den röda pricken är 1732, när Carl von Linné skrev ner spelet. Det randiga fältet visar att spel i samma familj, tafl, spelades i Norden långt tidigare – men hur länge just Tablut hade spelats vet ingen.' },
      osaker: 'Vi vet inte säkert vad spelet hette. <i>Tablut</i> kan betyda ”att spela brädspel” på samiska – Linné kan ha tagit ordet för spelets namn. Hans anteckningar är korta, så reglerna i dag är tolkningar. Det vi vet kommer från en besökare, inte från samerna själva.',
      visste: [
        'Carl von Linné reste genom Lappland 1732. Han skrev ner reglerna på latin och ritade brädet.',
        'Brädet var 9 × 9 rutor, broderat på en matta av renskinn.',
        'Det är det enda spelet i tafl-familjen där reglerna skrevs ner medan det fortfarande spelades.',
        'När Linnés text översattes till engelska 1811 blev det fel: där stod att kungen bara kan fångas av fyra anfallare. Många spelade länge efter de felaktiga reglerna.'
      ],
      ord: [{ ord: 'gånågis', lang: 'smj', sprak: 'Lulesamiska', betyder: 'kung (Linné stavade konakis)', uttal: 'gå-nå-gis' }],
      slakt: '<b>Tafl-familjen, jaktspel</b>: en kung försöker fly medan många anfallare jagar. Släktingar: hnefatafl (Norden), tawlbwrdd (Wales), brandubh (Irland). Få mot många finns också i Tigerjakten (Nepal).',
      material: '<h2>Av vad?</h2><p>Linnés bräde var ett renskinn med broderade rutor. I hans teckning har anfallarnas pjäser skåror – därför har de mörka pjäserna det här också.</p>'
    },
    vuxen: '<p><b>Tablut</b> är det brädspel som Carl von Linné skrev ner i det lulesamiska området 1732 – det enda spelet i den nordiska tafl-familjen vars regler skrevs ner medan det spelades. Kungen och hans försvarare ska fly till kanten; anfallarna ska fånga kungen.</p><p>Barnet lär sig reglerna steg för steg, spelar mot Kotten (Snäll, Klurig, Mästare) eller mot en kompis. Passar åk 4–9. Kulturtexten är skriven med försiktighet och bör granskas av en samisk institution innan den används i undervisning. Inga konton, inget lämnar enheten, fungerar utan nät.</p>'
  };
})();
