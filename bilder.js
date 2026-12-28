/* Zeichnungen aus Linien für die Kacheln und die Kacheln selbst.
   Jede Zeichnung ist 320 x 200 groß. Klassen: d = Hintergrundlinie, m = Hauptlinie, a = die eine gelbe Linie. */
(function () {
    'use strict';
    const { sin, cos, PI, abs, sqrt } = Math;
    const r = n => Math.round(n * 10) / 10;
    const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const line = (c, d, i) => `<path class="${c}" d="${d}"${c === 'a' ? ` pathLength="1"${i ? ` style="--i:${i}"` : ''}` : ''}/>`;
    const poly = pts => 'M' + pts.map(p => r(p[0]) + ' ' + r(p[1])).join('L');
    const dot = (c, x, y, s) => `<circle class="${c} f" cx="${r(x)}" cy="${r(y)}" r="${s}"/>`;
    const box = (c, x, y, w, h, q) => `<rect class="${c} f" x="${r(x)}" y="${r(y)}" width="${w}" height="${h}" rx="${q || 0}"/>`;

    const BILD = {
        // stehende Welle
        welle() {
            const w = a => poly(range(81, i => [i * 4, 100 - a * sin(i * 4 / 320 * PI * 3)]));
            return range(13, i => i === 0 ? '' : line('d', w(78 - i * 13))).join('') + line('a', w(78));
        },
        // Rechtecksignale mit wachsendem Tastgrad
        pwm() {
            const s = (y, k) => 'M-8 ' + y + range(6, i => `H${r(i * 64 + 8)}V${y - 13}H${r(i * 64 + 8 + 64 * k)}V${y}`).join('') + 'H330';
            return range(7, i => line(i === 4 ? 'a' : 'd', s(32 + i * 25, (i + 1) / 8))).join('');
        },
        // erweiterter Stern: Switch, acht kleine Switches, 24 Rechner
        netz() {
            const P = (w, e) => [160 + cos(w) * e * 1.42, 100 + sin(w) * e];
            let s = '';
            const mid = range(8, i => i * PI / 4 + PI / 8), leaf = (i, k) => P(mid[i] + (k - 1) * .25, 86);
            mid.forEach((w, i) => { s += line('d', poly([[160, 100], P(w, 46)])); range(3, k => { s += line('d', poly([P(w, 46), leaf(i, k)])); }); });
            s += line('a', poly([leaf(4, 1), P(mid[4], 46), [160, 100], P(mid[7], 46), leaf(7, 2)]));
            mid.forEach((w, i) => { s += dot('m', ...P(w, 46), 4); range(3, k => { s += dot('d', ...leaf(i, k), 2.4); }); });
            return s + box('m', 145, 91, 30, 18, 3);
        },
        // drei VLANs an einem Router, ein Paket wechselt vom oberen ins untere
        kabel() {
            const way = (b, i, k) => {                       // b: Bündel oben/mitte/unten, i: Leitung, k: links (1) oder rechts (-1)
                const y = 22 + b * 58 + i * 8, m = 76 + b * 18 + i * 3, x = 58 + (b === 1 ? 0 : abs(b * 4 - i) * 4), X = n => r(k > 0 ? n : 320 - n);
                return `M${X(-6)} ${y}H${X(x)}L${X(x + abs(y - m))} ${m}H${X(136)}`;
            };
            let s = '';
            range(3, b => range(5, i => { s += line('d', way(b, i, 1)) + line('d', way(b, i, -1)); }));
            const last = way(2, 2, -1).match(/M(\S+) (\S+)H(\S+)L(\S+) (\S+)H(\S+)/);
            s += line('a', way(0, 2, 1) + `H148C164 82 156 118 172 118H${last[4]}L${last[3]} ${last[2]}H326`);
            return s + box('m n', 136, 62, 48, 76, 5);
        },
        // Entscheidungsbaum mit einem Weg bis zum Blatt
        baum() {
            const X = (l, i) => 160 + (i - (2 ** l - 1) / 2) * 288 / 2 ** l, Y = l => 26 + l * 37, way = [0, 1, 2, 5, 10];
            let s = '', k = '';
            range(4, l => range(2 ** l, i => [0, 1].forEach(j => { s += line('d', poly([[X(l, i), Y(l)], [X(l + 1, i * 2 + j), Y(l + 1)]])); })));
            range(5, l => range(2 ** l, i => { const on = way[l] === i; k += dot(on ? 'g' : l < 4 ? 'm' : 'd', X(l, i), Y(l), l < 4 ? 4.5 - l * .5 : 2.6); }));
            return s + line('a', poly(way.map((i, l) => [X(l, i), Y(l)]))) + k;
        },
        // Sitze der Nationalversammlung 1919, ein Strich je drei Sitze. Gelb: Zentrum
        wahl() {
            const rows = [66, 84, 102, 120, 138], sum = rows.reduce((a, b) => a + b), seats = [];
            rows.forEach(e => { const n = Math.round(141 * e / sum); range(n, i => seats.push([PI * (1 - (i + .5) / n), e])); });
            seats.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
            const from = Math.round((22 + 163 + 75) / 423 * seats.length), to = from + Math.round(91 / 423 * seats.length);
            return seats.map(([w, e], i) => line(i >= from && i < to ? 'a' : 'd', poly([[160 + cos(w) * e, 172 - sin(w) * e], [160 + cos(w) * (e + 12), 172 - sin(w) * (e + 12)]]), i - from)).join('') + line('d', 'M10 184H310');
        },
        // Erdkugel, eine Linie trennt Ost und West
        globus() {
            const R = 84;
            const mer = k => { const x = R * sin(k * PI / 12); return `M0 ${-R}A${r(abs(x))} ${R} 0 0 ${x > 0 ? 1 : 0} 0 ${R}`; };
            return '<g transform="translate(160 100) rotate(-20)">' + range(9, i => { const y = (i - 4) * R / 5, x = sqrt(R * R - y * y); return line('d', `M${r(-x)} ${r(y)}H${r(x)}`); }).join('') +
                [-5, -4, -3, -2, -1, 0, 1, 3, 4, 5].map(k => line('d', k ? mer(k) : `M0 ${-R}V${R}`)).join('') + `<circle class="m" r="${R}"/>` + line('a', mer(2)) + '</g>';
        },
        // Mikrocontroller mit Leiterbahnen
        chip() {
            let s = '';
            range(9, i => {
                const o = (i - 4) * 9, f = (i - 4) * 19, k = abs(f - o);
                s += line(i === 2 ? 'a' : 'd', `M204 ${100 + o}H${r(222 + (4 - abs(i - 4)) * 7)}l${k} ${f - o}H430`) + line('d', `M116 ${100 + o}H${r(98 - (4 - abs(i - 4)) * 7)}l${-k} ${f - o}H-110`);
                s += line('d', `M${160 + o} 56V${r(40 - (4 - abs(i - 4)) * 4)}V-10`) + line('d', `M${160 + o} 144V${r(160 + (4 - abs(i - 4)) * 4)}V210`);
            });
            return s + box('m', 118, 58, 84, 84, 4) + box('d', 130, 70, 60, 60, 2) + dot('m', 138, 78, 2.6);
        },
        // Verlauf mit Abzweigungen
        git() {
            const up = (x, y, n) => `M${x} 100C${x + 24} 100 ${x + 16} ${y} ${x + 40} ${y}H${x + n - 40}C${x + n - 16} ${y} ${x + n - 24} 100 ${x + n} 100`;
            const b = [[-60, 68, 150], [-20, 134, 160], [40, 36, 200], [140, 68, 150], [90, 166, 200], [190, 134, 150], [340, 68, 150]], ends = b.flatMap(([x, , n]) => [x, x + n]);
            return b.map(([x, y, n]) => line('d', up(x, y, n))).join('') + line('a', 'M-110 100H430') +
                b.map(([x, y, n]) => range(Math.floor((n - 80) / 34) + 1, i => dot('d', x + 40 + i * 34 + ((n - 80) % 34) / 2, y, 3.2)).join('')).join('') +
                ends.filter((x, i) => ends.every((z, j) => j >= i || abs(z - x) > 9)).map(x => dot('g', x, 100, 3.8)).join('');
        },
        // ein Blatt, für alles ohne eigene Zeichnung
        blatt() {
            return line('m', 'M108 22H188L212 46V178H108ZM188 22V46H212') + range(8, i => line(i === 2 ? 'a' : 'd', `M126 ${64 + i * 13}H${[186, 172, 194, 180, 190, 166, 194, 156][i]}`)).join('');
        },
        // Stapel Blätter, für die Kachel "Alle Fächer"
        stapel() {
            return range(9, i => box('d', 172 - i * 9, 14 + i * 5, 96, 128, 4)).join('') + range(7, i => line(i === 1 ? 'a' : 'd', `M112 ${74 + i * 14}H${[168, 150, 176, 160, 172, 144, 166][i]}`)).join('');
        }
    };

    window.zeichnung = function (name, wide) {
        const bild = BILD[name] ? name : 'blatt';
        return `<svg viewBox="${wide ? '-90 0 500 200' : '0 0 320 200'}" preserveAspectRatio="xMidYMid ${bild === 'stapel' ? 'meet' : 'slice'}" aria-hidden="true">${BILD[bild]()}</svg>`;
    };

    // Die gelbe Linie zeichnet sich einmal selbst, sobald ihr Bild zu sehen ist
    const eye = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach((e, n) => {
        e.target.style.setProperty('--k', n); e.target.classList.remove('wait'); eye.unobserve(e.target);
    }), { threshold: .45 });
    const watch = svg => { if (eye) { svg.classList.add('wait'); eye.observe(svg); } };

    // Eine Kachel: Zeichnung, Titel, kleiner Zusatz
    window.kachel = function (titel, zusatz, datei, bild) {
        const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span');
        a.href = datei.split('/').map(encodeURIComponent).join('/');
        a.innerHTML = window.zeichnung(bild);
        b.textContent = titel; s.textContent = zusatz;
        a.append(b, s); li.append(a); watch(a.firstChild);
        return li;
    };

    // Feste Kacheln im HTML bekommen ihre Zeichnung über data-bild
    document.querySelectorAll('[data-bild]').forEach(e => { e.insertAdjacentHTML('afterbegin', window.zeichnung(e.dataset.bild, true)); watch(e.firstChild); });
})();
