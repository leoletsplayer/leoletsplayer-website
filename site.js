/* Gemeinsames Skript aller Seiten: Passwortabfrage.
   Hinweis: Das ist eine einfache Sperre im Browser, kein echter Serverschutz. */
(function () {
    'use strict';
    // SCHALTER: false = Seite ist offen, true = Passwortabfrage ist wieder an (gleiches Passwort wie vorher)
    var PASSWORT_AKTIV = false;
    if (!PASSWORT_AKTIV) return;

    // Prüfsumme des Passworts (nicht das Passwort selbst): SHA-256 von "leoletsplayer:" + Passwort
    var PASS_HASH = '003940c9f89ba5c3a059dc60d286d7efe638bc3a10f7d30cd323625d270ecb37';
    var SALT = 'leoletsplayer:';
    var root = document.documentElement;
    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    try { localStorage.removeItem('site.admin'); } catch (e) {}   // Rest der früheren Statistik-Anmeldung
    function hash(text) {
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + text)).then(function (buf) {
            return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        });
    }
    if (get('site.unlock') === PASS_HASH) return;
    root.style.visibility = 'hidden';

    function showDialog() {
        var wrap = document.createElement('div');
        wrap.setAttribute('style', 'visibility:visible;position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:16px;background:#f5f6f8;font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0e1116');
        wrap.innerHTML =
            '<form style="background:#fff;border-radius:20px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 8px 24px rgba(16,24,40,.1);padding:28px;width:min(100%,360px);display:flex;flex-direction:column;gap:14px">' +
            '<div style="font-weight:700;font-size:22px;letter-spacing:-.02em">Geschützte Seite</div>' +
            '<div style="color:#687182;font-size:15px">Bitte gib das Passwort ein, um die Seite zu öffnen.</div>' +
            '<input type="password" autocomplete="current-password" aria-label="Passwort" style="font:inherit;padding:12px 14px;border:0;border-radius:12px;background:#f1f3f7;color:inherit;outline-offset:2px">' +
            '<div role="alert" style="color:#b3261e;font-size:14px;min-height:20px"></div>' +
            '<div style="display:flex;justify-content:flex-end"><button type="submit" style="font:600 15px/1 inherit;border:0;border-radius:999px;padding:12px 18px;cursor:pointer;background:#2d5bff;color:#fff">Öffnen</button></div></form>';
        var form = wrap.firstChild, input = form.querySelector('input'), err = form.querySelector('[role=alert]');
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            hash(input.value).then(function (h) {
                if (h === PASS_HASH) { set('site.unlock', h); wrap.remove(); root.style.visibility = ''; }
                else { err.textContent = 'Das Passwort stimmt nicht.'; input.select(); }
            }).catch(function () { err.textContent = 'Die Prüfung ist in diesem Browser nicht möglich.'; });
        });
        (document.body || root).appendChild(wrap); input.focus();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showDialog); else showDialog();
})();
