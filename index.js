const $ = id => document.getElementById(id);
// fit, wasser, kachel und calm kommen aus bilder.js

// Link zur Winchallenge: ab diesem Zeitpunkt ist er weg
$('winchallenge').hidden = Date.now() > Date.parse('2026-12-29T06:00');

// Alle Lernzettel als Karten, am Ende eine zur Übersicht
FAECHER.forEach(f => f.zettel.forEach(z => $('sheets').append(kachel(z.titel, z.info ? f.name + ', ' + z.info : f.name, z.datei, z.bild || kuerzel(f.name)))));
$('sheets').append(kachel('Alle Fächer', FAECHER.length + ' Fächer im Überblick', 'lernzettel-uebersicht.html', 'pfeil'));
$('sheets').lastChild.firstChild.classList.add('sonne');

// Formelsammlung auf der Seite ein- und ausblenden
$('pdf-button').addEventListener('click', function () {
    const box = $('pdf-container'), open = box.hidden;
    box.hidden = !open;
    this.textContent = open ? 'PDF schließen' : 'PDF hier öffnen';
    this.setAttribute('aria-expanded', open);
    if (open) { $('pdf-viewer').src = 'Formelsammlung.pdf'; box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' }); }
});

// Code-Vorlagen kopieren
document.querySelectorAll('.copy').forEach(btn => btn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(btn.closest('.snippet').querySelector('pre').innerText);
        btn.textContent = 'Kopiert';
    } catch (e) {
        btn.textContent = 'Bitte von Hand markieren';
    }
    setTimeout(() => { btn.textContent = 'Kopieren'; }, 1800);
}));

