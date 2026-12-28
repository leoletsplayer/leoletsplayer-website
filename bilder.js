/* Bilder aus lebendigen Linien, gebaut wie der Schriftzug auf der Startseite:
   Ein Motiv besteht nur aus waagerechten Linien, die dort dick werden, wo das Motiv ist.
   Maus und Finger stoßen die Linien an, beim Scrollen biegen sie sich durch.

   <canvas data-bild="globus"></canvas>    fertige Motive: welle, globus, roboter, pwm, netz, switch, pfeil
   <canvas data-bild="1919"></canvas>      jeder andere kurze Text wird groß geschrieben */
(function () {
    'use strict';
    const { sin, cos, PI, min, max, abs, hypot, sqrt, asin, atan2, round, ceil } = Math;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GELB = '#ffd23e';

    // Zeichenfläche scharf auf die Bildschirmauflösung stellen, neu zeichnen bei anderer Größe
    function fit(canvas, draw, scharf = 2.5) {
        let last = '';
        new ResizeObserver(() => {
            const w = canvas.clientWidth, h = canvas.clientHeight, k = min(devicePixelRatio || 1, scharf);
            if (!w || !h || last === w + 'x' + h) return;
            last = w + 'x' + h; canvas.width = round(w * k); canvas.height = round(h * k);
            draw(canvas.getContext('2d'), w, h, k);
        }).observe(canvas);
    }

    // Wasser: Wellengleichung auf einem groben Raster, am Rand gedämpft
    function wasser(W, H, CELL) {
        const w = ceil(W / CELL) + 3, h = ceil(H / CELL) + 3, u = new Float32Array(w * h), v = new Float32Array(w * h), up = new Float32Array(w);
        return {
            // ein Schritt weiter, zurück kommt die größte Geschwindigkeit
            move() {
                for (let j = 1; j < h - 1; j++) for (let i = 1, n = j * w + 1; i < w - 1; i++, n++) v[n] = (v[n] + .2 * (u[n - 1] + u[n + 1] + u[n - w] + u[n + w] - 4 * u[n])) * (i < 4 || j < 3 || i > w - 5 || j > h - 4 ? .9 : .99);
                let e = 0;
                for (let n = 0; n < u.length; n++) { u[n] += v[n]; e = max(e, abs(v[n])); }
                return e;
            },
            push(x, y, a, size) {
                const reach = size / CELL * 2, cx = x / CELL, cy = y / CELL;
                for (let j = max(1, cy - reach | 0); j < min(h - 1, cy + reach); j++) for (let i = max(1, cx - reach | 0); i < min(w - 1, cx + reach); i++)
                    u[j * w + i] += a * Math.exp(-2 * ((i - cx) ** 2 + (j - cy) ** 2) * (CELL / size) ** 2);
            },
            still() { u.fill(0); v.fill(0); },
            // Auslenkung entlang der Linie auf Höhe y
            line(y) {
                const p = y / CELL, j = p | 0, f = p - j;
                for (let i = 0, n = j * w; i < w; i++, n++) up[i] = u[n] * (1 - f) + u[n + w] * f;
                return x => { const q = x / CELL, i = q | 0; return up[i] + (up[i + 1] - up[i]) * (q - i); };
            }
        };
    }

    // ---------- Motive ----------
    // Jedes bekommt das Bild b und die Zeit t in Sekunden. Gezeichnet wird auf 320 x 200, weiß oder gelb.
    const kreis = (q, x, y, r) => { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
    const rund = (q, x, y, w, h, r) => { q.beginPath(); q.roundRect(x, y, w, h, r); q.fill(); };
    const strich = (q, dick, p) => { q.lineWidth = dick; q.beginPath(); for (let i = 0; i < p.length; i += 2) q[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); q.stroke(); };
    const loch = (q, an) => { q.globalCompositeOperation = an ? 'destination-out' : 'source-over'; };
    const gelb = q => { q.fillStyle = q.strokeStyle = GELB; }, weiss = q => { q.fillStyle = q.strokeStyle = '#fff'; };
    const sanft = x => x * x * (3 - 2 * x), stufe = (a, b, x) => sanft(min(1, max(0, (x - a) / (b - a))));

    // Zeichnet das Motiv klein ab und liest aus, wie viel davon auf jeder Linie liegt
    function maske(b, zeichnen, frei) {
        const q = b.q, sx = b.mw / b.W, sy = b.rows / b.H, s = frei ? 1 : min(b.W / 320, b.H / 200) * (b.W < 200 ? .92 : 1);
        q.setTransform(1, 0, 0, 1, 0, 0); loch(q, false); q.clearRect(0, 0, b.mw, b.rows);
        q.setTransform(sx * s, 0, 0, sy * s, frei ? 0 : sx * (b.W - 320 * s) / 2, frei ? 0 : sy * (b.H - 200 * s) / 2);
        weiss(q); q.lineCap = q.lineJoin = 'round';
        zeichnen(q);
        const p = q.getImageData(0, 0, b.mw, b.rows).data;
        for (let n = 0, i = 0; n < b.a.length; n++, i += 4) { b.a[n] = p[i + 3] / 255; b.f[n] = p[i + 3] > 20 && p[i + 2] < p[i] * .62 ? 1 : 0; }
    }

    const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AP/AAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAABgAAAAAAAAAAAABf+f///4AA+AAAAAA8AAAAAAAAAABgAz4f///wAAIAAAEAAGAAAAAAAAAAAPivwAf//wAAAAADAAf/wAHAAAAAAAH4n38AP//gAAAAAMBD///8DAAAABwACfw3/gH//gAAA4AEHf//////gAAf////59jwD/+AAAP/gA//////////8P//////h+H/gAAAf/z///////////Mf//////H8D8A+AA+/P///////////AP/////wg4B4AAAH5////////////+Af/////gHgA4AAAP5///////////PwAHgH///gH0AAAAAH4/////////+CMAADAB///4H+AAAAGCx/////////4A8AAAAA////n/gAAAOCj/////////wA4AAAAAf///v/wAAAbP///////////AwAAAAAP/////wAAAH////////////AAAAAAAH////8YAAAB///////////9AAAAAAAD////8AAAAB///////////5AAAAAAAD////+AAAAB//5fP//////wAAAAAAAD////gAAAAPxnwPP//////jAAAAAAAD////AAAAAfib//n/////+CAAAAAAAD///+AAAAAfADf/n////+MCAAAAAAAB///8AAAAAOGRP/n/////mMAAAAAAAA///8AAAAAH+AA///////E8AAAAAAAAf//wAAAAAP/AB///////BgAAAAAAAAP//gAAAAAf/7////////gAAAAAAAAAD/gwAAAAAf////f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAD////f0X////AAAAAAAAAAAeAQAAAAD////f/D///8gAAAAAAAAAAeEEAAAAD////v/B/z/QAAAAAAAAAAAPMBgAAAD////v+A/B+gAAAAAAAAAAAD8AAAAAD////n4AeB/AgAAAAAAAAAAAPAAAAAH////3wAcAfggAAAAAAAAAAADAAAAAD////+AAcAfgAAAAAAAAAAAABBwAAAD////9wAMATAYAAAAAAAAAAAA//AAAB/////gAKAQAIAAAAAAAAAAAAH/gAAA/////gACAIAIAAAAAAAAAAAAH/8AAAeH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAcOAAAAAAAAAAAAAP/+AAAAB//8AAAAc+gAAAAAAAAAAAAP//gAAAD//4AAAAMeggAAAAAAAAAAAP//8AAAB//wAAAAGdg+AAAAAAAAAAAf///AAAA//wAAAACAAPkAAAAAAAAAAP///gAAA//wAAAABwAHwAAAAAAAAAAH///AAAA//wAAAAAAACYAAAAAAAAAAH///AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//xgAAAAAPxgAAAAAAAAAAA//+AAAA//jgAAAAAf/gAAAAAAAAAAAf/8AAAA//DgAAAAAf/wAAAAAAAAAAAf/8AAAAf/DAAAAAD//4AAAAAAAAAAAf/4AAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+CAAAAAH//8AAAAAAAAAAAf/AAAAAf8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/wAAAAAAAAAAAAACAH4AAAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB+AAAAAAAAAAAAAAAAAAAGAAAAAAAAB+AAAAAAAAAAAAAAAAAQAMAAAAAAAAB8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAeAA+/+//gAAAAAAAAAAAMAAAAAAABP/+H//////AAAAAAAAAAA+AAAAAf////8////////gAAAAAAPGB/AAAD///////////////gAAAf/////8AAAH//////////////+AAAn/////+AAAH///////////////8AAE//////4ABw////////////////8AAAT//////nDg////////////////wAAAf/////////////////////////+A/4H///////////////////////////////////////////////////////////////////////////////////////';
    let erde;

    const BILD = {
        // schwingende Saiten
        welle(b, t) {
            const { W, H, gap, rows, mw } = b, mitte = rows >> 1;
            b.biegen = y => { const hub = H * .115 * sin(PI * min(1, max(0, y / H))) ** .6; return x => sin(x / W * PI * 4 - t * 1.7 + y / H * 1.9) * hub; };
            for (let r = 0, n = 0; r < rows; r++) for (let i = 0; i < mw; i++, n++) {
                const y = (r + .5) * gap / H;
                b.a[n] = r === mitte ? 1 : (.38 + .36 * sin(i / mw * PI * 4 - t * 1.7 + y * 1.9 + 1.1)) * stufe(0, .16, y) * stufe(1, .84, y);
                b.f[n] = r === mitte ? 1 : 0;
            }
        },
        // Erdkugel mit Blick auf Europa, Deutschland ist gelb
        globus(b, t) {
            const { W, H, gap, rows, mw } = b, R = min(W, H) * .455, c = cos(.36), s = sin(.36);
            if (!erde) { const roh = atob(LAND); erde = new Uint8Array(180 * 90); for (let i = 0; i < erde.length; i++) erde[i] = roh.charCodeAt(i >> 3) >> (7 - (i & 7)) & 1; }
            if (b.netzFuer !== b.a) {                       // Lage jedes Punktes auf der Kugel nur einmal ausrechnen
                b.netzFuer = b.a; b.kugel = new Float32Array(rows * mw * 3).fill(9);
                for (let r = 0, n = 0; r < rows; r++) for (let i = 0; i < mw; i++, n += 3) {
                    const x = ((i + .5) / mw * W - W / 2) / R, y = ((r + .5) * gap - H / 2) / R, d = x * x + y * y;
                    if (d >= 1) continue;
                    const z = sqrt(1 - d), X = x * c - y * s, Y = x * s + y * c, kipp = .42, Z = z * cos(kipp) + Y * sin(kipp), Y2 = Y * cos(kipp) - z * sin(kipp);
                    b.kugel[n] = asin(-Y2) * 180 / PI; b.kugel[n + 1] = atan2(X, Z) * 180 / PI; b.kugel[n + 2] = max(0, -x * .5 - y * .5 + z * .7) * stufe(1, .93, d);
                }
            }
            const lon0 = 14 + 62 * sin(t * .32), k = b.kugel;
            for (let n = 0, i = 0; n < b.a.length; n++, i += 3) {
                if (k[i] === 9) { b.a[n] = 0; b.f[n] = 0; continue; }
                const lat = k[i], lon = ((k[i + 1] + lon0 + 540) % 360 + 360) % 360, e = erde[min(89, (90 - lat) / 2 | 0) * 180 + (lon / 2 | 0) % 180];
                const nah = hypot((lon - 190.5) * .62, lat - 51) < 4.6;
                b.a[n] = nah ? 1 : e ? .5 + .5 * k[i + 2] : .1 + .13 * k[i + 2]; b.f[n] = nah ? 1 : 0;
            }
        },
        // schaut der Maus nach
        roboter(b, t) {
            const r = b.canvas.getBoundingClientRect(), x = maus ? maus[0] - r.left - r.width / 2 : 90 * sin(t * .8), y = maus ? maus[1] - r.top - r.height / 2 : 30 * sin(t * .53), l = hypot(x, y) || 1, w = min(1, l / 130);
            const z = b.blick || (b.blick = [0, 0]); z[0] += (x / l * w - z[0]) * .12; z[1] += (y / l * w - z[1]) * .12;
            const zu = t % 4.3 < .14 ? .14 : 1, ex = z[0] * 17, ey = z[1] * 11, kx = z[0] * 5, ky = z[1] * 3;
            maske(b, q => {
                strich(q, 9, [160 + kx * .5, 58, 160 - kx, 30]);
                rund(q, 76 + kx, 50 + ky, 168, 126, 50); rund(q, 56 + kx * .4, 90 + ky, 13, 46, 6.5); rund(q, 251 + kx * .4, 90 + ky, 13, 46, 6.5);
                loch(q, true); rund(q, 95 + kx * 1.6, 73 + ky * 1.6, 130, 80, 36); loch(q, false);
                gelb(q); kreis(q, 160 - kx, 21, 11);
                for (const s of [-1, 1]) { q.beginPath(); q.ellipse(160 + s * 29 + ex, 113 + ey, 15, 20 * zu, 0, 0, 7); q.fill(); }
            });
        },
        // Rechtecksignal, das breiter und schmaler wird. Gelb: der Mittelwert
        pwm(b, t) {
            const d = .5 + .36 * sin(t * .9);
            maske(b, q => {
                for (let i = 0; i < 4; i++) rund(q, 18 + i * 74, 38, 62 * d + 6, 124, min(14, 31 * d + 3));
                const y = 162 - 124 * d;
                loch(q, true); q.fillRect(0, y - 13, 320, 26); loch(q, false); gelb(q); rund(q, 8, y - 6.5, 304, 13, 6.5);
            });
        },
        // Stern-Netz, ein Paket läuft durch
        netz(b, t) {
            const P = [[48, 50], [272, 50], [48, 150], [272, 150], [160, 24], [160, 176]], WEG = [0, 3, 4, 2, 1, 5, 2, 0, 5, 1, 3, 4];
            const n = t / 1.9 | 0, k = t / 1.9 % 1, von = P[WEG[n % 12]], nach = P[WEG[(n + 1) % 12]], e = sanft(min(1, k * 1.25)) * 2, m = [160, 100];
            const ort = e < 1 ? [von[0] + (m[0] - von[0]) * e, von[1] + (m[1] - von[1]) * e] : [m[0] + (nach[0] - m[0]) * (e - 1), m[1] + (nach[1] - m[1]) * (e - 1)];
            maske(b, q => {
                P.forEach(p => strich(q, 8, [...p, ...m]));
                P.forEach(p => { loch(q, true); kreis(q, p[0], p[1], 25); loch(q, false); weiss(q); kreis(q, p[0], p[1], 18.5 + (p === nach && e > 1.8 ? 4 * sin((e - 1.8) * 5 * PI) : 0)); });
                loch(q, true); kreis(q, ...m, 38); loch(q, false); kreis(q, ...m, 30);
                loch(q, true); kreis(q, ...ort, 17); loch(q, false); gelb(q); kreis(q, ...ort, 11);
            });
        },
        // Switch mit blinkenden Lämpchen, ein Kabel ist im anderen VLAN
        switch(b, t) {
            maske(b, q => {
                q.lineWidth = 11;
                [[60, 34, 0], [126, 116, 0], [193, 200, 1], [259, 288, 0]].forEach(([x, z, g]) => { g ? gelb(q) : weiss(q); q.beginPath(); q.moveTo(x, 118); q.bezierCurveTo(x, 170, z, 150, z, 215); q.stroke(); });
                weiss(q); rund(q, 16, 28, 288, 92, 26);
                for (let i = 0; i < 8; i++) {
                    const x = 60 + i * 28.5; loch(q, true); rund(q, x - 10, 76, 20, 28, 6); rund(q, x - 9, 43, 18, 18, 9); loch(q, false);
                    if (sin(t * (3 + i % 3) + i * i * 2.1) > -.25) { gelb(q); kreis(q, x, 52, 5.5); weiss(q); }
                }
                gelb(q); rund(q, 60 + 4.67 * 28.5 - 6, 84, 12, 24, 4);
            });
        },
        pfeil(b, t) {
            const x = 9 * sin(t * 2.2);
            maske(b, q => { strich(q, 34, [62 + x, 100, 250 + x, 100]); strich(q, 34, [184 + x, 38, 250 + x, 100, 184 + x, 162]); });
        }
    };

    // Alles, was kein Motiv ist, wird als Text groß geschrieben. Bei | darf auf schmalen Bildschirmen umgebrochen werden
    const messen = document.createElement('canvas').getContext('2d');
    function satz(text, W, H) {
        const zeilen = W < 600 ? text.split('|') : [text.replaceAll('|', '')], n = zeilen.length;
        messen.font = '800 100px "Mona Sans", system-ui, sans-serif';
        const m = zeilen.map(z => messen.measureText(z)), auf = max(...m.map(x => x.actualBoundingBoxAscent)), ab = max(...m.map(x => x.actualBoundingBoxDescent));
        const s = min(H * (n > 1 ? .74 : .6) / (auf + ab + (n - 1) * 84), W * (n > 1 ? .9 : .84) / max(...m.map(x => x.actualBoundingBoxLeft + x.actualBoundingBoxRight)));
        return { zeilen, m, s, auf, hoch: auf + ab + (n - 1) * 84 };
    }
    const wort = text => Object.assign(b => maske(b, q => {
        const { zeilen, m, s, auf, hoch } = satz(text, b.W, b.H - b.oben), links = min(...m.map(x => -x.actualBoundingBoxLeft)), breit = max(...m.map(x => x.actualBoundingBoxRight)) - links;
        q.font = messen.font; q.translate((b.W - breit * s) / 2, b.oben + (b.H - b.oben - hoch * s) / 2 + auf * s); q.scale(s, s);
        zeilen.forEach((z, i) => q.fillText(z, -links, i * 84));
    }, true), { steht: true, hoehe: (W, H) => satz(text, W, H).s * 73 });

    // ---------- Zeichnen ----------
    const hoehe = new Float32Array(4096), dicke = new Float32Array(4096);
    function malen(b, da) {
        const { c, W, H, gap, rows, mw, a, f } = b, T = gap * .445, dx = W / mw, sprung = max(1, round(7 / dx)), krumm = abs(bogen.s) > .05, duenn = new Path2D(), pfad = [new Path2D(), new Path2D()];
        const ort = j => j ? j < mw - 1 ? (j + .5) * dx : W : 0;        // bis ganz an den Rand
        for (let r = 0; r < rows; r++) {
            const y = (r + .5) * gap, o = r * mw, w = b.nass ? b.wasser.line(y) : null, z = b.biegen ? b.biegen(y) : null, flach = !w && !z && !krumm;
            // Lage und halbe Dicke der Linie an jeder Stelle, am Rand der Formen weich auslaufend
            for (let j = 0; j < mw; j++) {
                const x = (j + .5) * dx, d = (a[o + (j ? j - 1 : 0)] + 2 * a[o + j] + a[o + (j < mw - 1 ? j + 1 : j)]) / 4;
                hoehe[j] = y + (w ? w(x) : 0) + (z ? z(x) : 0) + (krumm ? bogen.s * sin(PI * x / W) : 0);
                dicke[j] = d < .05 ? 0 : min(1, d * 1.06) * T * (da >= 1 ? 1 : min(1, max(0, da * 1.7 - x / W * .7)));
            }
            duenn.moveTo(0, hoehe[0]);
            if (!flach) for (let j = sprung; j < mw; j += sprung) duenn.lineTo((j + .5) * dx, hoehe[j]);
            duenn.lineTo(W, hoehe[mw - 1]);
            for (let i = 0; i < mw;) {
                if (!dicke[i]) { i++; continue; }
                const g = f[o + i] || (i < mw - 1 ? f[o + i + 1] : 0); let e = i + 1;
                while (e < mw && dicke[e] && f[o + e] === g) e++;
                const bis = e < mw && dicke[e] ? e : e - 1, p = pfad[g];
                // nur Punkte, an denen sich etwas ändert
                const noetig = j => j === i || j === bis || (!flach && (j - i) % sprung === 0) || abs(dicke[j] - dicke[j - 1]) + abs(dicke[j + 1] - dicke[j]) > .15;
                p.moveTo(ort(i), hoehe[i] - dicke[i]);
                for (let j = i + 1; j <= bis; j++) if (noetig(j)) p.lineTo(ort(j), hoehe[j] - dicke[j]);
                for (let j = bis; j >= i; j--) if (noetig(j)) p.lineTo(ort(j), hoehe[j] + dicke[j]);
                p.closePath(); i = e;
            }
        }
        c.clearRect(0, 0, W, H); c.lineWidth = 1; c.strokeStyle = b.farbe[0]; c.stroke(duenn);
        c.fillStyle = b.farbe[1]; c.fill(pfad[0]); c.fillStyle = b.farbe[2]; c.fill(pfad[1]);
    }

    // ---------- Bewegung ----------
    const alle = [], bogen = { s: 0, v: 0, y: scrollY };
    let maus = null, vorher = 0, an = false, muehe = 0, aus = false;

    function runde(jetzt) {
        // auf langsamen Geräten nur jedes zweite Mal zeichnen
        if (muehe > 6 && (aus = !aus)) { requestAnimationFrame(runde); return; }
        const beginn = performance.now();
        const dt = min(50, max(0, jetzt - vorher)); vorher = jetzt;
        for (let k = 0; k < dt / 16.7; k++) { bogen.v += -bogen.s * .035 - bogen.v * .085; bogen.s = min(13, max(-13, bogen.s + bogen.v)); }
        const biegt = abs(bogen.s) > .12 || abs(bogen.v) > .05;
        an = false;
        for (const b of alle) if (b.zuSehen && b.c) an = schritt(b, dt, biegt) || an;
        muehe += (performance.now() - beginn - muehe) * .06;
        if (biegt || an) { an = true; requestAnimationFrame(runde); }
    }
    function los() { if (an || calm) return; an = true; vorher = performance.now(); requestAnimationFrame(runde); }

    function schritt(b, dt, biegt) {
        b.zeit += dt / 1000 * (b.drauf ? 1.6 : 1);
        if (b.da < 1 && b.dran) b.da = min(1, b.da + dt / 1100);
        if (b.nass) { b.rest = min(50, b.rest + dt); let e = 1; while (b.rest > 0) { e = b.wasser.move(); b.rest -= 7; } if (e < .02) { b.nass = false; b.wasser.still(); b.neu = true; } }
        const lebt = !b.motiv.steht;
        if (lebt || b.neu) b.motiv(b, b.zeit);
        if (lebt || b.neu || b.nass || biegt || b.da < 1) malen(b, 1 - (1 - b.da) ** 3);
        b.neu = false;
        return lebt || b.nass || b.da < 1;
    }

    function bild(canvas, name, flaeche = canvas) {
        const b = { canvas, motiv: BILD[name] || wort(name), zeit: name.length, da: calm ? 1 : 0, rest: 0 };
        alle.push(b);
        const zeichnen = () => { if (b.c) { b.motiv(b, b.zeit); malen(b, calm ? 1 : 1 - (1 - b.da) ** 3); los(); } };
        fit(canvas, (c, W, H, k) => {
            const stil = getComputedStyle(canvas), rows = round(H / min(7.5, max(3.2, b.motiv.hoehe ? b.motiv.hoehe(W, H) / 14 : 4.2, b.motiv.hoehe ? 0 : H / 29))), mw = ceil(W / (b.motiv === BILD.welle ? 5 : 2)), m = document.createElement('canvas');
            m.width = mw; m.height = rows; c.setTransform(k, 0, 0, k, 0, 0);
            Object.assign(b, { c, W, H, rows, mw, gap: H / rows, a: new Float32Array(mw * rows), f: new Uint8Array(mw * rows), q: m.getContext('2d', { willReadFrequently: true }), wasser: wasser(W, H, 9), farbe: ['--duenn', '--dick', '--hell'].map(n => stil.getPropertyValue(n).trim()), oben: parseFloat(stil.getPropertyValue('--oben')) || 0 });
            zeichnen();
        }, 2);
        if (b.motiv.steht) document.fonts.load('800 100px "Mona Sans"').then(zeichnen);
        if (calm) return;
        const stoss = (x, y, a, r) => { if (!b.c) return; b.wasser.push(x, y, a, r); b.nass = true; los(); };
        let last = null;
        flaeche.addEventListener('pointermove', e => {
            const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            if (last && y < r.height) { const d = hypot(x - last[0], y - last[1]); if (d < 4) return; if (d < 300) stoss(x, y, min(9, 2 + d * .3) * (y < last[1] ? -1 : 1), 26); }
            last = [x, y];
        });
        flaeche.addEventListener('pointerenter', () => { b.drauf = true; });
        flaeche.addEventListener('pointerleave', () => { b.drauf = false; last = null; });
        flaeche.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(); stoss(e.clientX - r.left, min(r.height * .8, e.clientY - r.top), 13, 28); });
        new IntersectionObserver(([e]) => { b.zuSehen = e.isIntersecting; if (e.intersectionRatio > .35) b.dran = true; los(); }, { threshold: [0, .36] }).observe(canvas);
        // Texte bewegen sich nicht von selbst, da fällt ab und zu ein Tropfen hinein
        if (b.motiv.steht) setInterval(() => { if (b.zuSehen && !document.hidden && !b.nass) stoss(b.W * (.15 + Math.random() * .7), b.H * (.3 + Math.random() * .4), 11, 30); }, 5200 + Math.random() * 3000);
    }
    if (!calm) {
        addEventListener('pointermove', e => { maus = [e.clientX, e.clientY]; }, { passive: true });
        addEventListener('pointerdown', e => { maus = [e.clientX, e.clientY]; }, { passive: true });
        addEventListener('scroll', () => { const d = scrollY - bogen.y; bogen.y = scrollY; if (abs(d) < 400) { bogen.v = min(2.6, max(-2.6, bogen.v - d * .035)); los(); } }, { passive: true });
    }

    // Eine Kachel: Bild, Titel, kleiner Zusatz
    function kachel(titel, zusatz, datei, motiv) {
        const li = document.createElement('li'), a = document.createElement('a'), cv = document.createElement('canvas'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
        a.className = 'karte'; a.href = datei.split('/').map(encodeURIComponent).join('/');
        cv.setAttribute('aria-hidden', 'true'); b.textContent = titel; s.textContent = zusatz;
        d.append(b, s); a.append(cv, d); li.append(a);
        bild(cv, motiv, a);
        return li;
    }

    // Mathe -> Ma, GGK -> GGK, IT Software -> IT
    const kuerzel = fach => { const w = fach.split(' ')[0]; return w.length < 4 ? w : w.slice(0, 2); };

    Object.assign(window, { fit, wasser, kachel, kuerzel, calm });
    // Bilder, die schon im HTML stehen
    document.querySelectorAll('canvas[data-bild]').forEach(cv => bild(cv, cv.dataset.bild, cv.closest('.karte') || cv));
})();
