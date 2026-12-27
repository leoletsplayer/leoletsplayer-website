/* Winchallenge: Live-Stand für alle.
   Die Website hat keinen eigenen Server. Der Stand läuft deshalb über zwei öffentliche MQTT-Vermittler,
   die immer die letzte Nachricht behalten. Jeder Eintrag ist unterschrieben: Lesen kann jeder,
   gültig eintragen nur, wer den Code kennt. Zusätzlich merkt sich jeder Browser
   den letzten Stand und schickt ihn erneut, falls ein Vermittler ihn verliert. */
(function () {
    'use strict';

    /* ===== SPIELE: hier Namen, Ziele und Zeiten ändern =====
       min: geschätzte Minuten, n: so viele Punkte bis geschafft, unit: Name eines Punkts,
       streak: Siege müssen am Stück sein, each: jeder Mitspieler muss es schaffen, limit: min ist ein Zeitlimit,
       c: Farbe, pos: Bildausschnitt, wide: doppelt breite Kachel. Bilder: img/winchallenge/<id>.webp und <id>-s.webp (klein) */
    const GAMES = [
        { id: 'fortnite', wide: 1, name: 'Fortnite', goal: '5 Wins, normal ranked', min: 120, n: 5, unit: 'Win', c: '#b98bff', pos: '50% 30%' },
        { id: 'rivals', name: 'Marvel Rivals', goal: 'Back to back to back Wins, unranked', min: 60, n: 3, unit: 'Win', streak: 1, c: '#ff5fa8', pos: '54% 40%' },
        { id: 'rocketleague', name: 'Rocket League', goal: 'Back to back to back Wins, ranked', min: 30, n: 3, unit: 'Win', streak: 1, c: '#4fb0ff', pos: '68% 45%' },
        { id: 'valorant', wide: 1, name: 'Valorant', goal: 'Back to back Wins, ranked', min: 240, n: 2, unit: 'Win', streak: 1, c: '#ff5865', pos: '66% 20%' },
        { id: 'schach', name: 'Schach', goal: 'Jeder gewinnt, nacheinander', min: 60, each: 1, c: '#f1c68a', pos: '50% 60%' },
        { id: 'fallguys', name: 'Fall Guys', goal: 'Jeder gewinnt einmal', min: 60, each: 1, c: '#ff83cd', pos: '60% 45%' },
        { id: 'minecraft', name: 'Minecraft', goal: 'Durchspielen in unter 1 Stunde', min: 60, n: 1, limit: 1, c: '#7edb55', pos: '76% 50%' },
        { id: 'repo', name: 'R.E.P.O.', goal: 'Level 10 erreichen', min: 120, n: 10, unit: 'Level', c: '#ff8648', pos: '80% 50%' },
        { id: 'higherlower', name: 'Higher Lower', goal: '30 Punkte erreichen', min: 30, n: 30, unit: 'Punkt', c: '#2fe083', pos: '50% 50%' },
        { id: 'wwm', name: 'Wer wird Millionär', goal: 'Gewinnen', min: 30, n: 1, c: '#8f9bff', pos: '50% 70%' },
        { id: 'peak', name: 'Peak', goal: 'Durchspielen', min: 60, n: 1, c: '#ffb766', pos: '8% 40%' },
        { id: 'chained', wide: 1, name: 'Chained Together', goal: 'Durchspielen', min: 240, n: 1, c: '#ff9a3d', pos: '50% 55%' }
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

    /* ---------- Stand ---------- */
    const store = {};            // Schlüssel -> { t: Zeitstempel, v: Wert, raw: unterschriebene Nachricht }
    let signKey = null, pubKey = null;
    const mine = () => !!signKey;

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
                setTimeout(() => { loaded = true; }, 2000);     // bis dahin ist der gespeicherte Stand angekommen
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
    // schreibt nur, wenn sich etwas geändert hat, damit Bilder und Bewegungen nicht flackern
    function put(el, html) { if (el.shown !== html) { el.shown = html; el.innerHTML = html; } }
    const image = (g, small) => `img/winchallenge/${g.id}${small ? '-s' : ''}.webp`;
    const current = () => running() || GAMES.filter(g => !isDone(g) && st(g).last).sort((a, b) => st(b).last - st(a).last)[0];

    function buildWall() {
        $('wall').innerHTML = GAMES.map(g => `<article class="game" data-g="${g.id}" style="--c:${g.c}">
            <img src="${image(g, !g.wide)}" alt="" style="object-position:${g.pos}"><div class="in"></div></article>`).join('');
        $('route').innerHTML = GAMES.map(g => `<i title="${g.name}" style="--c:${g.c};--m:${g.min}"><img src="${image(g, 1)}" alt="" style="object-position:${g.pos}"></i>`).join('');
    }
    function tiles() {
        GAMES.forEach((g, i) => {
            const el = $('wall').children[i], seg = $('route').children[i], done = isDone(g), ms = time(g), now = running() === g;
            el.className = `game ${g.wide ? 'wide' : ''} ${done ? 'done' : frac(g) ? 'part' : ''} ${now ? 'now' : ''}`;
            seg.className = `${done ? 'done' : ''} ${now ? 'now' : ''}`;
            for (const x of [el, seg]) x.style.setProperty('--p', frac(g) * 100 + '%');
            put(el.lastElementChild, `${done ? `<b class="stamp">${check}Geschafft</b>` : now ? '<b class="stamp live-tag">Läuft</b>' : ''}
                <h3>${g.name}</h3><p>${g.goal}</p>${progress(g)}
                ${done ? (ms >= 6e4 ? `<p class="stand">In ${dur(ms)}</p>` : '') : `<p class="stand"><span>${count(g)}</span> <span>${est(g)}</span></p>`}${controls(g)}`);
        });
    }
    function panel() {
        const el = $('panel'), all = score() === GAMES.length, g = current(), run = g && st(g).run, note = val('note');
        const pic = image(g || GAME[all ? 'fallguys' : 'fortnite']);
        if (!$('art').src.endsWith(pic)) { $('art').src = pic; $('art').style.objectPosition = (g || GAME[all ? 'fallguys' : 'fortnite']).pos; }
        el.dataset.g = g ? g.id : '';
        el.style.setProperty('--c', g ? g.c : '#b98bff');
        el.style.setProperty('--p', g ? frac(g) * 100 + '%' : '0%');
        const text = all ? ['Alles geschafft!', `Alle ${GAMES.length} Spiele in ${dur(total())} Spielzeit.`]
            : score() ? ['Gleich geht’s weiter', 'Das nächste Spiel startet gleich.']
            : ['Bald geht’s los', mine() ? 'Drückt unten bei einem Spiel auf „Spielen“, dann läuft hier die Zeit.' : 'Sobald ein Spiel läuft, siehst du es hier.'];
        put($('now'), `${g ? `<p class="state ${run ? 'on' : ''}">${run ? 'Läuft gerade' : 'Pause bei'}</p><h2>${g.name}</h2><p class="goal">${g.goal}</p>${progress(g)}
                <p class="time"><b class="clock"></b><span class="of"></span></p>` : `<h2>${text[0]}</h2><p class="goal">${text[1]}</p>`}
            ${note ? `<p class="note">${esc(note)}</p>` : ''}${g ? controls(g) : ''}`);
        put($('score'), `<p class="big"><b>${score()}</b><span>von ${GAMES.length}</span></p><p class="total"><b></b><span>Gesamtzeit</span></p><p class="sum"></p>${team().length ? `<p class="crew">${esc(team().join(', '))}</p>` : ''}`);
    }

    /* ---------- Jubel, wenn ein Spiel geschafft ist ---------- */
    let before = null, partyTimer;
    function party() {
        const now = GAMES.filter(isDone).map(g => g.id), fresh = before && loaded ? now.filter(id => !before.includes(id)) : [];
        before = now;
        if (fresh.length !== 1) return;      // beim Laden oder Zurückholen nicht jubeln
        const g = GAME[fresh[0]], el = $('party');
        el.style.setProperty('--c', g.c);
        el.innerHTML = `<img src="${image(g)}" alt="" style="object-position:${g.pos}"><div><p>${now.length === GAMES.length ? 'Winchallenge komplett!' : 'Geschafft!'}</p><h2>${g.name}</h2></div>` +
            Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * .9).toFixed(2)}s;background:${GAMES[i % GAMES.length].c}"></i>`).join('');
        el.hidden = false;
        clearTimeout(partyTimer);
        partyTimer = setTimeout(() => { el.hidden = true; el.innerHTML = ''; }, 5000);
    }
    function left() {
        const h = GAMES.reduce((s, g) => s + g.min * (1 - frac(g)), 0) / 60;
        return h <= 0 ? '' : 'Noch ungefähr ' + (h < 1 ? dur(h * 36e5) : (Math.round(h * 2) / 2).toLocaleString('de-DE') + ' h');
    }
    function lead() {
        const n = GAMES.length - score();
        return !n ? 'Alles geschafft!' : n === GAMES.length ? `${n} Spiele, ein Team. Schaffen wir alle?` : n === 1 ? 'Nur noch ein Spiel.' : `Noch ${n} Spiele.`;
    }
    function tick() {
        const root = $('panel'), g = GAME[root.dataset.g], sum = root.querySelector('.sum');
        root.querySelector('.total b').textContent = clock(total());      // nur berechnet, wird nirgends gespeichert
        sum.textContent = left();
        if (!g || !root.querySelector('.clock')) return;
        const ms = time(g), of = root.querySelector('.of');
        root.querySelector('.clock').textContent = clock(ms);
        if (of) of.textContent = g.limit && ms > g.min * 6e4 ? 'Limit von ' + dur(g.min * 6e4) + ' überschritten' : 'von ' + est(g).replace('Limit', 'maximal');
    }
    function render() {
        party();
        // Fokus merken, weil Tafeln und Kacheln neu aufgebaut werden
        const a = document.activeElement, box = a && a.dataset.a && a.closest('[data-g]');
        const focus = box && `${box.id ? '#' + box.id : `#wall [data-g="${box.dataset.g}"]`} [data-a="${a.dataset.a}"]${a.dataset.i ? `[data-i="${a.dataset.i}"]` : ''}`;

        $('lead').textContent = lead();
        panel();
        tiles();
        $('route').setAttribute('aria-label', `${score()} von ${GAMES.length} Spielen geschafft`);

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
        const url = kind === 'team' ? base + '#' + ls.get('gc.code') : kind === 'watch' ? base : base.replace(/[^/]*$/, kind);      // sonst: Dateiname eines Overlays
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
        buildWall();
        render();
        if (!window.crypto || !crypto.subtle) { $('net').textContent = 'Bitte über https öffnen'; return; }
        pubKey = crypto.subtle.importKey('raw', bytes(LOCK.pub), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
        for (const k of KEYS) {
            const raw = ls.get('gc.1.' + k), d = raw && await verify(k, raw);
            if (d) accept(k, d.t, d.v, raw);
        }
        const saved = ls.get('gc.code');
        if (!(fromLink && await unlock(fromLink)) && saved) await unlock(saved);
        render();
        BROKERS.forEach(connect);
        status();
        setInterval(tick, 1000);
    })();
})();
