const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Link zur Winchallenge: ab diesem Zeitpunkt ist er weg
$('winchallenge').hidden = Date.now() > Date.parse('2026-12-29T06:00');

// Alle Lernzettel als Kacheln, am Ende eine zur Übersicht
FAECHER.forEach(f => f.zettel.forEach(z => $('sheets').append(kachel(z.titel, z.info ? f.name + ', ' + z.info : f.name, z.datei, z.bild))));
$('sheets').append(kachel('Alle Fächer', FAECHER.length + ' Fächer im Überblick', 'lernzettel-uebersicht.html', 'stapel'));
$('sheets').lastChild.className = 'rest';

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

// Zeichenfläche scharf auf die Bildschirmauflösung stellen, neu zeichnen bei anderer Breite
function fit(canvas, draw) {
    let last = 0;
    new ResizeObserver(() => {
        const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(devicePixelRatio || 1, 2.5);
        if (!w || w === last) return;
        last = w; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k);
        draw(canvas.getContext('2d'), w, h, k);
    }).observe(canvas);
}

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
    let c, W, H, gap, runs, gw, gh, u, v, born = 0, before = 0, rest = 0, busy = false, seen = true;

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
        gw = Math.ceil(W / CELL) + 3; gh = Math.ceil(H / CELL) + 3;
        u = new Float32Array(gw * gh); v = new Float32Array(gw * gh);
        wake();
    }
    // Wellengleichung auf einem groben Raster, am Rand gedämpft
    function move() {
        for (let j = 1; j < gh - 1; j++) for (let i = 1, n = j * gw + 1; i < gw - 1; i++, n++) v[n] = (v[n] + .2 * (u[n - 1] + u[n + 1] + u[n - gw] + u[n + gw] - 4 * u[n])) * (i < 4 || j < 3 || i > gw - 5 || j > gh - 4 ? .9 : .99);
        let e = 0;
        for (let n = 0; n < u.length; n++) { u[n] += v[n]; e = Math.max(e, Math.abs(v[n])); }
        return e;
    }
    function push(x, y, a, size) {
        const reach = size / CELL * 2, cx = x / CELL, cy = y / CELL;
        for (let j = Math.max(1, cy - reach | 0); j < Math.min(gh - 1, cy + reach); j++) for (let i = Math.max(1, cx - reach | 0); i < Math.min(gw - 1, cx + reach); i++)
            u[j * gw + i] += a * Math.exp(-2 * ((i - cx) ** 2 + (j - cy) ** 2) * (CELL / size) ** 2);
        wake();
    }
    function draw(grown) {
        c.clearRect(0, 0, W, H);
        const fade = c.createLinearGradient(0, 0, 0, H);
        [[0, 0], [.2, .55], [.45, 1], [.72, 1], [1, 0]].forEach(([p, a]) => fade.addColorStop(p, `rgba(74,72,65,${a})`));
        const rows = runs.length, up = new Float32Array(gw), at = x => { const p = x / CELL, i = p | 0; return up[i] + (up[i + 1] - up[i]) * (p - i); };
        const thin = new Path2D(), thick = new Path2D();
        for (let r = 0; r < rows; r++) {
            const y = (r + .5) * gap, p = y / CELL, j = p | 0, f = p - j;
            for (let i = 0, n = j * gw; i < gw; i++, n++) up[i] = u[n] * (1 - f) + u[n + gw] * f;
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
        let e = 1; while (rest > 0) { e = move(); rest -= 7; }
        busy = seen && (grown < 1 || e > .02);
        if (!busy) { u.fill(0); v.fill(0); }
        draw(1 - (1 - grown) ** 3);
        if (busy) requestAnimationFrame(frame);
    }
    function wake() {
        if (busy || !u) return;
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
   Schreibt den getippten Satz Strich für Strich. Wer im Studio seine Buchstaben gelernt hat, sieht hier seine eigene Schrift. */
{
    const LINES = ['Dieser Text', 'wurde getippt.'];
    // Striche aus EMS Pepita (nach Pecita von Philippe Cochy, SIL Open Font License): Breite;x y x y|nächster Strich
    const PEN = {
        D: '53;2 -11 1 -27 1 -39 3 -50 7 -58 15 -61 24 -61 33 -57 41 -50 43 -40 42 -32 35 -23 4 3',
        i: '23;2 -34 -1 -19 0 -7 7 0 17 -2 20 -3 23 -8|6 -59 9 -54',
        e: '32;1 -8 12 -10 21 -19 22 -27 19 -32 10 -34 -1 -27 -3 -16 -1 -9 7 -1 19 0 30 -4|30 -5 32 -8',
        s: '54;0 -8 5 -15 16 -27 26 -33 32 -35 39 -32 45 -25 46 -14 41 -5 30 0 24 -1 21 -4',
        r: '51;2 -21 0 -28 7 -33 19 -34 28 -31 31 -20 34 -7 38 -1 46 -1 48 -3 51 -8',
        ' ': '38;',
        T: '50;1 -60 16 -61 30 -61 38 -58 44 -56 46 -54 44 -53 39 -53 31 -50 21 -39 18 -27 18 -15 22 0',
        x: '66;12 -33 32 -9 41 -4 52 -4 57 -13 56 -25 48 -31 39 -31 31 -23 23 -6 17 14',
        t: '38;14 -68 13 -19 15 -8 22 0 30 -2 36 -4 38 -8|2 -34 16 -34 30 -36',
        w: '95;15 -31 14 -13 17 -4 25 0 34 -4 42 -14 52 -31 52 -18 56 -8 61 -7 71 -11 80 -19 87 -28 88 -35 89 -24 93 -19',
        u: '65;13 -27 11 -14 15 -4 24 0 35 -4 41 -13 44 -31 46 -10 52 -1 59 -1 63 -4 65 -8',
        d: '52;31 -29 21 -34 11 -31 3 -22 -1 -12 2 -2 13 -1 23 -9 29 -21 36 -48 39 -75 35 -15 36 -7 43 0 46 0 48 -1 52 -8',
        g: '34;28 -30 21 -34 11 -32 3 -25 3 -14 13 -1 21 9 27 20 27 36 19 42 10 40 7 31 12 18 32 -3 34 -8',
        p: '65;37 -2 44 0 49 -1 54 -7 57 -20 53 -30 44 -35 33 -30 26 -22 20 -5 14 42 14 5 13 -12 10 -19 6 -20 3 -19 2 -15 0 -8',
        '.': '21;9 -2 9 1 13 1 13 -2 9 -2'
    };
    const hand = {};
    for (const ch in PEN) { const [w, s] = PEN[ch].split(';'); hand[ch] = { w: w / 70, s: s ? s.split('|').map(t => t.split(' ').map(n => n / 70)) : [] }; }
    try {
        const own = {}, rounds = JSON.parse(localStorage.getItem('hs.profile')).rounds;
        for (const ch of LINES.join('').replaceAll(' ', '')) {
            const s = rounds.map(r => r[ch]).find(x => x && x.length), xs = s.flatMap(a => a.filter((_, i) => i % 2 === 0)), x0 = Math.min(...xs);
            own[ch] = { w: Math.max(...xs) - x0 + .12, s: s.map(a => a.map((n, i) => i % 2 ? n : n - x0)) };
        }
        Object.assign(hand, own, { ' ': { w: .45, s: [] } });
    } catch (e) { /* noch nichts gelernt: dann bleibt die Beispielschrift */ }

    // weiche Kurve durch die Stützpunkte
    const curve = p => {
        const n = p.length / 2, o = [[p[0], p[1]]], P = (i, k) => p[Math.min(n - 1, Math.max(0, i)) * 2 + k];
        for (let i = 0; i < n - 1; i++) for (let s = 1; s <= 8; s++) { const t = s / 8; o.push([0, 1].map(k => .5 * (2 * P(i, k) + (P(i + 1, k) - P(i - 1, k)) * t + (2 * P(i - 1, k) - 5 * P(i, k) + 4 * P(i + 1, k) - P(i + 2, k)) * t * t + (3 * P(i, k) - P(i - 1, k) - 3 * P(i + 1, k) + P(i + 2, k)) * t ** 3))); }
        return o;
    };
    let path = [], ctx, done = 0, started = false, running = false;
    fit($('sheet'), (c, W, H, k) => {
        ctx = c; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
        const lead = H * .3, width = t => [...t].reduce((n, ch) => n + hand[ch].w, 0);
        c.strokeStyle = '#c9cddb'; c.lineWidth = 1; c.beginPath();
        for (let y = H * .09; y < H; y += lead) { c.moveTo(0, Math.round(y) + .5); c.lineTo(W, Math.round(y) + .5); }
        c.stroke();
        const E = Math.min(lead * .74, W * .84 / Math.max(...LINES.map(width)));
        path = [];
        LINES.forEach((t, l) => { let x = W * .07; for (const ch of t) { for (const s of hand[ch].s) curve(s).forEach(([a, b], i) => path.push([x + a * E, H * .09 + lead * (l + 1) - 2 + b * E, i === 0])); x += hand[ch].w * E; } });
        c.strokeStyle = '#1f3fae'; c.lineWidth = Math.max(1.6, E * .055); c.lineCap = c.lineJoin = 'round';
        const old = started && !running; done = 0;
        if (calm || old) write(path.length);
    });
    function write(to) {
        ctx.beginPath();
        for (let i = Math.max(1, done); i < Math.min(to, path.length); i++) if (!path[i][2]) { ctx.moveTo(path[i - 1][0], path[i - 1][1]); ctx.lineTo(path[i][0], path[i][1]); }
        ctx.stroke(); done = Math.max(done, Math.min(to, path.length));
    }
    if (!calm) new IntersectionObserver(([e], io) => {
        if (!e.isIntersecting) return;
        io.disconnect(); started = running = true; let last = 0, n = 0;
        requestAnimationFrame(function go(now) { n += last ? (now - last) * .75 : 0; last = now; write(Math.floor(n)); running = done < path.length; if (running) requestAnimationFrame(go); });
    }, { threshold: .4 }).observe($('sheet'));
}

/* ---------- LCD ----------
   Zeigt den Text so, wie ihn ein echtes 16x2-Display (HD44780) zeigt, und baut den passenden Code. */
{
    const CHARS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + 'äöüß°';
    const DOTS = '00000004444004aaa0000aavavaa4fke5u4op248j3cik8lidc4800002488842842224804lel40044v4400000c48000v00000000cc01248g0ehjlphe4c4444eeh1248vv2421he26aiv22vgu11he68guhhev124888ehhehheehhf12c0cc0cc00cc0c48248g84200v0v008421248eh12404eh1dlleehhhvhhuhhuhhuehggghesihhhisvgguggvvggugggehgnhhfhhhvhhhe44444e72222ichikokihggggggvhrllhhhhhpljhhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhlllahha4ahhhhha444v1248gve88888ehav4v44e22222e4ah0000000000v842000000e1fhfggmphhu00egghe11djhhf00ehvge698s8880fhhf1eggmphhh40c444e20622icggikokic44444e00qllhh00mphhh00ehhhe00uhugg00djf1100mpggg00ege1u88s889600hhhjd00hhha400hhlla00ha4ah00hhf1e00v248v244844244444448442448042v240a0e1fhfa0ehhhea0hhhjd0ehuhugsks0000';   // je Zeichen sieben Zeilen, jede Zeile fünf Punkte (0 bis v)
    const CODE = { 'ä': '\\341', 'ö': '\\357', 'ü': '\\365', 'ß': '\\342', '°': '\\337', '"': '\\"', '\\': '\\\\', '%': '%%' };
    const inputs = [$('lcd-1'), $('lcd-2')];
    const text = i => [...inputs[i].value.replace(/[ÄÖÜ]/g, x => x.toLowerCase())].filter(x => CHARS.includes(x)).join('').slice(0, 16);
    let paint = () => {};
    fit($('lcd'), (c, W, H, k) => {
        const dot = Math.max(2, Math.floor(W * k / 98)), x0 = Math.round((W * k - 95 * dot) / 2), y0 = Math.round((H * k - 17 * dot) / 2);
        (paint = () => {
            c.clearRect(0, 0, c.canvas.width, c.canvas.height);
            for (let r = 0; r < 2; r++) { const t = text(r); for (let i = 0; i < 16; i++) { const at = CHARS.indexOf(t[i] || ' ') * 7;
                for (let y = 0; y < 8; y++) { const bits = y < 7 ? parseInt(DOTS[at + y], 32) : 0; for (let x = 0; x < 5; x++) {
                    c.fillStyle = bits >> (4 - x) & 1 ? '#ffd23e' : 'rgba(255, 210, 62, .085)';
                    c.fillRect(x0 + (i * 6 + x) * dot, y0 + (r * 9 + y) * dot, dot - 1, dot - 1);
                } } } }
        })();
    });
    function update() {
        paint();
        const out = $('lcd-code'), t = [text(0), text(1)];
        out.textContent = '';
        t.forEach((s, r) => {
            if (!s && (r || t[1])) return;
            const em = document.createElement('em');
            em.textContent = [...s].map(x => CODE[x] || x).join('');
            out.append(`${out.textContent ? '\n' : ''}display.setCursor(0, ${r});\ndisplay.printf("`, em, '");');
        });
        $('lcd-hint').hidden = !/[äöüß°]/.test(t.join(''));
        $('lcd').setAttribute('aria-label', 'Vorschau vom Display: ' + t.join(' / '));
    }
    inputs.forEach(i => i.addEventListener('input', update));
    update();
}