/* ---------- Schriftzug aus Linien ----------
   Jede Linie ist wie eine Saite. Maus oder Finger stoßen sie an, die Welle läuft durch und klingt ab. */
{
    const cv = $('lines'), title = document.querySelector('.hero h1');
    // Umrisse von "leolets" und "player" (Mona Sans, SIL Open Font License) und ihre Breiten
    const WORD = [
        ['M0 0V-729H182V0ZM583 9Q482 9 410 -25Q337 -59 299 -121Q260 -183 260 -266Q260 -354 300 -417Q341 -480 414 -513Q487 -547 586 -547Q696 -547 770 -507Q844 -467 878 -396Q912 -324 902 -227H451Q452 -191 470 -167Q488 -142 520 -130Q552 -117 593 -117Q639 -117 674 -133Q709 -149 719 -174H898Q887 -116 844 -75Q802 -34 734 -12Q667 9 583 9ZM446 -315 440 -325H728L720 -316Q720 -352 704 -377Q688 -401 658 -414Q629 -427 586 -427Q544 -427 513 -413Q482 -400 465 -375Q448 -350 446 -315ZM1277 10Q1204 10 1144 -9Q1084 -27 1041 -63Q998 -99 974 -151Q951 -202 951 -269Q951 -357 992 -419Q1033 -482 1106 -515Q1179 -548 1277 -548Q1351 -548 1411 -529Q1471 -511 1514 -475Q1557 -439 1580 -387Q1603 -335 1603 -269Q1603 -182 1563 -119Q1523 -56 1450 -23Q1377 10 1277 10ZM1277 -129Q1324 -129 1356 -146Q1389 -163 1406 -195Q1422 -226 1422 -269Q1422 -301 1413 -327Q1403 -354 1385 -372Q1366 -390 1339 -400Q1312 -410 1277 -410Q1231 -410 1199 -393Q1167 -376 1150 -344Q1133 -312 1133 -269Q1133 -236 1143 -211Q1152 -185 1171 -167Q1189 -148 1216 -139Q1242 -129 1277 -129ZM1680 0V-729H1862V0ZM2263 9Q2162 9 2090 -25Q2017 -59 1979 -121Q1940 -183 1940 -266Q1940 -354 1980 -417Q2021 -480 2094 -513Q2167 -547 2266 -547Q2376 -547 2450 -507Q2524 -467 2558 -396Q2592 -324 2582 -227H2131Q2132 -191 2150 -167Q2168 -142 2200 -130Q2232 -117 2273 -117Q2319 -117 2354 -133Q2389 -149 2399 -174H2578Q2567 -116 2524 -75Q2482 -34 2414 -12Q2347 9 2263 9ZM2126 -315 2120 -325H2408L2400 -316Q2400 -352 2384 -377Q2368 -401 2338 -414Q2309 -427 2266 -427Q2224 -427 2193 -413Q2162 -400 2145 -375Q2128 -350 2126 -315ZM2863 0Q2792 0 2756 -37Q2720 -74 2720 -144V-402H2622V-538H2720V-672L2898 -706V-538H3031V-402H2898V-196Q2898 -172 2910 -163Q2922 -154 2943 -154H3031V0ZM3376 10Q3306 10 3252 -2Q3199 -15 3162 -38Q3125 -62 3105 -96Q3085 -129 3082 -171H3260Q3262 -147 3276 -131Q3290 -115 3317 -107Q3343 -98 3381 -98Q3432 -98 3460 -112Q3487 -125 3487 -152Q3487 -174 3476 -185Q3465 -195 3439 -200Q3413 -205 3365 -210Q3269 -219 3211 -236Q3153 -254 3127 -286Q3100 -318 3100 -372Q3100 -426 3133 -465Q3166 -504 3228 -526Q3290 -548 3378 -548Q3456 -548 3515 -528Q3574 -508 3609 -470Q3644 -431 3649 -375H3478Q3475 -397 3462 -411Q3448 -426 3427 -433Q3406 -440 3377 -440Q3332 -440 3304 -427Q3276 -415 3276 -387Q3276 -368 3289 -358Q3301 -348 3330 -343Q3358 -338 3404 -333Q3501 -325 3558 -308Q3616 -290 3641 -256Q3666 -223 3666 -164Q3666 -112 3635 -72Q3603 -33 3539 -12Q3475 10 3376 10Z', 3666],
        ['M0 167V-538H172L178 -457H184Q208 -497 257 -522Q306 -546 382 -546Q441 -546 489 -527Q537 -508 572 -472Q607 -436 626 -384Q645 -333 645 -268Q645 -183 612 -121Q579 -59 520 -24Q460 10 381 10Q338 10 300 -1Q263 -13 234 -33Q205 -53 188 -82H182V167ZM326 -127Q367 -127 398 -144Q428 -160 446 -192Q463 -224 463 -268Q463 -314 446 -345Q429 -377 398 -393Q367 -410 326 -410Q280 -410 248 -393Q216 -376 199 -347Q182 -318 182 -281V-258Q182 -222 199 -192Q216 -162 248 -145Q281 -127 326 -127ZM724 0V-729H906V0ZM1248 10Q1189 10 1140 -10Q1092 -29 1057 -66Q1022 -102 1003 -154Q984 -205 984 -268Q984 -354 1017 -417Q1050 -479 1110 -513Q1169 -546 1247 -546Q1299 -546 1337 -535Q1375 -524 1403 -504Q1430 -484 1445 -457H1452L1457 -538H1630V0H1448V-82H1441Q1416 -40 1364 -15Q1312 10 1248 10ZM1304 -127Q1349 -127 1381 -145Q1414 -162 1431 -192Q1448 -222 1448 -258V-281Q1448 -318 1431 -347Q1414 -376 1381 -393Q1349 -410 1304 -410Q1263 -410 1233 -393Q1202 -377 1184 -346Q1167 -314 1167 -268Q1167 -224 1184 -192Q1201 -160 1232 -144Q1263 -127 1304 -127ZM1746 167V25H1818Q1850 25 1871 19Q1891 13 1904 2Q1917 -9 1925 -26L1939 -54V-33L1687 -538H1881L1976 -309L2018 -202H2027L2067 -309L2158 -538H2346L2081 26Q2057 78 2023 109Q1989 140 1944 153Q1899 167 1839 167ZM2694 9Q2593 9 2521 -25Q2448 -59 2410 -121Q2371 -183 2371 -266Q2371 -354 2411 -417Q2452 -480 2525 -513Q2598 -547 2697 -547Q2807 -547 2881 -507Q2955 -467 2989 -396Q3023 -324 3013 -227H2562Q2563 -191 2581 -167Q2599 -142 2631 -130Q2663 -117 2704 -117Q2750 -117 2785 -133Q2820 -149 2830 -174H3009Q2998 -116 2955 -75Q2913 -34 2845 -12Q2778 9 2694 9ZM2557 -315 2551 -325H2839L2831 -316Q2831 -352 2815 -377Q2799 -401 2769 -414Q2740 -427 2697 -427Q2655 -427 2624 -413Q2593 -400 2576 -375Q2559 -350 2557 -315ZM3095 0V-538H3260L3266 -455H3273Q3290 -496 3327 -521Q3364 -546 3417 -546Q3430 -546 3441 -546Q3452 -545 3461 -544V-380Q3450 -383 3437 -384Q3424 -385 3412 -385Q3370 -385 3340 -371Q3310 -357 3294 -326Q3277 -296 3276 -246V0Z', 3461]
    ];
    const SPACE = 76, TOP = 729, LOW = 167, XH = 540, CELL = 9;
    let c, W, H, gap, runs, see, born = 0, before = 0, rest = 0, busy = false, seen = true;

    function setup(ctx, w, h, k) {
        c = ctx; W = w; H = h; c.setTransform(k, 0, 0, k, 0, 0);
        const box = title.getBoundingClientRect(), home = cv.getBoundingClientRect(), two = W < 700;
        const s = box.width / (two ? Math.max(WORD[0][1], WORD[1][1]) : WORD[0][1] + SPACE + WORD[1][1]);
        const left = box.left - home.left, size = (TOP + LOW) * s, step = size * .84;
        let base = box.top - home.top + (box.height - size - (two ? step : 0)) / 2 + TOP * s;
        gap = Math.max(4, Math.round(XH * s / 16));
        // Text einmal unsichtbar malen und daraus lesen, wo die Linien dick werden
        const m = document.createElement('canvas'); m.width = W; m.height = H;
        const q = m.getContext('2d', { willReadFrequently: true });
        [[left, base], two ? [left, base + step] : [left + (WORD[0][1] + SPACE) * s, base]].forEach(([x, y], i) => { q.setTransform(s, 0, 0, s, x, y); q.fill(new Path2D(WORD[i][0])); });
        const px = q.getImageData(0, 0, m.width, m.height).data;
        const ink = (x, y) => { let n = 0; for (let i = -1; i < 2; i++) n += px[((Math.min(m.height - 1, Math.max(0, y + i)) | 0) * m.width + (x | 0)) * 4 + 3] || 0; return n / 765; };
        runs = [];
        for (let y = gap / 2; y < H; y += gap) {
            const row = []; let run = null;
            for (let x = 0; x < W; x += 1.5) { const t = (ink(x - 1, y) + 2 * ink(x, y) + ink(x + 1, y)) / 4; if (t > .04) { run || row.push(run = []); run.push(x, t); } else run = null; }
            runs.push(row);
        }
        see = wasser(W, H, CELL);
        wake();
    }
    function push(x, y, a, size) { see.push(x, y, a, size); wake(); }
    function draw(grown) {
        c.clearRect(0, 0, W, H);
        const fade = c.createLinearGradient(0, 0, 0, H);
        [[0, 0], [.2, .55], [.45, 1], [.72, 1], [1, 0]].forEach(([p, a]) => fade.addColorStop(p, `rgba(74,72,65,${a})`));
        const thin = new Path2D(), thick = new Path2D();
        for (let r = 0; r < runs.length; r++) {
            const y = (r + .5) * gap, at = see.line(y);
            thin.moveTo(0, y + at(0)); for (let x = 8; x < W + 8; x += 8) thin.lineTo(x, y + at(Math.min(x, W)));
            for (const run of runs[r]) {
                const T = gap * .41, g = grown >= 1 ? 1 : Math.min(1, Math.max(0, grown * 1.7 - run[0] / W * .7)), n = run.length;
                if (!g) continue;
                for (let i = 0; i < n; i += 2) thick[i ? 'lineTo' : 'moveTo'](run[i], y + at(run[i]) - run[i + 1] * T * g);
                for (let i = n - 2; i >= 0; i -= 2) thick.lineTo(run[i], y + at(run[i]) + run[i + 1] * T * g);
            }
        }
        c.strokeStyle = fade; c.lineWidth = 1; c.stroke(thin);
        c.fillStyle = '#edeae3'; c.fill(thick);
    }
    function frame(now) {
        const grown = calm ? 1 : Math.min(1, (now - born) / 1100);
        rest = Math.min(50, rest + now - before); before = now;
        let e = 1; while (rest > 0) { e = see.move(); rest -= 7; }
        busy = seen && (grown < 1 || e > .02);
        if (!busy) see.still();
        draw(1 - (1 - grown) ** 3);
        if (busy) requestAnimationFrame(frame);
    }
    function wake() {
        if (busy || !see) return;
        if (calm) return draw(1);
        busy = true; before = performance.now(); rest = 0; born = born || before;
        requestAnimationFrame(frame);
    }
    fit(cv, setup);
    if (!calm) {
        let last = null;
        const hero = cv.parentElement;
        hero.addEventListener('pointermove', e => {
            const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
            if (last) { const d = Math.hypot(x - last[0], y - last[1]); if (d < 5) return; if (d < 400) push(x, y, Math.min(15, 3 + d * .4) * (y < last[1] ? -1 : 1), 34); }
            last = [x, y];
        });
        hero.addEventListener('pointerleave', () => { last = null; });
        hero.addEventListener('pointerdown', e => { const b = cv.getBoundingClientRect(); push(e.clientX - b.left, e.clientY - b.top, 20, 34); });
        new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(cv);
        // ab und zu fällt ein Tropfen hinein
        const drop = () => { if (seen && !document.hidden && !busy) push(W * (.12 + Math.random() * .76), H * (.35 + Math.random() * .4), 17, 38); };
        setTimeout(() => push(W * .24, H * .55, 20, 40), 900);
        setInterval(drop, 6500);
    }
}

