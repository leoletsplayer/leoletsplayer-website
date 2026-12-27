/* Winchallenge: gemeinsamer Teil der beiden OBS-Overlays (winchallenge-overlay.html und winchallenge-overlay-felder.html).
   Enthält die Spieleliste und holt den Live-Stand. Kann nur lesen, nichts eintragen.
   Spiele geändert? Dann hier UND in winchallenge.js anpassen.
   Irgendwas an einem Overlay geändert? Dann in BEIDEN Overlay-Dateien die Zahl bei winchallenge-overlay.js?v= erhöhen.
   Daran merken offene Overlays in OBS, dass es eine neue Version gibt, und laden sich selbst neu. */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const VERSION = +new URL(document.currentScript.src).searchParams.get('v');

    /* ===== Spiele =====  c: Farbe, icon: SVG-Pfad (24 x 24), n: Punkte bis geschafft, each: jeder muss es schaffen */
    const GAMES = [
        { id: 'fortnite', name: 'Fortnite', goal: '5 Wins, normal ranked', min: 120, n: 5, unit: 'Win', c: '#b98bff', icon: 'M12 3c5 0 9 4 9 9-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0 0-5 4-9 9-9zM12 11v8a2 2 0 0 1-4 0' },
        { id: 'rivals', name: 'Marvel Rivals', goal: 'Back to back to back Wins, unranked', min: 60, n: 3, unit: 'Win', streak: 1, c: '#ff5fa8', icon: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4L9.400 16l.5-2.900-2.100-2 2.900-.4z' },
        { id: 'rocketleague', name: 'Rocket League', goal: 'Back to back to back Wins, ranked', min: 30, n: 3, unit: 'Win', streak: 1, c: '#4fb0ff', icon: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 8V3M16 11l4.600-1.600M14.500 15.500l2.800 4M9.500 15.500l-2.800 4M8 11L3.400 9.400' },
        { id: 'valorant', name: 'Valorant', goal: 'Back to back Wins, ranked', min: 240, n: 2, unit: 'Win', streak: 1, c: '#ff5865', icon: 'M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM12 2v6M12 16v6M2 12h6M16 12h6M12 12h.01' },
        { id: 'schach', name: 'Schach', goal: 'Jeder gewinnt, nacheinander', min: 60, each: 1, c: '#f1c68a', icon: 'M12 3a3.500 3.500 0 0 1 2.200 6.200H16v2h-1.700c.2 3 1 4.800 2.700 6.300H7c1.700-1.500 2.500-3.300 2.700-6.300H8v-2h1.800A3.500 3.500 0 0 1 12 3zM6 17.500h12V21H6z' },
        { id: 'fallguys', name: 'Fall Guys', goal: 'Jeder gewinnt einmal', min: 60, each: 1, c: '#ff83cd', icon: 'M4 18L3 7l5 4 4-7 4 7 5-4-1 11zM4 21h16' },
        { id: 'minecraft', name: 'Minecraft', goal: 'Durchspielen in unter 1 Stunde', min: 60, n: 1, limit: 1, c: '#7edb55', icon: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9' },
        { id: 'repo', name: 'R.E.P.O.', goal: 'Level 10 erreichen', min: 120, n: 10, unit: 'Level', c: '#ff8648', icon: 'M2 4h3l2.500 11H19l2-8H6M9 18a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM17 18a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM10 10h7' },
        { id: 'higherlower', name: 'Higher Lower', goal: '30 Punkte erreichen', min: 30, n: 30, unit: 'Punkt', c: '#2fe083', icon: 'M7.500 3L12 8.500H9.500V17h-4V8.500H3zM16.500 21L12 15.500h2.500V7h4v8.500H21z' },
        { id: 'wwm', name: 'Wer wird Millionär', goal: 'Gewinnen', min: 30, n: 1, c: '#8f9bff', icon: 'M7 5h10l5 7-5 7H7l-5-7zM9.700 10a2.300 2.300 0 1 1 3.300 2c-.7.4-1 .8-1 1.500M12 16h.01' },
        { id: 'peak', name: 'Peak', goal: 'Durchspielen', min: 60, n: 1, c: '#ffb766', icon: 'M2 20L10 8l4 6 2-3 6 9zM10 8V2.500l4.500 1.700L10 6M7 12.500l2.500 1.500L11 12l1.500 1' },
        { id: 'chained', name: 'Chained Together', goal: 'Durchspielen', min: 240, n: 1, c: '#ff9a3d', icon: 'M10 8H7a4 4 0 0 0 0 8h3a4 4 0 0 0 4-4M14 16h3a4 4 0 0 0 0-8h-3a4 4 0 0 0-4 4' }
    ];

    /* zeichne(stand) malt den aktuellen Stand, jubeln(spiel, stand) feiert ein geschafftes Spiel */
    function start(zeichne, jubeln) {
        const BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
        const PRE = 'gc/86e3297ad777dfff1b/1.';
        const PUB = 'BI4BSSlgapR8SQHvAyZ9PUVDOz73sTIHEJYLQ4nw9M/n/naeVsD9LNHOH3nix1t88fQ5aHQ44eQhOjwfvGM9ii8=';   // öffentlicher Schlüssel, nur zum Prüfen der Einträge
        const KEYS = ['team', 'note', ...GAMES.map(g => g.id)];
        const daten = {};        // Schlüssel -> { t: Zeitstempel, v: Wert }
        const demo = new URLSearchParams(location.search).has('demo');

        const zahl = (x, max) => Number.isFinite(x) ? Math.min(max, Math.max(0, x)) : 0;
        const namen = x => Array.isArray(x) ? [...new Set(x.filter(s => typeof s === 'string' && s).map(s => s.slice(0, 20)))].slice(0, 20) : [];
        const wert = k => daten[k] ? daten[k].v : undefined;
        function werte(g) {
            const v = wert(g.id) || {};
            return { n: Math.floor(zahl(v.n, g.n || 0)), who: namen(v.who), run: zahl(v.run, 1e14), ms: zahl(v.ms, 1e14), past: zahl(v.past, 1e14), last: zahl(v.last, 1e14) };
        }
        function berechne() {
            const team = namen(wert('team'));
            const spiele = GAMES.map(g => {
                const s = werte(g), da = team.filter(p => s.who.includes(p)).length;
                const anteil = g.each ? (team.length ? da / team.length : 0) : s.n / g.n;
                const einheit = g.unit === 'Punkt' ? 'Punkte' : g.unit === 'Win' ? 'Wins' : g.unit;
                const text = g.each ? `${da} von ${team.length}` : g.n > 1 ? `${s.n} von ${g.n} ${einheit}` : g.goal;
                return { ...g, ...s, anteil, text, einfach: !g.each && g.n === 1, fertig: anteil >= 1, laeuft: false };
            });
            const offen = spiele.filter(s => !s.fertig), laeuft = offen.filter(s => s.run).sort((a, b) => b.run - a.run)[0];
            if (laeuft) laeuft.laeuft = true;
            const notiz = wert('note');
            return { spiele, team, aktuell: laeuft || offen.filter(s => s.last).sort((a, b) => b.last - a.last)[0],
                geschafft: spiele.length - offen.length, gesamt: spiele.length, nachricht: typeof notiz === 'string' ? notiz.slice(0, 120) : '' };
        }

        let stand, vorher = null, bereit = false;
        function neu() {
            stand = berechne();
            zeichne(stand);
            uhr();
            const fertig = stand.spiele.filter(s => s.fertig), frisch = vorher && bereit ? fertig.filter(s => !vorher.includes(s.id)) : [];
            vorher = fertig.map(s => s.id);
            if (frisch.length === 1) jubeln(frisch[0], stand);
        }
        function uhr() {
            if (!stand) return;
            const z = x => String(x).padStart(2, '0'), zeit = g => g.ms + (g.run ? Math.max(0, Date.now() - g.run) : 0);
            const text = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 3600) + ':' + z(Math.floor(s / 60) % 60) + ':' + z(s % 60); };
            const g = stand.aktuell;
            if (g && $('uhr')) $('uhr').textContent = text(zeit(g));
            // Gesamtzeit: alle Spiele zusammen, auch frühere Versuche (past). Nur berechnet, wird nirgends gespeichert
            if ($('gesamtzeit')) $('gesamtzeit').textContent = text(stand.spiele.reduce((a, s) => a + s.past + zeit(s), 0));
        }
        setInterval(uhr, 1000);

        if (demo) {
            const jetzt = Date.now(), d = (k, v) => { daten[k] = { t: 1, v }; }, art = new URLSearchParams(location.search).get('demo');
            if (art === 'lang') {            // lange Namen und lange Nachricht
                d('team', ['Maximilian', 'Tim', 'Jonas', 'Leo']); d('schach', { who: ['Tim'] });
                d('note', 'Das hier ist eine richtig lange Nachricht an alle Zuschauer, damit man sieht, ob der Platz dafür reicht, ok?');
                for (const g of GAMES.slice(0, 9)) if (!g.each) d(g.id, { n: g.n });
                d('wwm', { n: 0, run: jetzt - 11.2 * 36e5, last: jetzt });
            } else if (art !== 'leer') {     // ?demo=leer: noch nichts gestartet
                d('team', ['Max', 'Tim', 'Jonas']); d('note', 'Um 20 Uhr geht es weiter');
                d('rivals', { n: 3, ms: 52 * 6e4 }); d('peak', { n: 1, ms: 71 * 6e4 }); d('repo', { n: 4, ms: 38 * 6e4 }); d('schach', { who: ['Max', 'Tim'] });
                d('fortnite', { n: 3, run: jetzt - 47 * 6e4, last: jetzt });
            }
            bereit = true;
            neu();
            addEventListener('keydown', e => { if (e.key === 'j' || e.key === 'J') jubeln(stand.spiele[0], stand); });
            return;
        }

        // Auto-Update: alle 2 Minuten nachschauen, ob die Website eine höhere Version hat
        setInterval(async () => {
            try {
                const antwort = await fetch(location.pathname, { cache: 'reload' });
                const neu = antwort.ok && /winchallenge-overlay\.js\?v=(\d+)/.exec(await antwort.text());
                if (neu && +neu[1] > VERSION && $('jubel').hidden) location.reload();
            } catch (e) { /* gerade kein Internet, beim nächsten Mal wieder */ }
        }, 120000);

        const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
        const alg = { name: 'ECDSA', namedCurve: 'P-256', hash: 'SHA-256' };
        const pub = crypto.subtle.importKey('raw', bytes(PUB), alg, false, ['verify']);
        BROKERS.forEach(url => {
            const c = mqtt.connect(url, { reconnectPeriod: 4000, connectTimeout: 10000 });
            c.on('connect', () => c.subscribe(PRE.slice(0, -3) + '/+', () => setTimeout(() => { bereit = true; neu(); }, 2500)));
            c.on('error', () => {});
            c.on('message', async (topic, payload) => {
                const k = topic.slice(PRE.length);
                if (!topic.startsWith(PRE) || !KEYS.includes(k) || payload.length > 8000) return;
                try {
                    // nur Einträge zeigen, die mit dem Admin-Code unterschrieben wurden
                    const m = JSON.parse(payload.toString());
                    if (!await crypto.subtle.verify(alg, await pub, bytes(m.s), new TextEncoder().encode(m.d))) return;
                    const d = JSON.parse(m.d);
                    if (d.k !== k && d.k !== '1.' + k) return;
                    if (!(d.t < Date.now() + 864e5) || (daten[k] && daten[k].t >= d.t)) return;
                    daten[k] = { t: d.t, v: d.v };
                    neu();
                } catch (e) { /* kein gültiger Eintrag */ }
            });
        });
    }
    window.Overlay = { GAMES, start };
})();
