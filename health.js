// =====================================================
// health.js — Auto-Fix, Sync Guardian & Reliability
// Runs after app.js. Monitors and self-heals the app.
// =====================================================

(function () {
    'use strict';

    const HEALTH_INTERVAL_MS  = 8000;   // check every 8 seconds
    const STALE_THRESHOLD_MS  = 20000;  // re-sync if Firebase silent > 20s
    const LOG_PREFIX          = '[HEALTH]';

    let lastFirebaseEventAt   = Date.now();
    let healthTimer           = null;
    let consecutiveFailures   = 0;

    // ── Helpers ────────────────────────────────────────────────────────────────

    function log(msg) {
        console.log(LOG_PREFIX + ' ' + msg);
    }

    function warn(msg) {
        console.warn(LOG_PREFIX + ' ' + msg);
    }

    // ── 1. Track every Firebase real-time event ─────────────────────────────────
    // Patch Firebase's .on() to stamp the last-heard time.
    function patchFirebasePulse() {
        if (typeof firebase === 'undefined' || !firebase.apps.length) return;
        try {
            const db = firebase.database();
            // .info/connected fires every time Firebase connection state changes
            db.ref('.info/connected').on('value', (snap) => {
                const connected = snap.val();
                lastFirebaseEventAt = Date.now();
                updateConnectionBadge(connected);
                if (connected) {
                    consecutiveFailures = 0;
                    log('Firebase connected.');
                } else {
                    warn('Firebase disconnected — will retry.');
                }
            });
        } catch (e) {
            warn('Could not patch Firebase pulse: ' + e.message);
        }
    }

    // ── 2. Visual connection badge ─────────────────────────────────────────────
    function updateConnectionBadge(online) {
        const badge = document.getElementById('connectionStatus');
        if (!badge) return;
        badge.style.display = 'flex';
        const dot  = badge.querySelector('.status-dot');
        const text = badge.querySelector('.status-text');
        if (online) {
            badge.style.background = 'rgba(16,185,129,0.15)';
            if (dot)  { dot.style.background  = '#10b981'; dot.style.boxShadow = '0 0 6px #10b981'; }
            if (text) text.textContent = 'Online';
        } else {
            badge.style.background = 'rgba(239,68,68,0.15)';
            if (dot)  { dot.style.background  = '#ef4444'; dot.style.boxShadow = '0 0 6px #ef4444'; }
            if (text) text.textContent = 'Offline';
        }
    }

    // ── 3. mainData integrity check ────────────────────────────────────────────
    function fixMainData() {
        if (typeof mainData === 'undefined' || typeof MAIN_ROWS === 'undefined') return false;
        let fixed = false;

        if (!Array.isArray(mainData)) {
            warn('mainData is not an array — rebuilding.');
            const old = mainData;
            mainData = [];
            if (typeof old === 'object' && old !== null) {
                for (const k in old) {
                    if (!isNaN(k)) mainData[parseInt(k)] = old[k];
                }
            }
            fixed = true;
        }

        for (let i = 0; i < MAIN_ROWS; i++) {
            if (!mainData[i] || typeof mainData[i] !== 'object') {
                mainData[i] = { name: '', rooms: [''], agency: '', arpon: '', arponVentas: 0, ventas: '', exp: false, locked: false, bb: false };
                fixed = true;
            } else {
                const r = mainData[i];
                if (!Array.isArray(r.rooms) || r.rooms.length === 0) { r.rooms = ['']; fixed = true; }
                if (typeof r.name        !== 'string')  { r.name        = '';    fixed = true; }
                if (typeof r.agency      !== 'string')  { r.agency      = '';    fixed = true; }
                if (typeof r.arpon       !== 'string')  { r.arpon       = '';    fixed = true; }
                if (typeof r.arponVentas !== 'number')  { r.arponVentas = 0;     fixed = true; }
                if (r.ventas  === null || r.ventas  === undefined) { r.ventas  = ''; fixed = true; }
                if (typeof r.exp    !== 'boolean')      { r.exp    = false; fixed = true; }
                if (typeof r.locked !== 'boolean')      { r.locked = false; fixed = true; }
                if (typeof r.bb     !== 'boolean')      { r.bb     = false; fixed = true; }
            }
        }

        if (fixed) warn('mainData repaired — re-rendering tables.');
        return fixed;
    }

    // ── 4. DOM table row count check ───────────────────────────────────────────
    function fixTableDOM() {
        const tbody = document.getElementById('mainTableBody');
        if (!tbody || typeof MAIN_ROWS === 'undefined') return;

        const rows = tbody.querySelectorAll('tr');

        // If we see the "Cargando..." placeholder, wait
        if (rows.length === 1 && rows[0].querySelector('td[colspan]')) return;

        if (rows.length === 0) {
            warn('Main table is empty — triggering re-render.');
            if (typeof initTables === 'function') { initTables(); }
            if (typeof calculateAll === 'function') { calculateAll(); }
            return;
        }

        // If row count differs from MAIN_ROWS, re-render
        if (rows.length !== MAIN_ROWS) {
            warn('Row count mismatch (' + rows.length + ' vs ' + MAIN_ROWS + ') — re-rendering.');
            if (typeof initTables === 'function') { initTables(); }
            if (typeof calculateAll === 'function') { calculateAll(); }
        }
    }

    // ── 5. Firebase stale check — force re-sync if silent too long ─────────────
    function checkFirebaseStale() {
        const silentMs = Date.now() - lastFirebaseEventAt;
        if (silentMs > STALE_THRESHOLD_MS) {
            consecutiveFailures++;
            warn('Firebase silent for ' + Math.round(silentMs / 1000) + 's (failure #' + consecutiveFailures + ').');

            if (consecutiveFailures >= 3) {
                warn('3 consecutive stale checks — forcing page reload to re-establish connection.');
                consecutiveFailures = 0;
                // Give user a moment before reloading
                setTimeout(() => {
                    // Only reload if still offline (avoid disrupting active use)
                    if (Date.now() - lastFirebaseEventAt > STALE_THRESHOLD_MS) {
                        location.reload();
                    }
                }, 2000);
            } else {
                // Try to re-establish Firebase connection
                try {
                    if (typeof firebase !== 'undefined' && firebase.apps.length) {
                        firebase.database().goOnline();
                        log('Forced Firebase goOnline().');
                    }
                } catch (e) {
                    warn('goOnline() failed: ' + e.message);
                }
            }
        } else {
            consecutiveFailures = 0;
        }
    }

    // ── 6. Detached event listener check ──────────────────────────────────────
    // If rows exist but lock buttons have no listeners (can happen after a bad re-render),
    // we detect it and re-run initTables.
    function checkOrphanedRows() {
        const tbody = document.getElementById('mainTableBody');
        if (!tbody) return;
        const firstLock = tbody.querySelector('.btn-lock');
        if (!firstLock) return;

        // We inject a small marker when initTables runs; if it's missing, re-render.
        if (!tbody.dataset.initialized) {
            warn('Table rows exist but initialization marker missing — re-rendering.');
            if (typeof initTables === 'function') initTables();
            if (typeof calculateAll === 'function') calculateAll();
        }
    }

    // Stamp the tbody when initTables runs so we can detect orphaned renders.
    // We patch initTables after it's defined.
    function patchInitTables() {
        if (typeof initTables !== 'function') return;
        const original = initTables;
        window.initTables = function () {
            original();
            const tbody = document.getElementById('mainTableBody');
            if (tbody) tbody.dataset.initialized = 'true';
        };
        log('initTables patched for health tracking.');
    }

    // ── 7. Calculations drift check ────────────────────────────────────────────
    // If stat displays are out of sync, re-run calculateAll.
    function checkCalculationDrift() {
        if (typeof calculateAll !== 'function') return;
        const statVentas = document.getElementById('statVentas');
        if (!statVentas) return;

        // Compute expected ventas from mainData
        if (typeof mainData === 'undefined') return;
        let expectedVentas = 0;
        for (let i = 0; i < mainData.length; i++) {
            if (mainData[i] && mainData[i].ventas !== '' && mainData[i].ventas !== null) {
                expectedVentas += parseInt(mainData[i].ventas) || 0;
            }
        }

        const displayedVentas = parseInt(statVentas.textContent) || 0;
        if (displayedVentas !== expectedVentas) {
            warn('Ventas drift detected (' + displayedVentas + ' displayed vs ' + expectedVentas + ' actual) — recalculating.');
            calculateAll();
        }
    }

    // ── Master health check loop ───────────────────────────────────────────────
    function runHealthCheck() {
        try {
            const dataFixed = fixMainData();
            fixTableDOM();
            checkFirebaseStale();
            checkOrphanedRows();
            checkCalculationDrift();
            if (dataFixed && typeof calculateAll === 'function') calculateAll();
        } catch (e) {
            warn('Health check error: ' + e.message);
        }
    }

    // ── Initialization ─────────────────────────────────────────────────────────
    function init() {
        log('Health monitor starting...');

        // Wait for app to be ready before patching
        const waitForApp = setInterval(() => {
            if (typeof initTables === 'function' && typeof mainData !== 'undefined') {
                clearInterval(waitForApp);
                patchFirebasePulse();
                patchInitTables();

                // First check after 3s (let app fully load first)
                setTimeout(() => {
                    runHealthCheck();
                    // Then run on interval
                    healthTimer = setInterval(runHealthCheck, HEALTH_INTERVAL_MS);
                    log('Health monitor active. Checking every ' + (HEALTH_INTERVAL_MS / 1000) + 's.');
                }, 3000);
            }
        }, 500);
    }

    // Start once DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Expose for manual debugging in browser console: health.runNow()
    window.health = {
        runNow: runHealthCheck,
        fixData: fixMainData,
        status: () => ({
            lastFirebaseEvent: new Date(lastFirebaseEventAt).toISOString(),
            silentMs: Date.now() - lastFirebaseEventAt,
            consecutiveFailures,
            mainDataLength: typeof mainData !== 'undefined' ? mainData.length : 'N/A',
            tableRows: (document.getElementById('mainTableBody') || {}).querySelectorAll
                ? document.getElementById('mainTableBody').querySelectorAll('tr').length
                : 'N/A'
        })
    };

    log('health.js loaded. Type health.status() in console for live diagnostics.');
})();
