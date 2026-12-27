/* Winchallenge: Live-Stand für alle.
   Die Website hat keinen eigenen Server. Der Stand läuft deshalb über zwei öffentliche MQTT-Vermittler,
   die immer die letzte Nachricht behalten. Jeder Eintrag ist unterschrieben: Lesen kann jeder,
   gültig eintragen nur, wer den Code kennt. Zusätzlich merkt sich jeder Browser
   den letzten Stand und schickt ihn erneut, falls ein Vermittler ihn verliert. */
(function () {
    'use strict';

    /* ===== SPIELE: hier Namen, Ziele und Zeiten ändern =====
       min: geschätzte Minuten, n: so viele Punkte bis geschafft, unit: Name eines Punkts,
       streak: Siege müssen am Stück sein, each: jeder Mitspieler muss es schaffen, limit: min ist ein Zeitlimit */
    const GAMES = [
        { id: 'fortnite', name: 'Fortnite', goal: '5 Wins, normal ranked', min: 120, n: 5, unit: 'Win', c: '#7a3fe0', icon: 'M12 3c5 0 9 4 9 9-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0 0-5 4-9 9-9zM12 11v8a2 2 0 0 1-4 0' },
        { id: 'rivals', name: 'Marvel Rivals', goal: 'Back to back Wins, ranked', min: 60, n: 2, unit: 'Win', streak: 1, c: '#a35a00', icon: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4L9.400 16l.5-2.900-2.100-2 2.900-.4z' },
        { id: 'rocketleague', name: 'Rocket League', goal: 'Back to back to back Wins, ranked', min: 30, n: 3, unit: 'Win', streak: 1, c: '#1463d9', icon: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 8V3M16 11l4.600-1.600M14.500 15.500l2.800 4M9.500 15.500l-2.800 4M8 11L3.400 9.400' },
        { id: 'valorant', name: 'Valorant', goal: 'Back to back Wins, ranked', min: 240, n: 2, unit: 'Win', streak: 1, c: '#cf2f40', icon: 'M12 5a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM12 2v6M12 16v6M2 12h6M16 12h6M12 12h.01' },
        { id: 'schach', name: 'Schach', goal: 'Jeder gewinnt, nacheinander', min: 60, each: 1, c: '#3a4152', icon: 'M12 3a3.500 3.500 0 0 1 2.200 6.200H16v2h-1.700c.2 3 1 4.800 2.700 6.300H7c1.700-1.500 2.500-3.300 2.700-6.300H8v-2h1.800A3.500 3.500 0 0 1 12 3zM6 17.500h12V21H6z' },
        { id: 'fallguys', name: 'Fall Guys', goal: 'Jeder gewinnt einmal', min: 60, each: 1, c: '#c9287f', icon: 'M4 18L3 7l5 4 4-7 4 7 5-4-1 11zM4 21h16' },
        { id: 'minecraft', name: 'Minecraft', goal: 'Durchspielen in unter 1 Stunde', min: 60, n: 1, limit: 1, c: '#3a7a30', icon: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9' },
        { id: 'roblox', name: 'Roblox', goal: 'Ein Obby schaffen', min: 120, n: 1, c: '#0b7468', icon: 'M2 17h5v4H2zM9.500 13h5v4h-5zM17 9h5v4h-5zM19.500 9V3l-4 1.700 4 1.700' },
        { id: 'repo', name: 'R.E.P.O.', goal: 'Level 10 erreichen', min: 120, n: 10, unit: 'Level', c: '#b0461a', icon: 'M2 4h3l2.500 11H19l2-8H6M9 18a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM17 18a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM10 10h7' },
        { id: 'higherlower', name: 'Higher Lower', goal: '30 Punkte erreichen', min: 30, n: 30, unit: 'Punkt', c: '#08708f', icon: 'M7.500 3L12 8.500H9.500V17h-4V8.500H3zM16.500 21L12 15.500h2.500V7h4v8.500H21z' },
        { id: 'wwm', name: 'WWM', goal: 'Gewinnen', min: 30, n: 1, c: '#27359f', icon: 'M7 5h10l5 7-5 7H7l-5-7zM9.700 10a2.300 2.300 0 1 1 3.300 2c-.7.4-1 .8-1 1.500M12 16h.01' },
        { id: 'peak', name: 'Peak', goal: 'Durchspielen', min: 60, n: 1, c: '#3a6888', icon: 'M2 20L10 8l4 6 2-3 6 9zM10 8V2.500l4.500 1.700L10 6M7 12.500l2.500 1.500L11 12l1.500 1' },
        { id: 'chained', name: 'Chained Together', goal: 'Durchspielen', min: 240, n: 1, c: '#6e5038', icon: 'M10 8H7a4 4 0 0 0 0 8h3a4 4 0 0 0 4-4M14 16h3a4 4 0 0 0 0-8h-3a4 4 0 0 0-4 4' }
    ];

    const BROKERS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
    const ROOM = 'gc/86e3297ad777dfff1b';
    // öffentlicher Schlüssel und der mit dem Code verschlüsselte private Schlüssel
    const LOCK = { pub: 'BI4BSSlgapR8SQHvAyZ9PUVDOz73sTIHEJYLQ4nw9M/n/naeVsD9LNHOH3nix1t88fQ5aHQ44eQhOjwfvGM9ii8=', salt: 'icAUuAlY7QlOMny2QN6YwQ==', iv: 'z7DZm3F/GyBZfNzh',
        box: 'WlFbLcaE7Badr2ZP4nxMIpAoEdAH/BTRKVgMdPsLAR4ECgZ9zM5WnOVh4Rjx4IHn0cz7hTb28AyrIX3LoB0fqF3J7kmaL6nZrT4FoCAiZVM5NzAcZJVVYZW932Iry+RE0Qj8dZr5C/I6E0DwKCjoEOD8yMuA0oFKkRT9JIIMAXCasSc7vQV2isMboOa1qM+A5Q1qVbjDN+rbpg==' };

    const $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
    const bytes = s => Uint8Array.from(atob(s), ch => ch.charCodeAt(0));
    const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
    const utf = s => new TextEncoder().encode(s);
    const ls = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* privater Modus */ } }
    };
    const GAME = Object.fromEntries(GAMES.map(g => [g.id, g]));
    const KEYS = ['team', 'note', ...GAMES.map(g => g.id)];
    const PRE = ROOM + '/1.';
    const overlay = new URLSearchParams(location.search).has('overlay');
    if (overlay) document.documentElement.classList.add('overlay');

    /* ---------- Stand ---------- */
    const store = {};            // Schlüssel -> { t: Zeitstempel, v: Wert, raw: unterschriebene Nachricht }
    let signKey = null, pubKey = null;
    const mine = () => !!signKey && !overlay;

    const num = (x, max) => Number.isFinite(x) ? Math.min(max, Math.max(0, x)) : 0;
    const names = x => Array.isArray(x) ? [...new Set(x.filter(s => typeof s === 'string' && s).map(s => s.slice(0, 20)))].slice(0, 20) : [];
    function clean(k, v) {       // nie der Form einer empfangenen Nachricht vertrauen
        if (k === 'team') return names(v);
        if (k === 'note') return typeof v === 'string' ? v.slice(0, 120) : '';
        v = v && typeof v === 'object' ? v : {};
        const big = 1e14;
        // n Punkte, who wer es hat, run läuft seit, ms Spielzeit, past Zeit aus alten Versuchen, last zuletzt gespielt
        return { n: Math.floor(num(v.n, GAME[k].n || 0)), who: names(v.who), run: num(v.run, big), ms: num(v.ms, big), past: num(v.past, big), last: num(v.last, big) };
    }
    const val = k => store[k] ? store[k].v : clean(k);
    const st = g => val(g.id);
    const team = () => val('team');
    const winners = g => team().filter(p => st(g).who.includes(p));
    const frac = g => g.each ? (team().length ? winners(g).length / team().length : 0) : st(g).n / g.n;
    const isDone = g => frac(g) >= 1;
    const score = () => GAMES.filter(g => isDone(g)).length;
    const time = g => { const s = st(g); return s.ms + (s.run ? Math.max(0, Date.now() - s.run) : 0); };
    const total = () => GAMES.reduce((a, g) => a + st(g).past + time(g), 0);
    const running = () => GAMES.filter(g => st(g).run && !isDone(g)).sort((a, b) => st(b).run - st(a).run)[0];

    function accept(k, t, v, raw) {
        store[k] = { t, v: clean(k, v), raw };
        if (raw) ls.set('gc.1.' + k, raw);
    }
    async function verify(k, raw) {
        try {
            if (raw.length > 8000) return null;
            const m = JSON.parse(raw);
            const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await pubKey, bytes(m.s), utf(m.d));
            const d = ok && JSON.parse(m.d);
            return d && d.k === k && Number.isFinite(d.t) && d.t < Date.now() + 864e5 ? d : null;
        } catch (e) { return null; }
    }
    async function write(changes) {
        if (!signKey) return;
        const jobs = Object.entries(changes).map(async ([k, v]) => {
            const t = Math.max(Date.now(), (store[k] ? store[k].t : 0) + 1);
            accept(k, t, v, null);
            const d = JSON.stringify({ k, t, v: store[k].v });
            const s = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, signKey, utf(d)));
            const raw = JSON.stringify({ d, s });
            if (store[k].t === t) { store[k].raw = raw; ls.set('gc.1.' + k, raw); }
        });
        render();
        await Promise.all(jobs);
        links.forEach(sync);
        status();
    }

    /* ---------- Verbindung ---------- */
    const links = [];
    let loaded = false;          // erst eintragen, wenn der aktuelle Stand da ist, sonst würde er überschrieben
    function ready(link) { link.ready = loaded = true; sync(link); status(); }
    function connect(url) {
        const link = { seen: {}, ready: false, client: mqtt.connect(url, { reconnectPeriod: 4000, connectTimeout: 10000, queueQoSZero: false }) };
        links.push(link);
        link.client.on('connect', () => {
            link.seen = {};
            link.ready = false;
            link.since = 0;
            link.client.subscribe(ROOM + '/+', err => {
                if (err) return;
                link.since = Date.now();
                // erst den gespeicherten Stand ankommen lassen, dann fehlende Einträge ergänzen
                clearTimeout(link.wait);
                link.wait = setTimeout(() => ready(link), mine() ? 1500 : 3000 + Math.random() * 9000);
            });
            status();
        });
        link.client.on('close', () => { link.ready = false; status(); });
        link.client.on('error', () => {});
        link.client.on('message', async (topic, payload) => {
            const k = topic.slice(PRE.length);
            if (!topic.startsWith(PRE) || !KEYS.includes(k)) return;
            const raw = payload.toString(), d = await verify(k, raw);
            link.seen[k] = d ? d.t : 0;
            if (d && (!store[k] || d.t > store[k].t)) { accept(k, d.t, d.v, raw); render(); }
            status();
        });
    }
    function sync(link) {
        if (!link.ready || !link.client.connected) return;
        for (const k of KEYS) if (store[k] && store[k].raw && (link.seen[k] || 0) < store[k].t) link.client.publish(PRE + k, store[k].raw, { retain: true });
    }
    setInterval(() => { links.forEach(sync); status(); }, 20000);

    function status() {
        const online = links.some(l => l.client.connected);
        const open = KEYS.some(k => mine() && store[k] && !links.some(l => (l.seen[k] || 0) >= store[k].t));
        const el = $('net'), text = !online ? 'Keine Verbindung' : open ? 'Wird gesendet' : 'Live';
        if (el.textContent !== text) el.textContent = text;
        el.className = 'net ' + (online ? (open ? '' : 'on') : 'off');
    }

    /* ---------- Anzeige ---------- */
    const svg = g => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${g.icon}"/></svg>`;
    const check = '<svg class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 7"/></svg>';
    const pad = n => String(n).padStart(2, '0');
    const clock = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60); };
    const dur = ms => { const m = Math.round(ms / 6e4), h = Math.floor(m / 60); return h ? h + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : '') : m + ' min'; };
    const est = g => (g.limit ? 'Limit ' : 'ca. ') + dur(g.min * 6e4);
    const plural = (g, n) => n === 1 || g.unit === 'Level' ? g.unit : g.unit === 'Punkt' ? 'Punkte' : g.unit + 's';

    function progress(g) {
        const edit = mine(), s = st(g);
        if (g.each) {
            if (!team().length) return edit ? '<p>Tragt oben erst eure Mitspieler ein.</p>' : '';
            return '<div class="chips">' + team().map((p, i) => {
                const f = s.who.includes(p);
                return edit ? `<button class="chip ${f ? 'f' : ''}" aria-pressed="${f}" data-a="who" data-i="${i}">${esc(p)}</button>` : `<span class="chip ${f ? 'f' : ''}">${esc(p)}</span>`;
            }).join('') + '</div>';
        }
        if (g.n === 1) return '';
        if (g.n > 10) return '<div class="meter"></div>';
        return '<div class="pips">' + Array.from({ length: g.n }, (_, i) => `<i class="${i < s.n ? 'f' : ''}"></i>`).join('') + '</div>';
    }
    function controls(g) {
        if (!mine()) return '';
        const s = st(g), b = (a, text, cls) => `<button data-a="${a}" class="${cls || ''}">${text}</button>`;
        let h = '';
        if (isDone(g)) h = g.each ? '' : b('minus', 'Doch nicht fertig');
        else {
            if (!g.each) h += g.n === 1 ? b('plus', 'Geschafft', 'go') : b('plus', '+1 ' + g.unit, 'go');
            if (g.n > 1 && s.n) h += g.streak ? b('lost', 'Verloren') : b('minus', '−1');
            h += s.run ? b('pause', 'Pause') : b('play', 'Spielen');
            if (g.limit && (s.run || time(g))) h += b('again', 'Neuer Versuch');
        }
        return h && `<div class="ctl">${h}</div>`;
    }
    function count(g) {
        if (g.each) return team().length ? `${winners(g).length} von ${team().length} haben gewonnen` : 'Offen';
        if (g.n === 1) return st(g).run ? 'Läuft gerade' : time(g) ? 'Angefangen' : 'Offen';
        return `${st(g).n} von ${g.n} ${plural(g, g.n)}${g.streak ? ' am Stück' : ''}`;
    }
    function tile(g) {
        const done = isDone(g), ms = time(g);
        return `<article class="game ${done ? 'done' : frac(g) ? 'part' : ''} ${g.min >= 240 ? 'wide' : ''} ${running() === g ? 'now' : ''}" data-g="${g.id}" style="--c:${g.c};--p:${frac(g) * 100}%">
            ${svg(g)}<h3>${g.name}</h3><p>${g.goal}</p>${progress(g)}
            <p class="stand">${done ? check + 'Geschafft' + (ms >= 6e4 ? ' in ' + dur(ms) : '') : count(g)}</p>
            ${done ? '' : `<p>${est(g)}</p>`}${controls(g)}</article>`;
    }
    function panel() {
        const all = score() === GAMES.length;
        const g = running() || (all ? null : GAMES.filter(x => !isDone(x) && st(x).last).sort((a, b) => st(b).last - st(a).last)[0]);
        const run = g && st(g).run, note = val('note');
        const head = all ? ['', 'Alles geschafft!', 'Alle Spiele in ' + dur(total()) + ' Spielzeit.']
            : score() ? ['', 'Gleich geht es weiter', '']
            : ['', 'Noch nicht gestartet', mine() ? 'Drückt unten bei einem Spiel auf „Spielen“, dann läuft hier die Zeit.' : 'Sobald ein Spiel läuft, siehst du es hier.'];
        return `<article class="live" id="panel" data-g="${g ? g.id : ''}" style="--c:${g ? g.c : all ? '#14784a' : '#22304f'};--p:${g ? frac(g) * 100 : 0}%">
            ${svg(g || GAME.fallguys)}
            <div class="who"><h2>${team().length ? esc(team().join(', ')) : overlay ? 'Winchallenge' : 'Unser Stand'}</h2><p class="big"><b>${score()}</b> von ${GAMES.length}</p></div>
            <div class="what">${g ? `<p class="state ${run ? 'on' : ''}">${run ? 'Läuft gerade' : 'Pause bei'}</p><h3>${g.name}</h3><p>${g.goal}</p>` : `<h3>${head[1]}</h3><p>${head[2]}</p>`}</div>
            ${g ? progress(g) + '<p class="time"><b class="clock"></b><span class="of"></span></p>' : ''}
            ${note ? `<p class="note">${esc(note)}</p>` : ''}${g ? controls(g) : ''}
            <p class="sum"></p></article>`;
    }
    function left() {
        const h = GAMES.reduce((s, g) => s + g.min * (1 - frac(g)), 0) / 60;
        return h <= 0 ? '' : ', noch ungefähr ' + (h < 1 ? dur(h * 36e5) : (Math.round(h * 2) / 2).toLocaleString('de-DE') + ' h');
    }
    function lead() {
        const n = GAMES.length - score();
        return !n ? 'Alles geschafft!' : n === GAMES.length ? `${n} Spiele, ein Team. Schaffen wir alle?` : n === 1 ? 'Nur noch ein Spiel.' : `Noch ${n} Spiele.`;
    }
    function tick() {
        const el = $('panel'), g = el && GAME[el.dataset.g];
        if (!el) return;
        el.querySelector('.sum').textContent = `${dur(total())} gespielt${left()}`;
        if (!g) return;
        const ms = time(g);
        el.querySelector('.clock').textContent = clock(ms);
        el.querySelector('.of').textContent = g.limit && ms > g.min * 6e4 ? 'Limit von ' + dur(g.min * 6e4) + ' überschritten' : 'von ' + est(g).replace('Limit', 'maximal');
    }
    function render() {
        // Fokus merken, weil Tafeln und Kacheln neu aufgebaut werden
        const a = document.activeElement, box = a && a.dataset.a && a.closest('[data-g]');
        const focus = box && `${box.id ? '#' + box.id : `#wall [data-g="${box.dataset.g}"]`} [data-a="${a.dataset.a}"]${a.dataset.i ? `[data-i="${a.dataset.i}"]` : ''}`;

        $('lead').textContent = lead();
        $('stage').innerHTML = panel();
        $('route').innerHTML = GAMES.map(g => `<i class="${running() === g ? 'now' : ''}" title="${g.name}" style="--c:${g.c};--m:${g.min};--p:${frac(g) * 100}%"></i>`).join('');
        $('route').setAttribute('aria-label', `${score()} von ${GAMES.length} Spielen geschafft`);
        $('wall').innerHTML = GAMES.map(tile).join('');

        $('team').hidden = !mine();
        $('edit-open').hidden = !!signKey;
        $('players').innerHTML = team().map((p, i) => `<button type="button" class="chip" data-del="${i}" aria-label="${esc(p)} entfernen">${esc(p)} ✕</button>`).join('');
        if (document.activeElement !== $('note')) $('note').value = val('note');
        tick();
        if (focus && document.activeElement !== a) { const el = document.querySelector(focus); if (el) el.focus({ preventScroll: true }); }
    }

    /* ---------- Eintragen ---------- */
    let undo = null, toastTimer;
    function toast(text, back) {
        undo = back;
        $('toast').firstElementChild.textContent = text;
        $('toast').lastElementChild.hidden = !back;
        $('toast').hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { $('toast').hidden = true; }, 7000);
    }
    function change(changes, text) {
        if (!loaded) { toast('Moment, der aktuelle Stand wird noch geladen'); return; }
        const back = Object.fromEntries(Object.keys(changes).map(k => [k, val(k)]));
        write(changes);
        toast(text, back);
    }
    const stopped = s => s.run ? { ...s, ms: s.ms + Math.max(0, Date.now() - s.run), run: 0, last: Date.now() } : s;

    document.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const g = GAME[b.closest('[data-g]').dataset.g];
        if (!mine()) return;
        const s = { ...st(g) }, out = {};
        let text = g.name + ': ';
        switch (b.dataset.a) {
            case 'plus': s.n = Math.min(g.n, s.n + 1); text += s.n === g.n ? 'geschafft!' : `${s.n} von ${g.n}`; break;
            case 'minus': s.n = Math.max(0, s.n - 1); text += g.n === 1 ? 'wieder offen' : `${s.n} von ${g.n}`; break;
            case 'lost': s.n = 0; text += 'wieder bei 0'; break;
            case 'again': s.past += time(g); s.ms = 0; s.run = s.run ? Date.now() : 0; text += 'neuer Versuch'; break;
            case 'pause': Object.assign(s, stopped(s)); text += 'Pause'; break;
            case 'play':
                GAMES.forEach(o => { if (o !== g && st(o).run) out[o.id] = stopped(st(o)); });
                s.run = s.last = Date.now(); text += 'läuft'; break;
            case 'who': {
                const p = team()[+b.dataset.i], has = s.who.includes(p);
                s.who = has ? s.who.filter(x => x !== p) : [...s.who, p];
                text += p + (has ? ' wieder offen' : ' hat gewonnen');
            }
        }
        const full = g.each ? team().every(p => s.who.includes(p)) : s.n >= g.n;
        out[g.id] = full ? stopped(s) : s;
        change(out, text);
    });
    $('toast').lastElementChild.addEventListener('click', () => { if (undo) write(undo); undo = null; $('toast').hidden = true; });

    $('player-form').addEventListener('submit', e => {
        e.preventDefault();
        const p = $('player').value.trim();
        if (!p) return;
        if (team().includes(p)) { toast(p + ' ist schon dabei'); return; }
        if (loaded) $('player').value = '';
        change({ team: [...team(), p] }, p + ' ist dabei');
    });
    $('players').addEventListener('click', e => {
        const b = e.target.closest('[data-del]');
        if (b) { const p = team()[+b.dataset.del]; change({ team: team().filter(x => x !== p) }, p + ' entfernt'); }
    });
    $('note-form').addEventListener('submit', e => { e.preventDefault(); change({ note: $('note').value.trim() }, $('note').value.trim() ? 'Nachricht gesendet' : 'Nachricht entfernt'); });
    $('reset').addEventListener('click', () => {
        if (confirm('Wirklich alle Spiele und Zeiten auf null setzen? Die Namen bleiben.')) change(Object.fromEntries(GAMES.map(g => [g.id, clean(g.id)])), 'Alles zurückgesetzt');
    });
    document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
        const base = location.origin + location.pathname, kind = b.dataset.copy;
        const url = kind === 'team' ? base + '#' + ls.get('gc.code') : kind === 'overlay' ? base + '?overlay' : base;
        try {
            await navigator.clipboard.writeText(url);
            toast(kind === 'team' ? 'Kopiert. Nur an Leute schicken, die eintragen dürfen!' : 'Link kopiert');
        } catch (e) { toast('Kopieren geht hier nicht'); }
    }));

    /* ---------- Anmelden ---------- */
    async function unlock(code) {
        try {
            code = code.trim().toLowerCase();
            const m = await crypto.subtle.importKey('raw', utf(code), 'PBKDF2', false, ['deriveKey']);
            const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(LOCK.salt), iterations: 310000 }, m, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
            const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(LOCK.iv) }, k, bytes(LOCK.box));
            signKey = await crypto.subtle.importKey('pkcs8', raw, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
            ls.set('gc.code', code);
            return true;
        } catch (e) { return false; }
    }
    $('edit-open').addEventListener('click', () => { $('login-err').textContent = ''; $('login').showModal(); });
    $('login-cancel').addEventListener('click', () => $('login').close());
    $('login-form').addEventListener('submit', async e => {
        e.preventDefault();
        $('login-go').disabled = true;
        const ok = await unlock($('code').value);
        $('login-go').disabled = false;
        if (!ok) { $('login-err').textContent = 'Der Code stimmt nicht.'; $('code').select(); return; }
        links.forEach(l => { if (l.client.connected && l.since) { clearTimeout(l.wait); l.wait = setTimeout(() => ready(l), Math.max(0, l.since + 1500 - Date.now())); } });
        $('code').value = '';
        $('login').close();
        render(); status();
    });
    $('logout').addEventListener('click', () => { signKey = null; ls.set('gc.code', ''); render(); status(); });

    /* ---------- Start ---------- */
    (async function () {
        // Code aus dem Team-Link sofort aus der Adresszeile nehmen, damit er im Stream nicht zu sehen ist
        const fromLink = decodeURIComponent(location.hash.slice(1));
        if (fromLink) history.replaceState(null, '', location.pathname + location.search);
        render();
        if (!window.crypto || !crypto.subtle) { $('net').textContent = 'Bitte über https öffnen'; return; }
        pubKey = crypto.subtle.importKey('raw', bytes(LOCK.pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        for (const k of KEYS) {
            const raw = ls.get('gc.1.' + k), d = raw && await verify(k, raw);
            if (d) accept(k, d.t, d.v, raw);
        }
        if (!overlay) {
            const saved = ls.get('gc.code');
            if (!(fromLink && await unlock(fromLink)) && saved) await unlock(saved);
        }
        render();
        BROKERS.forEach(connect);
        status();
        setInterval(tick, 1000);
    })();
})();