/* ---------- Handschrift ----------
   Schreibt Strich für Strich mit, was man eintippt. Wer im Studio seine Buchstaben gelernt hat, sieht hier seine eigene Schrift. */
{
    const cv = $('sheet'), feld = $('satz'), stift = $('stift'), hand = {}, eigen = [];
    for (const ch in SCHRIFT) { const [w, s] = SCHRIFT[ch].split(';'); hand[ch] = [{ w: w / 100, s: s ? s.split('|').map(t => t.split(' ').map(n => n / 100)) : [], schraeg: .14 }]; }
    try {
        for (const r of JSON.parse(localStorage.getItem('hs.profile')).rounds) for (const ch in r) if (r[ch] && r[ch].length) {
            const xs = r[ch].flatMap(a => a.filter((_, i) => i % 2 === 0)), x0 = Math.min(...xs);
            (eigen[ch] = eigen[ch] || []).push({ w: Math.max(...xs) - x0 + .12, s: r[ch].map(a => a.map((n, i) => i % 2 ? n : n - x0)), schraeg: 0 });
        }
        if ([...'DiesrTxtwudgp'].every(ch => eigen[ch])) Object.assign(hand, eigen);
    } catch (e) { /* noch nichts gelernt: dann bleibt die Beispielschrift */ }

    // Zeichen, die es nicht gibt: ähnliche nehmen, Hochzahlen klein und oben, der Rest fällt weg
    const ersatz = { '„': '"', '“': '"', '”': '"', '‚': ',', '‘': "'", '’': "'", '–': '-', '×': 'x', 'ẞ': 'ß' };
    for (const ch in ersatz) hand[ch] = hand[ersatz[ch]];
    for (const [ch, von] of [['²', '2'], ['³', '3']]) hand[ch] = hand[von].map(g => ({ ...g, w: g.w * .62, s: g.s.map(a => a.map((n, i) => n * .55 - (i % 2 ? .4 : 0))) }));
    const zeichen = ch => hand[ch] || [{ w: 0, s: [], schraeg: 0 }];

    // weiche Kurve durch die Stützpunkte
    const kurve = p => {
        const n = p.length / 2, o = [[p[0], p[1]]], P = (i, k) => p[Math.min(n - 1, Math.max(0, i)) * 2 + k];
        for (let i = 0; i < n - 1; i++) for (let s = 1; s <= 8; s++) { const t = s / 8; o.push([0, 1].map(k => .5 * (2 * P(i, k) + (P(i + 1, k) - P(i - 1, k)) * t + (2 * P(i - 1, k) - 5 * P(i, k) + 4 * P(i + 1, k) - P(i + 2, k)) * t * t + (3 * P(i, k) - P(i - 1, k) - 3 * P(i + 1, k) + P(i + 2, k)) * t * t * t))); }
        return o;
    };
    // kleine Unregelmäßigkeiten, für denselben Buchstaben immer gleich
    const wackel = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) - .5; };
    let c, W, H, k, E, zeile, rand, reihe = 1, schluss = 0, weg = [], fertig = 0, vorher = 0, gestartet = false, laeuft = false;

    const breit = w => [...w].reduce((n, ch) => n + zeichen(ch)[0].w, 0);
    // Text umbrechen und in Punkte umrechnen: x, y, neuer Strich?, Länge bis hier
    function setzen(text) {
        const reihen = Math.max(2, Math.floor((H - 20) / zeile));
        let E2 = E, zeilen;
        for (;; E2 *= .92) {
            zeilen = ['']; const platz = (W - 2 * rand) / E2;
            for (const w of text.split(/(?<= )/)) breit(zeilen.at(-1) + w.trimEnd()) > platz && zeilen.at(-1) ? zeilen.push(w) : zeilen[zeilen.length - 1] += w;
            if (E2 < E * .4 || (zeilen.length <= reihen && zeilen.every(z => breit(z.trimEnd()) <= platz))) break;
        }
        const neu = []; let nr = 0, lang = 0; reihe = zeilen.length;
        zeilen.forEach((z, l) => {
            let x = rand;
            for (const ch of z) {
                const g = zeichen(ch), b = g[nr % g.length], a = wackel(nr * 3 + 1) * .07, q = 1 + wackel(nr * 3 + 2) * .07, dy = wackel(nr * 3 + 3) * .035;
                for (const s of b.s) kurve(s).forEach(([px, py], i) => {
                    const X = px * q - py * b.schraeg, Y = py * q, p = [x + (X * Math.cos(a) - Y * Math.sin(a)) * E2, zeile * (l + 1) - 3 + (X * Math.sin(a) + Y * Math.cos(a) + dy) * E2, i === 0], v = neu.at(-1);
                    lang += v ? Math.hypot(p[0] - v[0], p[1] - v[1]) * (i ? 1 : .35) : 0; p.push(lang); neu.push(p);
                });
                x += b.w * E2 * (1 + wackel(nr * 5) * .05); nr++;
            }
            schluss = x;
        });
        // was schon dasteht, bleibt stehen
        let n = 0; while (n < fertig && n < neu.length && neu[n][0] === weg[n][0] && neu[n][1] === weg[n][1]) n++;
        weg = neu; fertig = 0; c.clearRect(0, 0, W, H);
        c.strokeStyle = '#c3cadb'; c.lineWidth = 1.5; c.beginPath();
        for (let y = zeile; y < H; y += zeile) { c.moveTo(0, Math.round(y) + .25); c.lineTo(W, Math.round(y) + .25); }
        c.stroke();
        c.strokeStyle = '#1f3fae'; c.lineWidth = Math.max(2.4, E2 * .058); c.lineCap = c.lineJoin = 'round';
        strich(calm ? weg.length : n);
    }
    function strich(bis) {
        c.beginPath();
        for (let i = Math.max(1, fertig); i < bis; i++) if (!weg[i][2]) { c.moveTo(weg[i - 1][0], weg[i - 1][1]); c.lineTo(weg[i][0], weg[i][1]); }
        c.stroke(); fertig = Math.max(fertig, bis);
    }
    function halten(ab) {
        let [x, y] = weg[Math.min(fertig, weg.length) - 1] || [rand, zeile * .7], dreh = 36, da = 1;
        const klein = Math.min(1, E / 92), lang = 230 * klein;
        if (ab) {                                    // fertig: in die nächste freie Zeile legen, sonst hinter den Text
            dreh = 83;
            if (zeile * (reihe + 1) < H + 4) { x = W - rand - lang; y = zeile * (reihe + 1) - 14 * klein; }
            else if (schluss + E * .3 + lang < W) { x = schluss + E * .3; y = zeile * reihe - 14 * klein; }
            else da = 0;
        }
        stift.style.opacity = da; stift.style.transition = ab ? 'transform .6s cubic-bezier(.3, 0, .2, 1), opacity .3s' : 'opacity .3s';
        stift.style.transform = `translate(${x}px, ${y}px) rotate(${dreh}deg) scale(${klein})`;
    }
    function schreiben(jetzt) {
        const offen = weg.length ? weg.at(-1)[3] - (weg[Math.max(0, fertig - 1)] || weg[0])[3] : 0, ziel = (weg[Math.max(0, fertig - 1)] || [0, 0, 0, 0])[3] + Math.min(40, jetzt - vorher) * E * .0145 * (1 + offen / E / 34);
        vorher = jetzt;
        let n = fertig; while (n < weg.length && weg[n][3] <= ziel) n++;
        strich(Math.max(n, Math.min(weg.length, fertig + 1)));
        laeuft = fertig < weg.length; halten(!laeuft);
        if (laeuft) requestAnimationFrame(schreiben);
    }
    const los = () => { if (calm || laeuft || !gestartet) return; laeuft = true; vorher = performance.now(); requestAnimationFrame(schreiben); };
    fit(cv, (ctx, w, h, dpr) => {
        c = ctx; W = w; H = h; k = dpr; c.setTransform(k, 0, 0, k, 0, 0);
        rand = parseFloat(getComputedStyle(document.querySelector('.papier .kopf')).paddingLeft);
        // so groß, dass der erste Satz am PC in eine Zeile passt und am Handy in zwei
        E = Math.min(118, (W - 2 * rand) / breit(W > 700 ? 'Dieser Text wurde getippt.' : 'wurde getippt.') * .97); zeile = E * 1.18;
        const da = gestartet && !laeuft; fertig = 0; setzen(feld.value); if (da) { strich(weg.length); halten(true); }
    });
    feld.addEventListener('input', () => { setzen(feld.value); if (!weg.length) halten(true); los(); });
    if (!calm) new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); gestartet = true; los(); } }, { threshold: .5 }).observe(cv);
}

/* ---------- LCD ----------
   Zeigt den Text so, wie ihn ein echtes 16x2-Display (HD44780) zeigt, und baut den passenden Code. */
{
    const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + 'äöüß°';
    const DOTS = '00000004444004aaa0000aavavaa4fke5u4op248j3cik8lidc4800002488842842224804lel40044v4400000c48000v00000000cc01248g0ehjlphe4c4444eeh1248vv2421he26aiv22vgu11he68guhhev124888ehhehheehhf12c0cc0cc00cc0c48248g84200v0v008421248eh12404eh1dlleehhhvhhuhhuhhuehggghesihhhisvgguggvvggugggehgnhhfhhhvhhhe44444e72222ichikokihggggggvhrllhhhhhpljhhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhlllahha4ahhhhha444v1248gve88888ehav4v44e22222e4ah0000000000v842000000e1fhfggmphhu00egghe11djhhf00ehvge698s8880fhhf1eggmphhh40c444e20622icggikokic44444e00qllhh00mphhh00ehhhe00uhugg00djf1100mpggg00ege1u88s889600hhhjd00hhha400hhlla00ha4ah00hhf1e00v248v244844244444448442448042v240a0e1fhfa0ehhhea0hhhjd0ehuhugsks0000';
    const CODE = { 'ä': '\\341', 'ö': '\\357', 'ü': '\\365', 'ß': '\\342', '°': '\\337', '"': '\\"', '\\': '\\\\', '%': '%%' };
    const cv = $('lcd'), inputs = [$('lcd-1'), $('lcd-2')], B = 95, soll = new Float32Array(B * 17), ist = new Float32Array(B * 17);
    const text = i => [...inputs[i].value.replace(/[ÄÖÜ]/g, x => x.toLowerCase())].filter(x => CHARS.includes(x)).join('').slice(0, 16);
    let c, W, H, p, dpr, matt, hell, zeigt = calm ? 32 : 0, aktiv = 0, blink = false, finger = null, an = false;

    const jeden = f => { for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) f((r * 9 + y) * B + i * 6 + x, i * 6 + x, r * 9 + y, r, i, x, y); };
    fit(cv, (ctx, w, h, k) => {
        c = ctx; W = w; H = h; dpr = k; p = Math.min(w / 98, h / 20);
        const neu = (b, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(b * k), height: Math.ceil(h * k) });
        // Hintergrund mit allen dunklen Punkten und ein leuchtender Punkt als Stempel
        matt = neu(w, h); const m = matt.getContext('2d'); m.scale(k, k); m.fillStyle = 'rgba(255, 210, 62, .105)'; m.beginPath();
        jeden((n, x, y) => { const [X, Y] = ort(x, y); m.moveTo(X + p * .41, Y); m.arc(X, Y, p * .41, 0, 7); }); m.fill();
        hell = neu(p * 4, p * 4); const q = hell.getContext('2d'); q.scale(k, k);
        const g = q.createRadialGradient(p * 2, p * 2, p * .3, p * 2, p * 2, p * 2); g.addColorStop(0, 'rgba(255, 190, 40, .15)'); g.addColorStop(1, 'rgba(255, 180, 30, 0)');
        q.fillStyle = g; q.fillRect(0, 0, p * 4, p * 4); q.fillStyle = '#ffd23e'; q.beginPath(); q.arc(p * 2, p * 2, p * .44, 0, 7); q.fill();
        ziel(); if (calm) ist.set(soll); malen();
    });
    const ort = (x, y) => [(W - (B - 1) * p) / 2 + x * p, (H - 16 * p) / 2 + y * p];
    function ziel() {
        const t = [text(0), text(1)];
        jeden((n, X, Y, r, i, x, y) => {
            const nr = i + (r ? t[0].length : 0), bits = nr < zeigt && y < 7 ? parseInt(DOTS[CHARS.indexOf(t[r][i] || ' ') * 7 + y], 32) : 0;
            soll[n] = bits >> (4 - x) & 1 || (blink && y === 7 && r === aktiv && i === Math.min(15, t[r].length) && zeigt >= nr) ? 1 : 0;
        });
    }
    function malen() {
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(matt, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        let rest = 0;
        jeden((n, x, y) => {
            const [X, Y] = ort(x, y); rest = Math.max(rest, Math.abs(soll[n] - ist[n])); ist[n] += (soll[n] - ist[n]) * (calm ? 1 : .2);
            const a = Math.max(ist[n], finger ? .75 * Math.exp(-((X - finger[0]) ** 2 + (Y - finger[1]) ** 2) / (p * p * 26)) : 0);
            if (a > .02) { c.globalAlpha = a; c.drawImage(hell, X - p * 2, Y - p * 2, p * 4, p * 4); }
        });
        return rest > .01;
    }
    const los = () => { if (an || !c) return; an = true; requestAnimationFrame(function lauf() { an = malen(); if (an) requestAnimationFrame(lauf); }); };
    function update() {
        const out = $('lcd-code'), t = [text(0), text(1)];
        out.textContent = '';
        t.forEach((s, r) => {
            if (!s && (r || t[1])) return;
            const em = document.createElement('em');
            em.textContent = [...s].map(x => CODE[x] || x).join('');
            out.append(`${out.textContent ? '\n' : ''}display.setCursor(0, ${r});\ndisplay.printf("`, em, '");');
        });
        $('lcd-hint').hidden = !/[äöüß°]/.test(t.join(''));
        cv.setAttribute('aria-label', 'Vorschau vom Display: ' + t.join(' / '));
        ziel(); los();
    }
    inputs.forEach((i, r) => { i.addEventListener('input', () => { aktiv = r; zeigt = 32; update(); }); i.addEventListener('focus', () => { aktiv = r; }); });
    update();
    if (!calm) {
        cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); finger = [e.clientX - b.left, e.clientY - b.top]; los(); });
        cv.addEventListener('pointerleave', () => { finger = null; los(); });
        // beim ersten Hinsehen tippt sich der Text ein, danach blinkt der Cursor
        let da = false;
        new IntersectionObserver(([e]) => { da = e.isIntersecting; }, { threshold: .6 }).observe(cv);
        setInterval(() => { if (da && zeigt < 32) { zeigt++; ziel(); los(); } }, 85);
        setInterval(() => { if (!da) return; blink = !blink; ziel(); los(); }, 530);
    }
}
