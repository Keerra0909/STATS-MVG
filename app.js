

window.getCurrentUserInitials = function() {

    try {

        let userData = JSON.parse(localStorage.getItem('powerline_current_user'));

        let name = userData.fullName || userData.firstName || userData.name || '';

        if (name) {

            let parts = name.trim().split(/\s+/);

            let first = parts[0] ? parts[0].charAt(0).toLowerCase() : '';

            let last = parts.length > 1 ? parts[1].charAt(0).toLowerCase() : '';

            

            if (userData.lastName && userData.lastName.trim() !== '') {

                last = userData.lastName.trim().charAt(0).toLowerCase();

            }

            

            let initials = '';

            if (first) initials += first + '.';

            if (last) initials += last + '.';

            return initials;

        }

    } catch (e) {}

    return '';

};

// Inject SweetAlert2 Dark Mode styling globally

var _swalStyle = document.createElement('style');

_swalStyle.innerHTML = `

    body.dark-mode .swal2-popup, [data-theme="dark"] .swal2-popup {

        background: #0A0A0A !important;

        color: #f1f5f9 !important;

    }

    body.dark-mode .swal2-title, body.dark-mode .swal2-content, body.dark-mode .swal2-html-container,

    [data-theme="dark"] .swal2-title, [data-theme="dark"] .swal2-content, [data-theme="dark"] .swal2-html-container {

        color: #f1f5f9 !important;

    }

`;

document.head.appendChild(_swalStyle);



// Parametros de solo lectura

var readonlyUrlParams = new URLSearchParams(window.location.search);

var isReadOnly = readonlyUrlParams.get('readonly') === 'true';

if (isReadOnly) document.body.classList.add('readonly-mode');



// Constantes

var MAIN_ROWS = 150; // Capacidad inicial, puede crecer dinámicamente

var EARLY_ROWS = 5;



// DOM Elements

var mainTbody = document.getElementById('mainTableBody');

var topRTableBody = document.getElementById('topRightTableBody');

var lobbyTableBody = document.getElementById('lobbyTableBody');



var inputAfectas = document.getElementById('inputAfectas');

var statContactadas = document.getElementById('statContactadas');

var statNoContables = document.getElementById('statNoContables');

var statVentas = document.getElementById('statVentas');

var statCierre = document.getElementById('statCierre');

var inputQuote = document.getElementById('inputQuote');



// THEME LOGIC

var btnToggleTheme = (document.getElementById('themeToggleBtn') || document.getElementById('btnToggleTheme'));

var themeText = document.getElementById('themeText');

var currentTheme = localStorage.getItem('powerline_theme') || 'dark';



function applyTheme(theme) {

    if (theme === 'dark') {

        document.documentElement.setAttribute('data-theme', 'dark');

        document.body.classList.add('dark-mode');

        if(themeText) themeText.textContent = 'Modo Claro';

        if (btnToggleTheme) { let s = btnToggleTheme.querySelector('span'); if (s) s.textContent = '☀️'; else btnToggleTheme.textContent = '☀️'; }

    } else {

        document.documentElement.removeAttribute('data-theme');

        document.body.classList.remove('dark-mode');

        if(themeText) themeText.textContent = 'Modo Oscuro';

        if (btnToggleTheme) { let s = btnToggleTheme.querySelector('span'); if (s) s.textContent = '🌙'; else btnToggleTheme.textContent = '🌙'; }

    }

}



// Ensure theme is applied properly after DOM is loaded or immediately if already loaded

function initTheme() {

    // Re-select in case components.js just injected it

    btnToggleTheme = (document.getElementById('themeToggleBtn') || document.getElementById('btnToggleTheme'));

    themeText = document.getElementById('themeText');

    

    applyTheme(currentTheme);



    if (btnToggleTheme) {
        if (!btnToggleTheme.dataset.themeListener) {
            btnToggleTheme.addEventListener('click', () => {
                currentTheme = currentTheme === 'light' ? 'dark' : 'light';
                localStorage.setItem('powerline_theme', currentTheme);
                applyTheme(currentTheme);
            });
            btnToggleTheme.dataset.themeListener = "true";
        }
    }
}



// Run immediately

initTheme();

// Aúnd run again after components.js injects the sidebar

document.addEventListener('DOMContentLoaded', () => {

    setTimeout(initTheme, 100);

});



// VARIABLE GLOBAL DE LOBBY — set after auth+lobby selection

var GLOBAL_LOBBY = localStorage.getItem('powerline_current_lobby') || 'NIZUC';



var urlParams = new URLSearchParams(window.location.search);

var historicDate = urlParams.get('date');

var isHistoricMode = !!historicDate;



var db = null;

var dbRef = null;



// Firebase was already initialized by auth.js; we just grab the instance.

if (typeof firebase !== 'undefined' && firebase.apps.length) {

    db = firebase.database();

    if (isHistoricMode) {

        dbRef = db.ref('historico/' + GLOBAL_LOBBY + '/' + historicDate);

    } else {

        dbRef = db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/rows');

    }

}

var windowIsApplyingRemote = false;



// Global Error Logger for Auto-diagnóstico

window.addEventListener('error', function(event) {

    if (db) {

        const errorData = {

            message: event.message || "Unknown error",

            source: event.filename || "Unknown file",

            lineno: event.lineno || 0,

            colno: event.colno || 0,

            stack: event.error && event.error.stack ? event.error.stack : "No stack trace",

            timestamp: new Date().toISOString(),

            lobby: GLOBAL_LOBBY,

            userAgent: navigator.userAgent

        };

        db.ref('logs/errors').push(errorData).catch(err => console.error("Could not save log to Firebase:", err));

    }

});



window.addEventListener('unhandledrejection', function(event) {

    if (db) {

        const errorData = {

            message: event.reason ? (event.reason.message || event.reason.toString()) : "Unhandled Promise Rejection",

            stack: event.reason && event.reason.stack ? event.reason.stack : "No stack trace",

            timestamp: new Date().toISOString(),

            lobby: GLOBAL_LOBBY,

            userAgent: navigator.userAgent

        };

        db.ref('logs/errors').push(errorData).catch(err => console.error("Could not save log to Firebase:", err));

    }

});



// Create empty array

function createEmptyRow() {

    return {

        name: '',

        nameEnteredBy: '',

        rooms: [''],

        agency: '',

        arpon: '',

        arponEnteredBy: '',

        arponVentas: 0,

        ventas: "",

        exp: null,

        locked: false,

        bb: false

    };

}



var mainData = Array(MAIN_ROWS).fill(null).map(() => createEmptyRow());



function sanitizeMainData() {

    if (!Array.isArray(mainData)) {

        let oldData = mainData;

        mainData = [];

        if (typeof oldData === 'object' && oldData !== null) {

            for (let k in oldData) {

                if (!isNaN(k)) mainData[parseInt(k)] = oldData[k];

            }

        }

    }

    for (let i = 0; i < MAIN_ROWS; i++) {

        if (!mainData[i]) {

            mainData[i] = createEmptyRow();

        } else {

            mainData[i].name = mainData[i].name || '';

            mainData[i].nameEnteredBy = mainData[i].nameEnteredBy || '';
            mainData[i].nameEnteredAt = mainData[i].nameEnteredAt || '';

            if (!Array.isArray(mainData[i].rooms)) {

                if (typeof mainData[i].rooms === 'object' && mainData[i].rooms !== null) {

                    mainData[i].rooms = Object.values(mainData[i].rooms);

                } else {

                    mainData[i].rooms = [''];

                }

            }

            if (mainData[i].rooms.length === 0) mainData[i].rooms = [''];

            mainData[i].agency = mainData[i].agency || '';

            mainData[i].arpon = mainData[i].arpon || '';

            mainData[i].arponEnteredBy = mainData[i].arponEnteredBy || '';

            mainData[i].arponVentas = mainData[i].arponVentas || 0;

            mainData[i].ventas = mainData[i].ventas !== undefined ? mainData[i].ventas : "";

            mainData[i].exp = mainData[i].exp || false;

            mainData[i].locked = mainData[i].locked || false;

            mainData[i].bb = mainData[i].bb || false;

        }

    }

}





// Real-time Firebase sync — fires instantly whenever ANY user saves a change

function patchRow(i, row) {

        if (!mainTbody) return;

        const tr = mainTbody.querySelector('tr:nth-child(' + (i + 1) + ')');

        if (!tr) return;

        const active = document.activeElement;



        // NOMBRE: always rebuild options so ANY name (ISA, NANCY, etc.) has a matching option

        const selName = tr.querySelector('.input-name');

        if (selName && active !== selName) {

            mainData[i].name = row.name;

            mainData[i].nameEnteredBy = row.nameEnteredBy;
            mainData[i].nameEnteredAt = row.nameEnteredAt;

            if (typeof buildNameOptions === 'function') {

                window._isProgrammaticNameUpdate = true;

                if (window._nameUpdateTimeout) clearTimeout(window._nameUpdateTimeout);

                selName.innerHTML = buildNameOptions(row.name);

                selName.title = row.nameEnteredBy ? `Capturado por: ${row.nameEnteredBy}` : '';

                window._nameUpdateTimeout = setTimeout(() => { window._isProgrammaticNameUpdate = false; }, 200);

            }

        }

        const lblName = tr.querySelector('.entered-by-label-name');
        if (lblName) {
            lblName.textContent = row.nameEnteredBy ? `(por ${row.nameEnteredBy})` : '';
        }
        const timeBadge = tr.querySelector('.name-time-badge');
        if (timeBadge) {
            timeBadge.textContent = row.nameEnteredAt || '';
        }



        const selAgency = tr.querySelector('.input-agency');

        if (selAgency && active !== selAgency) {

            mainData[i].agency = row.agency;

            if (typeof jQuery !== 'undefined') {

                jQuery(selAgency).empty().html(buildAgencyOptions(row.agency)).val(row.agency).trigger('change.select2');

            } else {

                selAgency.innerHTML = buildAgencyOptions(row.agency);

            }

        }



        const selVentas = tr.querySelector('.input-ventas');

        if (selVentas && active !== selVentas) {

            mainData[i].ventas = row.ventas;

            selVentas.value = row.ventas;

        }



        // Sync EXP.C checkbox from Firebase

        const chkExp = tr.querySelector('.input-exp');

        if (chkExp && active !== chkExp) {

            mainData[i].exp = row.exp === true ? true : (row.exp === false ? false : null);

            chkExp.checked = (row.exp === true);

        }



        const chkBb = tr.querySelector('.input-bb');

        if (chkBb && active !== chkBb) {

            mainData[i].bb = row.bb;

            chkBb.checked = row.bb;

        }



        const inpArpon = tr.querySelector('.input-arpon');

        if (inpArpon && active !== inpArpon) {

            mainData[i].arpon = row.arpon;

            mainData[i].arponEnteredBy = row.arponEnteredBy;

            if (typeof buildNameOptions === 'function') {

                inpArpon.innerHTML = buildNameOptions(row.arpon);

                inpArpon.title = row.arponEnteredBy ? `Capturado por: ${row.arponEnteredBy}` : '';

            }

        }

        const lblArpon = tr.querySelector('.entered-by-label-arpon');

        if (lblArpon) {

            lblArpon.textContent = row.arponEnteredBy ? `(por ${row.arponEnteredBy})` : '';

        }



        const selArponVentas = tr.querySelector('.select-arpon-ventas');

        if (selArponVentas && active !== selArponVentas) {

            mainData[i].arponVentas = row.arponVentas;

            selArponVentas.value = row.arponVentas;

        }



        const btnArpon    = tr.querySelector('.btn-arpon');

        const arponInputs = tr.querySelector('.arpon-inputs');

        if (row.arponVentas > 0 || row.arpon !== '') {

            if (btnArpon)    btnArpon.classList.add('hidden');

            if (arponInputs) arponInputs.classList.remove('hidden');

        } else {

            if (btnArpon)    btnArpon.classList.remove('hidden');

            if (arponInputs) arponInputs.classList.add('hidden');

        }



        const roomBox = tr.querySelector('.room-inputs-container');

        if (roomBox) {

            let roomFocused = false;

            roomBox.querySelectorAll('.input-room').forEach(r => { if (active === r) roomFocused = true; });

            if (!roomFocused) {

                const rooms = (row.rooms && row.rooms.length) ? row.rooms : [''];

                mainData[i].rooms = rooms;

                roomBox.innerHTML = rooms.map(r =>

                    "<input type='text' inputmode='numeric' pattern='[0-9]*' class='input-room' data-index='" + i + "' value='" + r + "'>"

                ).join('');

                roomBox.querySelectorAll('.input-room').forEach(inp => {

                    const fn = e => {

                        const idx = e.target.getAttribute('data-index');

                        updateRoomData(idx, e.target.closest('.room-inputs-container'));

                        saveRowToFirebase(idx);

                        calculateAll();

                    };

                    inp.addEventListener('input', fn);

                    inp.addEventListener('change', fn);

                    inp.addEventListener('blur', fn);

                });

            }

        }



        // Lock state

        mainData[i].locked = row.locked;

        mainData[i].autoLocked = row.autoLocked;

        mainData[i].editRequested = row.editRequested;

        mainData[i].editRequestedBy = row.editRequestedBy;

        

        // Determine if current user can see the pending edit state

        const _currentRole = (typeof currentUserData !== 'undefined' && currentUserData) ? currentUserData.role : '';

        const _currentName = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.firstName || '').toUpperCase() : '';

        const _isPrivileged = (_currentRole === 'supervisor' || _currentRole === 'admin' || _currentRole === 'mod' || _currentRole === 'gerente');

        const _isRequester = row.editRequestedBy && _currentName && row.editRequestedBy.toUpperCase() === _currentName;

        const _canSeeEditRequestá = row.editRequested && (_isPrivileged || _isRequester);

        

        let existingBadge = tr.querySelector('.edit-requested-badge');

        if (existingBadge) existingBadge.remove();

        

        if (_canSeeEditRequestá) {

            tr.style.backgroundColor = 'rgba(245, 158, 11, 0.15)'; // Yellow tint

            const btnLock = tr.querySelector('.btn-lock');

            const td = btnLock ? btnLock.closest('td') : null;

            if (td) {

                td.insertAdjacentHTML('beforeend', '<div class="edit-requested-badge" style="color:#ef4444; font-size:0.6rem; font-weight:bold; margin-top:2px;">Edición Solicitada</div>');

            }

        } else {

            tr.style.backgroundColor = '';

        }



        if (row.locked) {

            tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {

                el.disabled = true;

                if (el.tagName === 'INPUT' || el.tagName === 'SELECT') {

                    el.style.background = 'var(--bg-elevated)';

                    el.style.border     = '1px solid transparent';

                    el.style.color      = '#9ca3af';

                }

            });

            tr.style.opacity = '0.8';

            const bl = tr.querySelector('.btn-lock');

            if (bl) bl.textContent = _canSeeEditRequestá ? '⏳' : '🔒';

        } else {

            tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {

                el.disabled = false;

                el.style.background = '';

                el.style.border     = '';

                el.style.color      = '';

            });

            tr.style.opacity = '1';

            const bl = tr.querySelector('.btn-lock');

            if (bl) bl.textContent = '\uD83D\uDCBE';

        }

    }



function _attachFirebaseListeners() {

    // ── Helper: patch one row's DOM from a data object ────────────────────────

    // ── Render the table immediately (fast) then fill with Firebase data ───────

    initTables();

    windowIsApplyingRemote = true;

    // NOTE: Do NOT call calculateAll() here — mainData is still empty at this point

    // and calculateAll() saves to localStorage, which would destároy the backup.

    // calculateAll() will be called once real Firebase data arrives.

    windowIsApplyingRemote = false;

    renderReports();



    if (!dbRef) return; // No Firebase — done



    // ── Wire bottomStats ───────────────────────────────────────────────────────

    if (db) {

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/bottomStats').on('value', (snap) => {

            if (!snap.exists()) {
                noContables = 0;
                parejasAfectasManual = 0;
                if (typeof inputAfectas !== 'undefined' && inputAfectas) inputAfectas.value = '';
                calculateAll();
                return;
            }

            const s = snap.val();

            if (s.noContables !== undefined) {

                noContables = s.noContables;

                

            }

            if (s.parejasAfectasManual !== undefined && document.activeElement !== inputAfectas) {

                parejasAfectasManual = s.parejasAfectasManual;

                if (inputAfectas) inputAfectas.value = parejasAfectasManual || '';

            }

            windowIsApplyingRemote = true;

            calculateAll();

            windowIsApplyingRemote = false;

        });

        

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/links').on('value', (snap) => {

            // Normalize: Firebase can return object or array, always flatten to array

            let arr = snap.val() || [];

            if (!Array.isArray(arr)) arr = Object.values(arr);

            linksData = arr.filter(l => l !== null && l !== undefined);

            windowIsApplyingRemote = true;

            calculateAll();

            windowIsApplyingRemote = false;

            if (typeof renderLinkList === 'function') renderLinkList();

        });

        

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/reports').on('value', (snap) => {

            if (window._savingReports) return; // skip only if WE just saved (avoid echo)

            // Normalize: Firebase can return object or array, always flatten to array

            let arr = snap.val() || [];

            if (!Array.isArray(arr)) arr = Object.values(arr);

            reportsData = arr.filter(r => r !== null && r !== undefined);

            renderReports();

            windowIsApplyingRemote = true;

            calculateAll();

            windowIsApplyingRemote = false;

        });



        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/diamantes').on('value', (snap) => {

            if (window._savingDiamantes) return; // skip only if WE just saved (avoid echo)

            // Normalize: Firebase can return object or array, always flatten to array

            let arr = snap.val() || [];

            if (!Array.isArray(arr)) arr = Object.values(arr);

            diamantesData = arr.filter(d => d !== null && d !== undefined);

            renderDiamantes();

        });

        

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/quote').on('value', (snap) => {

            const val = snap.val();

            let q = '';

            let author = '';

            if (typeof val === 'string') {

                q = val;

            } else if (val && typeof val === 'object') {

                q = val.text || '';

                author = val.author || '';

            }

            if (inputQuote && document.activeElement !== inputQuote) {

                inputQuote.value = q;

            }

            const authorSpan = document.getElementById('quoteAuthorDisplay');

            if (authorSpan) {

                if (author) {

                    authorSpan.textContent = '(' + author + ')';

                } else {

                    authorSpan.textContent = '';

                }

            }

        });



        // ==========================================

        // FORCE CACHE INVALIDATION FOR iOS PWAs

        // ==========================================

        db.ref('global_version').on('value', snap => {

            const serverVersion = snap.val();

            const currentClientVersion = '1.0.1'; // Update this string in future deployments to force reload

            if (serverVersion && serverVersion !== currentClientVersion) {

                // If the server tells us there's a new version, forcefully bypass the iOS PWA cache

                window.location.href = window.location.pathname + '?v=' + serverVersion;

            }

        });

    }



    // ✅ FASE 1: Optimización de Rendimiento (Modo Súper-Ligero)

    function sanitizeRowObject(row) {

        row.name          = row.name          || '';

        row.nameEnteredBy = row.nameEnteredBy  || '';
        row.nameEnteredAt = row.nameEnteredAt  || '';

        if (Array.isArray(row.rooms)) {

        } else if (typeof row.rooms === 'object' && row.rooms !== null) {

            row.rooms = Object.values(row.rooms);

        } else {

            row.rooms = [''];

        }

        if (row.rooms.length === 0) row.rooms = [''];

        row.agency             = row.agency             || '';

        row.arpon              = row.arpon              || '';

        row.arponEnteredBy     = row.arponEnteredBy     || '';

        row.arponVentas        = row.arponVentas        || 0;

        row.ventas             = row.ventas             !== undefined ? row.ventas : '';

        row.exp                = row.exp    || false;

        row.locked             = row.locked || false;

        row.autoLocked         = row.autoLocked || false;

        row.bb                 = row.bb     || false;

        row.editRequested      = row.editRequested      || false;

        row.editRequestedBy    = row.editRequestedBy    || '';

        row.editRequestedLobby = row.editRequestedLobby || '';

    }



    dbRef.once('value', (snapshot) => {

        const data = snapshot.val();



        if (!data) {

            mainData = [];

            for (let i = 0; i < MAIN_ROWS; i++) mainData.push(createEmptyRow());

            sanitizeMainData();

            windowIsApplyingRemote = true;

            try {

                initTables();

                calculateAll();

            } finally {

                windowIsApplyingRemote = false;

            }

        } else {

            try {

                const firebaseKeys = Object.keys(data).map(k => parseInt(k, 10)).filter(k => !isNaN(k));

                const maxKey = firebaseKeys.length > 0 ? Math.max(...firebaseKeys) : -1;



                if (maxKey >= MAIN_ROWS) {

                    while (mainData.length <= maxKey) mainData.push(createEmptyRow());

                    MAIN_ROWS = maxKey + 1;

                }



                windowIsApplyingRemote = true;

                initTables(); // Siempre renderizar para refrescar IDs y expansiones SIEMPRE EN INITIAL LOAD

                for (const idx of firebaseKeys) {

                    const row = data[idx];

                    if (!row) continue;



                    sanitizeRowObject(row);

                    if (!mainData[idx]) mainData[idx] = createEmptyRow();

                    mainData[idx] = Object.assign({}, mainData[idx], row);



                    if (saveTimeouts[idx]) continue;

                    patchRow(idx, row);

                }

                windowIsApplyingRemote = false;

                calculateAll();

            } catch (err) {

                console.error('Firebase sync error:', err);

                windowIsApplyingRemote = false;

            }

        }



        if (typeof setupLiveLocks === 'function' && typeof liveLocksSetup === 'undefined') {

            window.liveLocksSetup = true;
            setupLiveLocks();
            if (typeof initRolesSync === 'function') initRolesSync();
        }



        // EVENTOS QUIRÚRGICOS POST-CARGA

        dbRef.on('child_changed', (snap) => {

            const idx = parseInt(snap.key, 10);

            if (isNaN(idx)) return;

            const row = snap.val();

            if (!row) return;



            windowIsApplyingRemote = true;

            sanitizeRowObject(row);

            if (!mainData[idx]) mainData[idx] = createEmptyRow();

            mainData[idx] = Object.assign({}, mainData[idx], row);



            if (!saveTimeouts[idx]) {

                patchRow(idx, row);

            }

            windowIsApplyingRemote = false;

            calculateAll();

        });



        dbRef.on('child_added', (snap) => {

            const idx = parseInt(snap.key, 10);

            if (isNaN(idx)) return;

            if (idx < MAIN_ROWS) return; 



            const row = snap.val();

            if (!row) return;

            

            if (idx >= MAIN_ROWS) {

                while (mainData.length <= idx) mainData.push(createEmptyRow());

                MAIN_ROWS = idx + 1;

                initTables();

            }



            windowIsApplyingRemote = true;

            sanitizeRowObject(row);

            mainData[idx] = Object.assign({}, mainData[idx], row);



            if (!saveTimeouts[idx]) {

                patchRow(idx, row);

            }

            windowIsApplyingRemote = false;

            calculateAll();

        });

    });

}









var saveTimeouts = {};





function askTeApunto(repName, callback) {

    if (!repName || repName.trim() === '') {

        if (callback) callback();

        return;

    }

    Swal.fire({

        title: '¿TE APUNTO?',

        text: '¿Deseas volver a anotarte en la lista?',

        icon: 'questáion',

        showCancelButton: true,

        confirmButtonText: 'Sí',

        cancelButtonText: 'No',

        background: '#0A0A0A',

        color: '#f8fafc',

        confirmButtonColor: '#10b981',

        cancelButtonColor: '#ef4444'

    }).then((res) => {

        if (res.isConfirmed) {

            let found = false;

            for (let i = 0; i < MAIN_ROWS; i++) {
                if (mainData[i].name === '' && !mainData[i].locked) {
                    mainData[i].name = repName;
                    trackEnteredBy(i, 'name'); // Ensure timestamp is generated
                    found = true;
                    saveRowToFirebase(i);
                    break;
                }
            }
            if (!found) {
                MAIN_ROWS++;
                let newRow = createEmptyRow();
                newRow.name = repName;
                mainData.push(newRow);
                trackEnteredBy(MAIN_ROWS - 1, 'name'); // Ensure timestamp is generated
                saveRowToFirebase(MAIN_ROWS - 1);
            }

            initTables();

        }

        if (callback) callback();

    });

}



function checkAutoLock(idx) {

    const row = mainData[idx];

    const isComplete = (row.name !== '' && row.rooms[0] !== '' && row.agency !== '' && row.ventas !== '');

    

    if (!isComplete) {

        row.autoLocked = false;

    } else if (!row.autoLocked && !row.locked) {

        row.autoLocked = true; // prevent infinite loop

        

        const finalizeAutoLock = () => {

            row.locked = true;

            

            // Regla para EXP. C y # habitación

            if (row.exp) {

                const hasSpecialRoom = row.rooms.some(r => {

                    if (r === null || r === undefined) return false;

                    const str = String(r).trim();

                    return str.startsWith('0') || str.length === 3;

                });

                if (hasSpecialRoom) {

                    alert('¡Atención! Has seleccionado EXP. C con un número de habitación especial.');

                }

            }

            

            // Regla para SALIDA DE MAÑANA

            if (row.agency === 'SALIDA DE MAÑANA') {

                let roomsAdded = 0;

                row.rooms.forEach(r => {

                    if (r && String(r).trim() !== '') {

                        let roomStr = String(r).trim().toUpperCase();

                        if (!reportsData.some(rep => rep && rep.room === roomStr && rep.reason === 'SALIDA DE MAÑANA')) {

                            reportsData.push({ room: roomStr, reason: 'SALIDA DE MAÑANA' });

                            roomsAdded++;

                        }

                    }

                });

                if (roomsAdded > 0) {

                    saveReportsToFirebase();

                    renderReports();

                    alert('Recuerda mandar aviso en grupo Whatsapp');

                }

            }

            

            // Actualizar la vista (DOM)

            const btnLock = document.querySelector(`.btn-lock[data-index="${idx}"]`);

            if (btnLock) {

                btnLock.textContent = row.editRequested ? '⏳' : '🔒';

                btnLock.title = row.editRequested ? 'Edición Solicitada' : 'Editar';

                const tr = btnLock.closest('tr');

                if (tr) {

                    tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {

                        el.disabled = true;

                        el.style.opacity = '0.8';

                    });

                }

            }

            saveRowToFirebase(idx);

        };



                if (!row.exp && row.agency !== 'SALTO') {

            Swal.fire({

                title: '¿FUE EXP. C.?',

                icon: 'questáion',

                showCancelButton: true,

                confirmButtonText: 'Sí',

                cancelButtonText: 'No',

                background: '#0A0A0A',

                color: '#f8fafc',

                confirmButtonColor: '#10b981',

                cancelButtonColor: '#ef4444'

            }).then((result) => {

                if (result.isConfirmed) {

                    row.exp = true;

                    const expCheckbox = document.querySelector(`.input-exp[data-index="${idx}"]`);

                    if (expCheckbox) expCheckbox.checked = true;

                }

                askTeApunto(row.name, finalizeAutoLock);

            });

        } else {

            askTeApunto(row.name, finalizeAutoLock);

        }

    }

}



// ── Visible save status indicator ────────────────────────────────────────────

let pendingWrites = 0;
let cloudStatusTimer = null;

function _showSaveStatus(msg, color) {
    const isStart = msg.toLowerCase().includes('guardando');
    if (isStart) pendingWrites++;
    else pendingWrites = Math.max(0, pendingWrites - 1);

    const syncStatus = document.getElementById('cloudSyncStatus');
    if (!syncStatus) return;

    if (pendingWrites > 0) {
        syncStatus.style.display = 'flex';
        syncStatus.innerHTML = '<svg width="14" height="14" style="margin-right:2px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg> <span class="sync-text">Guardando...</span>';
        syncStatus.style.color = '#eab308'; // yellow
        syncStatus.style.background = 'rgba(234, 179, 8, 0.1)';
        syncStatus.style.border = '1px solid rgba(234, 179, 8, 0.2)';
        if (cloudStatusTimer) clearTimeout(cloudStatusTimer);
    } else {
        syncStatus.innerHTML = '<svg width="14" height="14" style="margin-right:2px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> <span class="sync-text">Guardado</span>';
        syncStatus.style.color = '#10b981'; // green
        syncStatus.style.background = 'rgba(16, 185, 129, 0.1)';
        syncStatus.style.border = '1px solid rgba(16, 185, 129, 0.2)';
        
        if (cloudStatusTimer) clearTimeout(cloudStatusTimer);
        cloudStatusTimer = setTimeout(() => {
            if (pendingWrites === 0) syncStatus.style.display = 'none';
        }, 2000);
    }
}



function saveRowToFirebase(idx, immediate = false) {

    // NOTE: We do NOT bail on windowIsApplyingRemote here.

    // User edits must ALWAYS be saved to Firebase, even during sync.

    checkAutoLock(idx);

    

    if (db) {

        if (saveTimeouts[idx]) clearTimeout(saveTimeouts[idx]);

        

        const doSave = () => {

            const urlPath = isHistoricMode 

                ? 'historico/' + GLOBAL_LOBBY + '/' + historicDate + '/' + idx

                : 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/rows/' + idx;

                

            const rowRef = db.ref(urlPath);



            _showSaveStatus('💾 Guardando…', '#3b82f6');

            

            // Promise race or dual-save to ensure it reaches Firebase despite iOS WebSocket freeze

            let isSaved = false;

            

            // 1. Standard WebSocket Save

            rowRef.update(mainData[idx]).then(() => {

                if (!isSaved) {

                    isSaved = true;

                    _showSaveStatus('✅ Guardado en Firebase', '#10b981');

                }

            }).catch(err => {

                if (!isSaved) {

                    _showSaveStatus('❌ Error al guardar: ' + err.code, '#ef4444');

                    console.error("Firebase save error:", err);

                }

            });



            // 2. REST API Fallback (Guaranteed HTTP Requestá for iOS)

            const restáUrl = 'https://powerline-mvg-default-rtdb.firebaseio.com/' + urlPath + '.json';

            fetch(restáUrl, {

                method: 'PATCH',

                body: JSON.stringify(mainData[idx]),

                headers: { 'Content-Type': 'application/json' }

            }).then(res => {

                if (res.ok && !isSaved) {

                    isSaved = true;

                    _showSaveStatus('✅ Guardado (REST)', '#10b981');

                }

            }).catch(e => console.error("REST Fallback error:", e));

            

            delete saveTimeouts[idx];

        };



        if (immediate) {

            doSave();

        } else {

            saveTimeouts[idx] = setTimeout(doSave, 300);

        }

    } else {

        _showSaveStatus('⚠️ Sin conexión a Firebase', '#f59e0b');

    }

}



var noContables = 0;

var parejasAfectasManual = 0;

var linksData = [];

var reportsData = [];

var diamantesData = [];



function saveBottomStatsToFirebase() {

    if (windowIsApplyingRemote) return;

    if (db) {

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/bottomStats').set({

            noContables: noContables,

            parejasAfectasManual: parejasAfectasManual

        }).catch(err => {

            console.error("Firebase Sync Error on bottomStats", err);

        });

    }

}



// noContables is AUTO-CALCULATED from reportsData (see calculateAll)



if (typeof inputAfectas !== 'undefined' && inputAfectas) {

    inputAfectas.addEventListener('input', (e) => {

        parejasAfectasManual = parseInt(e.target.value) || 0;

        saveBottomStatsToFirebase();

        calculateAll();

    });

}



if (typeof inputQuote !== 'undefined' && inputQuote) {

    inputQuote.addEventListener('change', (e) => {

        if (db) {

            let authorName = 'Administrador';

            if (typeof window.currentUser !== 'undefined' && window.currentUser) {

                authorName = window.currentUser;

            } else if (typeof currentUserData !== 'undefined' && currentUserData && currentUserData.firstName) {

                authorName = currentUserData.firstName;

            }

            db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/quote').set({
                text: e.target.value,
                author: authorName
            }).catch(err => console.error('[Firebase] Error saving quote:', err));

        }

    });

}



function saveLinksToFirebase() {

    if (db && !windowIsApplyingRemote) {

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/links').set(linksData)

            .catch(err => console.error('[Firebase] Error saving links:', err));

    }

}



function saveReportsToFirebase() {

    if (db && !windowIsApplyingRemote) {

        window._savingReports = true;

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/reports').set(reportsData)
            .then(() => { window._savingReports = false; })
            .catch(err => { window._savingReports = false; console.error('[Firebase] Error saving reports:', err); });

    }

}



window.deleteDiamante = function(index) {

    Swal.fire({

        title: 'AEliminar este diamante?',

        icon: 'warning',

        showCancelButton: true,

        confirmButtonText: 'Sí',

        cancelButtonText: 'No',

        background: 'var(--modal-bg)',

        color: 'var(--text-main)',

        confirmButtonColor: '#ef4444',

        cancelButtonColor: '#6B7280'

    }).then((result) => {

        if (result.isConfirmed) {

            diamantesData.splice(index, 1);

            renderDiamantes(); // Immediate local update

            saveDiamantesToFirebase(); // Sync to Firebase

        }

    });

};



function saveDiamantesToFirebase() {

    if (db && !windowIsApplyingRemote) {

        window._savingDiamantes = true;

        db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/diamantes').set(diamantesData)

            .then(() => { window._savingDiamantes = false; })

            .catch(err => { window._savingDiamantes = false; console.error('[Firebase] Error saving diamantes:', err); });

    }

}



function renderDiamantes() {

    const tbody = document.getElementById('diamantesTable');

    const exportTbody = document.getElementById('export-diamantes');



    if (!tbody) return;



    tbody.innerHTML = '';



    // Sort by departure time (HH:MM) chronologically

    const sorted = [...diamantesData].sort((a, b) => {

        const toMins = t => { const p = (t||'').split(':'); return parseInt(p[0]||0)*60+parseInt(p[1]||0); };

        return toMins(a.time) - toMins(b.time);

    });



    let exportHTML = `<table style="width:100%;border-collapse:collapse;color: var(--text-main);font-size:0.85rem;">

        <thead>

            <tr>

                <th style="color: var(--text-muted);text-align:left;padding:0.3rem 0.5rem;border-bottom:1px solid #2D2D2D;">#</th>

                <th style="color: var(--text-muted);text-align:left;padding:0.3rem 0.5rem;border-bottom:1px solid #2D2D2D;">ROOM</th>

                <th style="color: var(--text-muted);text-align:left;padding:0.3rem 0.5rem;border-bottom:1px solid #2D2D2D;">SALIDA</th>

            </tr>

        </thead><tbody>`;



    if (diamantesData.length === 0) {

        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color: var(--text-muted);padding:1rem;">Sin diamantes registrados</td></tr>';

        exportHTML += `<tr><td colspan="3" style="text-align:center;color: var(--text-muted);padding:0.5rem;">-</td></tr>`;

    } else {

        sorted.forEach((d, displayIndex) => {

            const originalIndex = diamantesData.indexOf(d);

            const tr = document.createElement('tr');

            tr.innerHTML = `

                <td>${displayIndex + 1}</td>

                <td style="font-weight:bold;color:#a855f7;">${d.room}</td>

                <td style="color:#e5e7eb;">${d.time}</td>

                <td>

                ${d.addedBy ? `<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">${d.addedBy}</span>` : ''}

                <button class="btn-delete" onclick="deleteDiamante(${originalIndex})" style="background:transparent;border:none;cursor:pointer;font-size:0.85rem;padding:0.2rem 0.4rem;color:#fb7185;">&#x2715;</button></td>

            `;

            tbody.appendChild(tr);



            exportHTML += `<tr style="border-top:1px solid #2D2D2D;">

                <td style="padding:0.4rem 0.5rem;">${displayIndex + 1}</td>

                <td style="font-weight:bold;color:#a855f7;padding:0.4rem 0.5rem;">${d.room}</td>

                <td style="color:#e5e7eb;padding:0.4rem 0.5rem;">${d.time}</td>

            </tr>`;

        });

    }



    exportHTML += `</tbody></table>`;

    if (exportTbody) exportTbody.innerHTML = exportHTML;

}



// ── 15-minute departure reminder (checks every 60 seconds) ───────────────────

setInterval(() => {

    if (!diamantesData || diamantesData.length === 0) return;

    const now = new Date();

    const currentMins = now.getHours() * 60 + now.getMinutes();

    let updated = false;

    diamantesData.forEach((d) => {

        if (!d.time || d.reminded) return;

        const parts = d.time.split(':');

        if (parts.length !== 2) return;

        const diamMins = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);

        const diff = diamMins - currentMins;

        if (diff <= 15 && diff > 0) {

            alert(`¡Recordatorio! 💎 El diamante de la habitación ${d.room} sale a las ${d.time}.`);

            d.reminded = true;

            updated = true;

        }

    });

    if (updated) saveDiamantesToFirebase();

}, 60000);



// Inicialización de la Tabla Izquierda

function updateRoomData(idx, container) {
    const inputs = container.querySelectorAll('.input-room');
    let rawRooms = Array.from(inputs).map(inp => inp.value.trim());
    let expandedRooms = [];
    
    // Auto-separate logic (Modo Magico)
    rawRooms.forEach(val => {
        if (!val) return;
        const parts = val.split(/[\s,-]+/);
        parts.forEach(p => {
            if (p.trim()) expandedRooms.push(p.trim());
        });
    });
    
    mainData[idx].rooms = expandedRooms.length > 0 ? expandedRooms : [''];

    const removeBtn = container.closest('.room-cell').querySelector('.btn-remove-room');
    if (removeBtn) {
        removeBtn.style.display = mainData[idx].rooms.length > 1 ? 'inline-block' : 'none';
    }
}

// Global blur listener to instantly separate inputs on screen when user finishes typing
document.addEventListener('blur', function(e) {
    if (e.target && e.target.classList && e.target.classList.contains('input-room')) {
        const idx = e.target.getAttribute('data-index');
        const container = e.target.closest('.room-inputs-container');
        if (!container || !mainData[idx]) return;
        
        const currentInputs = container.querySelectorAll('.input-room');
        if (mainData[idx].rooms.length > currentInputs.length) {
            container.innerHTML = mainData[idx].rooms.map(r => 
                `<input type="text" inputmode="numeric" pattern="[0-9]*" class="input-room" data-index="${idx}" value="${r}">`
            ).join('');
            
            const removeBtn = container.closest('.room-cell').querySelector('.btn-remove-room');
            if (removeBtn) removeBtn.style.display = mainData[idx].rooms.length > 1 ? 'inline-block' : 'none';

            container.querySelectorAll('.input-room').forEach(inp => {
                const updateRoom = () => {
                    updateRoomData(idx, container);
                    saveRowToFirebase(idx);
                    calculateAll();
                };
                inp.addEventListener('input', updateRoom);
                inp.addEventListener('change', updateRoom);
                inp.addEventListener('blur', updateRoom);
            });
        }
    }
}, true);

// ==========================================
// ROLES DEL DIA (SYNC)
// ==========================================
let rolesRef = null;
let isUpdatingRolesFromRemote = false;

function populateRolesDropdowns() {
    if (typeof buildNameOptions !== 'function') return;
    const selects = ['role-encargado', 'role-earlies', 'role-cierre1', 'role-cierre2'];
    selects.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const currentVal = el.value;
            el.innerHTML = buildNameOptions(currentVal);
            el.value = currentVal;
        }
    });
}

function initRolesSync() {
    if (!db || typeof GLOBAL_LOBBY === 'undefined') return;
    
    // Solo inicializar una vez
    if (window._rolesSyncInitialized) return;
    window._rolesSyncInitialized = true;

    populateRolesDropdowns();

    const path = 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/roles';
    rolesRef = db.ref(path);
    
    // Escuchar cambios de Firebase
    rolesRef.on('value', snap => {
        const data = snap.val() || {};
        isUpdatingRolesFromRemote = true;
        
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el && el.value !== val) {
                if (typeof buildNameOptions === 'function') el.innerHTML = buildNameOptions(val);
                el.value = val || '';
            }
        };

        setVal('role-encargado', data.encargado);
        setVal('role-earlies', data.earlies);
        setVal('role-cierre1', data.cierre1);
        setVal('role-cierre2', data.cierre2);
        
        isUpdatingRolesFromRemote = false;
    });

    // Enviar cambios a Firebase
    const selects = ['role-encargado', 'role-earlies', 'role-cierre1', 'role-cierre2'];
    selects.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('change', (e) => {
                if (isUpdatingRolesFromRemote || !rolesRef) return;
                const val = e.target.value;
                if (val === '__OTHER__') {
                    // Si eligen "Otro...", abrimos el modal pasándole el ID del rol
                    e.target.value = ''; // Revert to empty temporarily
                    if (typeof openUserPickerModal === 'function') {
                        openUserPickerModal(id, 'name');
                    }
                    return;
                }
                const field = id.replace('role-', '');
                rolesRef.child(field).set(val).catch(err => console.error("Error saving role:", err));
                window.logAuditAction('ROLE_CHANGED', { field: field, value: val });
            });
        }
    });
}



function buildAgencyOptions(selectedValue) {

    const groups = {

        'AGENCIAS': [

            'AGODA', 'AIR TRANSAT', 'BODA', 'BOOKING', 'CLASSIC VACATION', 'COSTCO', 

            'DELTA', 'DESPEGAR', 'EXPEDIA', 'GRUPO', 'HOTELBEDS', 'INTERVAL', 'MICE', 'PRICE TRAVEL', 

            'SALIDA DE MAÑANA', 'SUNWING', 'VACATION EXPRESS', 'WESJET'

        ],

        'CERTS': ['MVG SALA'],

        'HOTEL': ['CALLCENTER', 'RESERVHOTEL', 'WEB', 'WEB EUROPE'],

        'INVITADOS': ['GODM', 'GOM', 'GORM', 'GOVM', 'PALACE PREMIER'],

        'OPERADORAS': ['AZABACHE', 'CORONADO'],

        'NO CONTABLES': ['USO CASA', 'SDM (PITCHADA)', 'EARLYS', 'FREE SHOT', 'TO EU', 'SALTO', 'BENEFICIARIO']

    };



    // Collect all standard agencies to check for custom ones

    let allStandard = [];

    Object.values(groups).forEach(g => allStandard.push(...g));



    let html = `<option value="" ${selectedValue === '' ? 'selected' : ''}>-</option>`;

    

    // Sort and build each group

    for (const [groupName, agencies] of Object.entries(groups)) {

        html += `<optgroup label="${groupName}">`;

        // Sort alphabetically within the group

        agencies.sort((a, b) => a.localeCompare(b)).forEach(ag => {

            html += `<option value="${ag}" ${selectedValue === ag ? 'selected' : ''}>${ag}</option>`;

        });

        html += `</optgroup>`;

    }





    // Custom agency injected if not in defaults

    if (selectedValue && selectedValue !== 'OTHER' && !allStandard.includes(selectedValue)) {

        html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;

    }



    html += `<option value="OTHER" ${selectedValue === 'OTHER' ? 'selected' : ''}>OTHER ...</option>`;



    return html;

}



// Helper para registrar quién ingresó un nombre (si es diferente al usuario actual)

function trackEnteredBy(idx, field) {
    const val = mainData[idx][field];
    const myName = (typeof currentUserData !== 'undefined' && currentUserData && currentUserData.firstName) ? currentUserData.firstName.toUpperCase() : '';
    
    if (val && val !== '') {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'pm' : 'am';
        hours = hours % 12 || 12;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        mainData[idx][field + 'EnteredAt'] = hours + ':' + minutes + ampm;

        if (val !== myName) {
            mainData[idx][field + 'EnteredBy'] = myName;
        } else {
            mainData[idx][field + 'EnteredBy'] = '';
        }
    } else {
        mainData[idx][field + 'EnteredBy'] = '';
        mainData[idx][field + 'EnteredAt'] = '';
    }
}



// ── User picker modal — opens when rep selects "Otro..." ──────────────────────

function openUserPickerModal(rowIdx, field = 'name') {

    const modal   = document.getElementById('userPickerModal');

    const list    = document.getElementById('userPickerList');

    const loading = document.getElementById('userPickerLoading');



    if (!modal) return;

    list.innerHTML = '';

    loading.style.display = 'block';

    modal.classList.remove('hidden');



    firebase.database().ref('users').once('value').then(snap => {

        loading.style.display = 'none';

        const users = snap.val();

        if (!users) {

            list.innerHTML = '<p style="color: var(--text-muted);text-align:center;">No hay usuarios registrados aún.</p>';

            return;

        }



        Object.values(users)

            .sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''))

.forEach(u => {

					if (u.isActive === false || u.active === false || String(u.active).toLowerCase() === 'false' || String(u.active).toLowerCase() === 'inactivo' || String(u.isActive).toLowerCase() === 'false' || String(u.status).toLowerCase() === 'inactivo') return;

                const name = (u.firstName || '').toUpperCase();

					if (!name) return;

					const btn = document.createElement('button');

                btn.className = 'user-picker-btn';

                btn.textContent = name;

                btn.addEventListener('click', () => {
                    // CERRAR EL MODAL INMEDIATAMENTE
                    modal.classList.add('hidden');

                    if (typeof rowIdx === 'string' && rowIdx.startsWith('role-')) {
                        const fieldName = rowIdx.replace('role-', '');
                        if (typeof rolesRef !== 'undefined' && rolesRef) {
                            rolesRef.child(fieldName).set(name).catch(err => console.error("Error saving role:", err));
                            window.logAuditAction('ROLE_CHANGED', { field: fieldName, value: name });
                        }
                        return;
                    }

                    mainData[rowIdx][field] = name;
                    trackEnteredBy(rowIdx, field);

                    

                    // Manually update the DOM to reflect the new selection immediately

                    const tbody = document.getElementById('mainTableBody');

                    if (tbody && tbody.children[rowIdx]) {

                        const tr = tbody.children[rowIdx];

                        const sel = tr.querySelector(field === 'name' ? '.input-name' : '.input-arpon');

                        if (sel && typeof buildNameOptions === 'function') {

                            window._isProgrammaticNameUpdate = true;

                            if (window._nameUpdateTimeout) clearTimeout(window._nameUpdateTimeout);

                            sel.innerHTML = buildNameOptions(name);

                            sel.value = name;

                            window._nameUpdateTimeout = setTimeout(() => { sel.blur(); window._isProgrammaticNameUpdate = false; }, 200);

                            

                            const lblClass = field === 'name' ? '.entered-by-label-name' : '.entered-by-label-arpon';

                            const lbl = tr.querySelector(lblClass);

                            if (lbl) {

                                lbl.textContent = mainData[rowIdx][field + 'EnteredBy'] ? `(por ${mainData[rowIdx][field + 'EnteredBy']})` : '';

                            }

                        }

                    }



                    try {

                        saveRowToFirebase(rowIdx);

                        calculateAll();

                    } catch (err) {

                        console.error('Error actualizando variables tras seleccionar usuario:', err);

                    }

                });

                list.appendChild(btn);

            });

    }).catch(() => {

        loading.style.display = 'none';

        list.innerHTML = '<p style="color:#ef4444;text-align:center;">Error cargando usuarios.</p>';

    });



    // Close on backdrop click (assign via onclick to avoid duplicates)

    modal.onclick = (e) => {

        if (e.target === modal) modal.classList.add('hidden');

    };

}

// Global helper to visually lock/unlock a row

function applyLockVisuals(tr, locked, editRequested) {

    if (!tr) return;

    const rowInputs = tr.querySelectorAll('input, select, button:not(.btn-lock)');

    rowInputs.forEach(input => {

        input.disabled = locked;

        if (input.tagName === 'INPUT' || input.tagName === 'SELECT') {

            input.style.background = locked ? 'var(--bg-elevated)' : '';

            input.style.border     = locked ? '1px solid transparent' : '';

            input.style.color      = locked ? '#9ca3af' : '';

        }

        input.style.opacity = locked ? '0.8' : '1';

    });

    tr.style.opacity = locked ? '0.8' : '1';

    const lockBtn = tr.querySelector('.btn-lock');

    if (lockBtn) {

        lockBtn.textContent = locked ? (editRequested ? '⏳' : '🔒') : '💾';

        lockBtn.title = locked ? (editRequested ? 'Edición Solicitada' : 'Editar') : 'Guardar';

    }

}



function initTables() {
    if (typeof populateRolesDropdowns === 'function') populateRolesDropdowns();

    if (!mainTbody) return; // Prevent crash on pages without main table (e.g., vendedores.html)

    mainTbody.innerHTML = ''; // Limpiar la tabla antes de renderizar para evitar duplicados

    // Main Table

    for(let i = 0; i < MAIN_ROWS; i++) {

        const rowName = (mainData[i].name || '').toUpperCase();

        const _cRole = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.role || '').toLowerCase() : '';

        const _cName = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.firstName || '').toUpperCase() : '';

        const isPrivileged = (_cRole === 'admin' || _cRole === 'gerente' || _cRole === 'supervisor' || _cRole === 'mod');

        const isNameLocked = (!isPrivileged && rowName !== '' && rowName !== _cName);

        const disabledNameAttr = isNameLocked ? `disabled title="Solo ${rowName} o un moderador puede modificar este campo" style="opacity:0.8; cursor:not-allowed;"` : '';



        const tr = document.createElement('tr');

        tr.innerHTML = `

            <td>

                <input type="checkbox" class="input-exp" data-index="${i}" ${mainData[i].exp ? 'checked' : ''}>

            </td>

            <td><input type="checkbox" class="input-bb" data-index="${i}" ${mainData[i].bb ? 'checked' : ''}></td>

            <td class="row-index">${i + 1}</td>

            <td>
                <div style="position:relative;">
                    <span class="name-time-badge" style="position:absolute; bottom:-11px; left:0px; font-size:8px; color:var(--text-muted); font-weight:bold; pointer-events:none; z-index:10; opacity:0.7;">${mainData[i].nameEnteredAt || ''}</span>
                    <select class="input-name" data-index="${i}" style="text-align: center; padding-left: 10px;" ${disabledNameAttr}>${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].name) : '<option value="">-</option>'}</select>
                </div>
                <div class="entered-by-label-name" style="font-size:0.6rem; color: var(--text-muted); text-align:center; height:10px; margin-top:2px;">
                    ${mainData[i].nameEnteredBy ? `(por ${mainData[i].nameEnteredBy})` : ''}
                </div>
            </td>

            <td>

                <div class="room-cell">

                    <div class="room-inputs-container">

                        ${mainData[i].rooms.length > 0 ? mainData[i].rooms.map(r => `<input type="text" inputmode="numeric" pattern="[0-9]*" class="input-room" data-index="${i}" value="${r}">`).join('') : `<input type="text" inputmode="numeric" pattern="[0-9]*" class="input-room" data-index="${i}" value="">`}

                    </div>

                    <div class="room-actions">

                        <button class="btn-add-room" data-index="${i}" title="Añadir cuarto">+</button>

                        <button class="btn-remove-room" data-index="${i}" title="Quitar cuarto" style="display: ${mainData[i].rooms.length > 1 ? 'inline-block' : 'none'};">-</button>

                    </div>

                </div>

            </td>

            <td>

                <select class="input-agency" data-index="${i}">

                    ${buildAgencyOptions(mainData[i].agency)}

                </select>

            </td>

            <td>

                <select class="input-ventas" data-index="${i}">

                    <option value="" ${mainData[i].ventas === "" ? 'selected' : ''}>-</option>

                    <option value="0" ${mainData[i].ventas == 0 && mainData[i].ventas !== "" ? 'selected' : ''}>0</option>

                    ${Array.from({length: 30}, (_, k) => `<option value="${k+1}" ${mainData[i].ventas == (k+1) ? 'selected' : ''}>${k+1}</option>`).join('')}

                </select>

            </td>

            <td>

                <div class="arpon-cell">

                    <button class="btn-arpon" data-index="${i}" title="Arponear Mesa">⚓</button>

                    <div class="arpon-inputs hidden" data-index="${i}">

                        <select class="input-arpon" data-index="${i}" style="margin-bottom:2px;">

                            ${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].arpon) : '<option value="">-</option>'}

                        </select>

                        <select class="select-arpon-ventas" data-index="${i}" title="Ventas del Arponero" ${mainData[i].locked ? 'disabled' : ''}>

                            <option value="">-</option>

                            ${Array.from({length: 19}, (_, k) => `<option value="${k}" ${mainData[i].arponVentas === k ? 'selected' : ''}>${k}</option>`).join('')}

                        </select>

                        

                        <div class="entered-by-label-arpon" style="font-size:0.6rem; color: var(--text-muted); text-align:center; height:10px; width:100%;">

                            ${mainData[i].arponEnteredBy ? `(por ${mainData[i].arponEnteredBy})` : ''}

                        </div>

                    </div>

                </div>

            </td>

            <td>

                <button class="btn-lock" data-index="${i}">${mainData[i].locked ? '🔒' : '💾'}</button>

            </td>

        `;

        mainTbody.appendChild(tr);

        

        // Ensure previously locked rows remain visually locked after redraw

        if (mainData[i].locked) {

            applyLockVisuals(tr, true, mainData[i].editRequested);

        }

    }



    // Event Listeners

    document.querySelectorAll('.input-name').forEach(select => {

        let previousValue = select.value;

        select.addEventListener('change', (e) => {

            if (window._isProgrammaticNameUpdate) return;
            const idx = e.target.getAttribute('data-index');
            if (idx === null) return;

            const val = e.target.value;

            

            if (val === '__OTHER__') {

                // Open Firebase user picker — revert the select immediately

                e.target.value = previousValue;

                openUserPickerModal(idx, 'name');

                return;

            } else {

                mainData[idx].name = val;

                trackEnteredBy(idx, 'name');

            }

            

            const cell = e.target.closest('td');
            if (cell) {
                const lbl = cell.querySelector('.entered-by-label-name');
                if (lbl) {
                    lbl.textContent = mainData[idx].nameEnteredBy ? `(por ${mainData[idx].nameEnteredBy})` : '';
                }
                const timeBadge = cell.querySelector('.name-time-badge');
                if (timeBadge) {
                    timeBadge.innerHTML = mainData[idx].nameEnteredAt || '';
                }
                
                // Force reflow for iOS Safari repaint bug
                cell.style.display = 'none';
                cell.offsetHeight; 
                cell.style.display = '';
            }

            

            previousValue = mainData[idx].name;

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    document.querySelectorAll('.input-room').forEach(input => {

        const updateRoom = (e) => {

            const idx = e.target.getAttribute('data-index');

            const container = e.target.closest('.room-inputs-container');

            updateRoomData(idx, container);

            saveRowToFirebase(idx);

            calculateAll();

        };

        input.addEventListener('input', updateRoom);

        input.addEventListener('change', updateRoom);

        input.addEventListener('blur', updateRoom);

    });



    document.querySelectorAll('.btn-add-room').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const cell = e.target.closest('.room-cell');

            const container = cell.querySelector('.room-inputs-container');

            

            const input = document.createElement('input');

            input.type = 'text';

            input.inputMode = 'numeric';

            input.pattern = '[0-9]*';

            input.className = 'input-room';

            input.setAttribute('data-index', idx);

            

            const updateRoom = () => {

                updateRoomData(idx, container);

                saveRowToFirebase(idx, true);

                calculateAll();

            };

            input.addEventListener('input', updateRoom);

            input.addEventListener('change', updateRoom);

            input.addEventListener('blur', updateRoom);

            

            container.appendChild(input);

            updateRoomData(idx, container);

            saveRowToFirebase(idx);

            input.focus();

        });

    });



    document.querySelectorAll('.btn-remove-room').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const cell = e.target.closest('.room-cell');

            const container = cell.querySelector('.room-inputs-container');

            const inputs = container.querySelectorAll('.input-room');

            

            if (inputs.length > 1) {

                container.removeChild(inputs[inputs.length - 1]);

                updateRoomData(idx, container);

            saveRowToFirebase(idx);

            calculateAll();

            }

        });

    });



    if (typeof jQuery !== 'undefined') {

        jQuery('.input-agency').on('select2:select', function(e) {

            const select = this;

            const idx = select.getAttribute('data-index');

            const val = select.value;

            let previousAgencyValue = mainData[idx].agency || '';

            

            if (val === 'OTHER') {

                const customAgency = prompt('Escribe el nombre de la agencia:');

                if (customAgency && customAgency.trim() !== '') {

                    mainData[idx].agency = customAgency.trim().toUpperCase();

                    if (!jQuery(select).find("option[value='" + mainData[idx].agency + "']").length) {

                        var newOption = new Option(mainData[idx].agency, mainData[idx].agency, true, true);

                        jQuery(select).append(newOption);

                    }

                    jQuery(select).val(mainData[idx].agency).trigger('change.select2');

                } else {

                    mainData[idx].agency = previousAgencyValue;

                    jQuery(select).val(previousAgencyValue).trigger('change.select2');

                    return;

                }

            } else {

                mainData[idx].agency = val;

            }

            

            saveRowToFirebase(idx);

            calculateAll();

        });

        

        jQuery('.input-agency').select2({

            width: '100%',

            dropdownAutoWidth: true,

            minimumResultsForSearch: 0

        });

    }



    document.querySelectorAll('.select-arpon-ventas').forEach(select => {

        select.addEventListener('change', (e) => {

            if (window._isProgrammaticNameUpdate) return;

            const idx = e.target.getAttribute('data-index');

            const val = e.target.value;

            

            if (val === "") {

                const cell = e.target.closest('.arpon-cell');

                const inputsContainer = cell.querySelector('.arpon-inputs');

                const arponBtn = cell.querySelector('.btn-arpon');

                const nameInput = inputsContainer.querySelector('.input-arpon');

                

                inputsContainer.classList.add('hidden');

                arponBtn.classList.remove('hidden');

                

                nameInput.value = '';

                e.target.value = '';

                

                mainData[idx].arpon = '';

                mainData[idx].arponVentas = 0;

            } else {

                let parsedVal = parseInt(val) || 0;

                mainData[idx].arponVentas = parsedVal;

            }

            if (mainData[idx].ventas > 0 || mainData[idx].arponVentas > 0) {

                if (!mainData[idx].timestamp) mainData[idx].timestamp = Date.now();

            } else {

                mainData[idx].timestamp = null;

            }

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    document.querySelectorAll('.input-ventas').forEach(select => {

        select.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].ventas = e.target.value === "" ? "" : parseInt(e.target.value);

            if (mainData[idx].ventas > 0 && !mainData[idx].timestamp) {

                mainData[idx].timestamp = Date.now();

            } else if (!mainData[idx].ventas && !mainData[idx].arponVentas) {

                mainData[idx].timestamp = null;

            }

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    document.querySelectorAll('.input-exp-radio').forEach(radio => {

        radio.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].exp = (e.target.value === 'yes');

            const td = e.target.closest('td');

            if (td) { td.style.border = '1px solid #252525'; td.style.animation = 'none'; }

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    document.querySelectorAll('.input-exp').forEach(chk => {

        chk.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].exp = e.target.checked ? true : false;

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    document.querySelectorAll('.input-bb').forEach(chk => {

        chk.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].bb = e.target.checked;

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    document.querySelectorAll('.btn-arpon').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const cell = e.target.closest('.arpon-cell');

            const inputsContainer = cell.querySelector('.arpon-inputs');

            

            e.target.classList.add('hidden');

            inputsContainer.classList.remove('hidden');

            

            inputsContainer.querySelector('.input-arpon').focus();

            

            mainData[idx].arponVentas = 1;

            if (!mainData[idx].timestamp) mainData[idx].timestamp = Date.now();

            inputsContainer.querySelector('.select-arpon-ventas').value = "1";

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



        document.querySelectorAll('.input-arpon').forEach(select => {

        let previousValue = select.value;

        select.addEventListener('change', (e) => {

            const idx = e.target.closest('.arpon-inputs').getAttribute('data-index');

            const val = e.target.value;

            

            if (val === '__OTHER__') {

                e.target.value = previousValue;

                openUserPickerModal(idx, 'arpon');

                return;

            } else if (val === "") {

                const cell = e.target.closest('.arpon-cell');

                const inputsContainer = cell.querySelector('.arpon-inputs');

                const arponBtn = cell.querySelector('.btn-arpon');

                const selectVentas = inputsContainer.querySelector('.select-arpon-ventas');

                

                inputsContainer.classList.add('hidden');

                arponBtn.classList.remove('hidden');

                

                e.target.value = '';

                if (selectVentas) selectVentas.value = '';

                

                mainData[idx].arpon = '';

                mainData[idx].arponVentas = 0;

            } else {

                mainData[idx].arpon = val;

                trackEnteredBy(idx, 'arpon');

            }

            

            const inputsContainer = e.target.closest('.arpon-inputs');

            if (inputsContainer) {

                const lbl = inputsContainer.querySelector('.entered-by-label-arpon');

                if (lbl) {

                    lbl.textContent = mainData[idx].arponEnteredBy ? `(por ${mainData[idx].arponEnteredBy})` : '';

                }

            }

            

            saveRowToFirebase(idx);

            calculateAll();

        });

    });



    



        // Update arpon select colors

        document.querySelectorAll('.input-arpon').forEach(select => {

            select.addEventListener('change', (e) => {

                const idx = e.target.getAttribute('data-index');

                const val = e.target.value;

                mainData[idx].arpon = val;

                

                let enteredBy = '';

                if (typeof currentUserData !== 'undefined' && currentUserData) {

                    enteredBy = currentUserData.firstName || '';

                }

                mainData[idx].arponEnteredBy = enteredBy;

                

                const tr = e.target.closest('tr');

                const lbl = tr.querySelector('.entered-by-label-arpon');

                if (lbl) {

                    lbl.textContent = enteredBy ? `(por ${enteredBy})` : '';

                }

                

                e.target.style.color = (val !== '') ? '#10b981' : '';

                saveRowToFirebase(idx);

                calculateAll();

            });

            // Init color

            if (select.value !== '') {

                select.style.color = '#10b981';

            }

        });

        

    document.querySelectorAll('.btn-lock').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const wasLocked = mainData[idx].locked;

            

            if (!wasLocked) {

                const row = mainData[idx];

                // Sync checkbox state to mainData in case it wasn't captured

                const expCheckbox = document.querySelector('.input-exp[data-index="' + idx + '"]');

                if (expCheckbox) mainData[idx].exp = expCheckbox.checked ? true : false;

            }

            

            if (wasLocked) {

                let autoApprove = false;

                if (typeof currentUserData !== 'undefined' && currentUserData) {

                    let role = (currentUserData.role || '').toLowerCase();

                    if (role === 'supervisor' || role === 'gerente') {

                        autoApprove = true;

                    }

                }



                if (autoApprove) {

                    // Unlock immediately without requestá

                    mainData[idx].locked = false;

                    mainData[idx].autoLocked = true; // MUST BE TRUE to prevent immediate re-lock

                    mainData[idx].editRequested = false;

                    mainData[idx].editRequestedBy = '';

                    mainData[idx].editRequestedLobby = '';

                    

                    e.target.textContent = '\uD83D\uDCBE';

                    e.target.title = 'Guardar';

                    const tr = e.target.closest('tr');

                    if (tr) tr.style.backgroundColor = '';

                    const td = e.target.closest('td');

                    if (td) {

                        const badge = td.querySelector('.edit-requested-badge');

                        if (badge) badge.remove();

                    }

                    

                    if (tr) applyLockVisuals(tr, false, false);

                    

                    saveRowToFirebase(idx);

                    return;

                }



                // Soft Lock Mod: requestá edit instead of unlocking

                if (!mainData[idx].editRequested) {

                    // Save who requested the edit and from which lobby

                    const _reqName = (typeof currentUserData !== 'undefined' && currentUserData && currentUserData.firstName)

                        ? currentUserData.firstName.toUpperCase() : 'UNKNOWN';

                    mainData[idx].editRequested = true;

                    mainData[idx].editRequestedBy = _reqName;

                    mainData[idx].editRequestedLobby = GLOBAL_LOBBY;

                    saveRowToFirebase(idx);

                    

                    e.target.textContent = '⏳';

                    e.target.title = 'Edición Solicitada (clic para cancelar)';

                    const tr = e.target.closest('tr');

                    tr.style.backgroundColor = 'rgba(245, 158, 11, 0.15)';

                    const td = e.target.closest('td');

                    if (!td.querySelector('.edit-requested-badge')) {

                        td.insertAdjacentHTML('beforeend', '<div class="edit-requested-badge" style="color:#ef4444; font-size:0.6rem; font-weight:bold; margin-top:2px;">Edición Solicitada</div>');

                    }

                } else {

                    // Cancel the edit requestá

                    mainData[idx].editRequested = false;

                    mainData[idx].editRequestedBy = '';

                    mainData[idx].editRequestedLobby = '';

                    saveRowToFirebase(idx);



                    e.target.textContent = '🔒';

                    e.target.title = 'Editar';

                    const tr = e.target.closest('tr');

                    tr.style.backgroundColor = '';

                    const td = e.target.closest('td');

                    const badge = td.querySelector('.edit-requested-badge');

                    if (badge) badge.remove();

                }

                return;

            }

            

            const finalizeLock = () => {

                mainData[idx].locked = true;

                

                // Si lo bloquean, revisar la regla de EXP. C y # de habitación

                if (mainData[idx].locked) {

                    if (mainData[idx].exp) {

                        const hasSpecialRoom = mainData[idx].rooms.some(r => {

                            if (r === null || r === undefined) return false;

                            const str = String(r).trim();

                            return str.startsWith('0') || str.length === 3;

                        });

                        if (hasSpecialRoom) {

                            alert('Atención! Has seleccionado EXP. C con un número de habitación que comienza con 0 o tiene 3 dígitos.\n\nPor favor, asegúrate de colocar esta venta en la Hoja Diaria Manual ya que es un "TO" con habitación virtual o del Palace.');

                        }

                    }



                    // Regla para SALIDA DE MAÑANA

                    if (mainData[idx].agency === 'SALIDA DE MAÑANA') {

                        let roomsAdded = 0;

                        mainData[idx].rooms.forEach(r => {

                            if (r && String(r).trim() !== '') {

                                let roomStr = String(r).trim().toUpperCase();

                                if (!reportsData.some(rep => rep && rep.room === roomStr && rep.reason === 'SALIDA DE MAÑANA')) {

                                    reportsData.push({ room: roomStr, reason: 'SALIDA DE MAÑANA' });

                                    roomsAdded++;

                                }

                            }

                        });

                        if (roomsAdded > 0) {

                            saveReportsToFirebase();

                            renderReports();

                            alert('Recuerda mandar aviso en grupo Whatsapp');

                        }

                    }

                }



                const tr = document.querySelector('#mainTableBody tr:nth-child(' + (parseInt(idx) + 1) + ')') || e.target.closest('tr');

                applyLockVisuals(tr, true, mainData[idx].editRequested);



                saveRowToFirebase(idx, true);

            };



            if (!mainData[idx].exp && mainData[idx].agency !== 'SALTO') {

                // Snap visuals immediately — don't wait for dialogs

                applyLockVisuals(e.target.closest('tr'), true, mainData[idx].editRequested);

                Swal.fire({

                    title: '¿FUE EXP. C.?',

                    icon: 'questáion',

                    showCancelButton: true,

                    confirmButtonText: 'Sí',

                    cancelButtonText: 'No',

                    background: '#0A0A0A',

                    color: '#f8fafc',

                    confirmButtonColor: '#10b981',

                    cancelButtonColor: '#ef4444'

                }).then((result) => {

                    if (result.isConfirmed) {

                        mainData[idx].exp = true;

                        const expCheckbox = document.querySelector('.input-exp[data-index="' + idx + '"]');

                        if (expCheckbox) expCheckbox.checked = true;

                    }

                    askTeApunto(mainData[idx].name, finalizeLock);

                });

            } else {

                // Snap visuals immediately — don't wait for dialogs

                applyLockVisuals(e.target.closest('tr'), true, mainData[idx].editRequested);

                askTeApunto(mainData[idx].name, finalizeLock);

            }

        });

    });



    // Select2 is now initialized in initTables()



    if (typeof patchRow === 'function') {

        for(let i = 0; i < MAIN_ROWS; i++) {

            patchRow(i, mainData[i]);

        }

    }

}



// Variables Globales de Exportación

var GLOBAL_REP_MAP = {};

var GLOBAL_AGENCY_MAP = {};



// Motor de Cálculo Principal

function calculateAll() {

    if (!mainTbody) return;

    let topRRows = [];

    let lobbyMap = {}; 

    let agencyMap = {}; 

    let totalContactadas = 0;

    let totalVentas = 0;



    const roomLocations = {}; // room -> array of {rowIdx, inputIndex}

    mainData.forEach((row, idx) => {

        if (row.rooms && row.rooms.length > 0) {

            row.rooms.forEach((r, rIdx) => {

                const val = r !== undefined && r !== null ? String(r).trim() : '';

                if (val) {

                    if (!roomLocations[val]) roomLocations[val] = [];

                    roomLocations[val].push({ row: idx + 1, pos: rIdx });

                }

            });

        }

    });



    mainData.forEach((row, idx) => {

        const tr = mainTbody.children[idx];

        const rowIndexCell = tr.querySelector('.row-index');

        const nameInput = tr.querySelector('.input-name');

        const roomInputs = tr.querySelectorAll('.input-room');



        if (row.bb) {

            nameInput.classList.add('highlight-bb');

            roomInputs.forEach(inp => inp.classList.add('highlight-bb'));

        } else {

            nameInput.classList.remove('highlight-bb');

            roomInputs.forEach(inp => inp.classList.remove('highlight-bb'));

        }



        roomInputs.forEach(inp => {

            const val = inp.value.trim();

            if (val && roomLocations[val] && roomLocations[val].length > 1) {

                inp.classList.add('duplicate-room');

                // Force inline styles to bypass any lock background overrides

                inp.style.backgroundColor = '#fca5a5';

                inp.style.color = '#991b1b';

                inp.style.border = '2px solid #ef4444';

                

                // Get other rows, avoiding showing the exact same row/pos

                const otherInstances = roomLocations[val].filter(loc => loc.row !== (idx + 1));

                const otherRowsStr = otherInstances.map(loc => loc.row).join(', ');

                

                let warnEl = inp.nextElementSibling;

                if (!warnEl || !warnEl.classList.contains('dup-warning')) {

                    warnEl = document.createElement('div');

                    warnEl.className = 'dup-warning';

                    warnEl.style.color = '#ef4444';

                    warnEl.style.fontSize = '0.75rem';

                    warnEl.style.fontWeight = 'bold';

                    warnEl.style.marginTop = '-2px';

                    warnEl.style.marginBottom = '2px';

                    inp.parentNode.insertBefore(warnEl, inp.nextSibling);

                }

                warnEl.textContent = otherInstances.length > 0 ? `⚠️ En fila ${otherRowsStr}` : `⚠️ Duplicado aquí`;

            } else {

                inp.classList.remove('duplicate-room');

                inp.style.backgroundColor = '';

                inp.style.color = '';

                inp.style.border = '';

                const warnEl = inp.nextElementSibling;

                if (warnEl && warnEl.classList.contains('dup-warning')) {

                    warnEl.remove();

                }

            }

        });



        if (!row.name) {

            rowIndexCell.textContent = idx + 1;

            return;

        }



        const name = row.name;

        const agency = row.agency || 'S/A';

        

        if (!lobbyMap[name]) lobbyMap[name] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0 };

        if (!agencyMap[agency]) agencyMap[agency] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0 };



        const isFreeShot = (row.agency === 'FREE SHOT' || row.agency === 'BENEFICIARIO' || row.agency === 'TO EU' || row.agency === 'USO CASA');

        const isSalto = (row.agency === 'SALTO');

        const isSdmPitchada = (row.agency === 'SDM (PITCHADA)');

        const isSalidaDeManana = (row.agency === 'SALIDA DE MAÑANA' || row.agency === 'SALIDA DE MAÑANA');

        

        const isArpon = (row.arpon !== '' || row.arponVentas > 0);

        const hasSale = (row.ventas > 0 || row.arponVentas > 0);

        const hasRoom = (row.rooms && row.rooms.length > 0 && String(row.rooms[0]).trim() !== '');



        const countsAsShot = ((!isFreeShot && !isSalto && !isSdmPitchada) || (isFreeShot && hasSale)) && hasRoom;



        if (isSalto) {

            tr.classList.add('salto-row');

        } else {

            tr.classList.remove('salto-row');

        }



        if (countsAsShot) {

            rowIndexCell.textContent = idx + 1;

            let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;

            lobbyMap[name].shots += multiplier;

            agencyMap[agency].shots += multiplier;

            totalContactadas += multiplier;

        } else {

            const shouldShowX = isSalto || isSalidaDeManana || (isFreeShot && !hasSale);

            if (shouldShowX) {

                rowIndexCell.innerHTML = `${idx + 1} <span style="color:red; font-size: 0.8rem">&#x2715;</span>`;

            } else {

                rowIndexCell.textContent = idx + 1;

            }

        }



        if (hasRoom && row.ventas > 0) {

            totalVentas += row.ventas;

            lobbyMap[name].ventas += row.ventas;

            agencyMap[agency].ventas += row.ventas;



            if (row.exp) {

                lobbyMap[name].exp += row.ventas;

                agencyMap[agency].exp += row.ventas;

            }

            

            if (row.ventas > 1) {

                lobbyMap[name].ads += (row.ventas - 1);

                agencyMap[agency].ads += (row.ventas - 1);

            }



            if (row.bb) {

                lobbyMap[name].bb += row.ventas;

                agencyMap[agency].bb += row.ventas;

            }



            for (let v = 0; v < row.ventas; v++) {

                const isAds = (v > 0);

                topRRows.push({

                    name: name,

                    isAds: isAds,

                    isArpon: false,

                    exp: row.exp,
                    enteredBy: row.nameEnteredBy || '',
                    enteredAt: row.nameEnteredAt || '',
                    timestamp: (row.timestamp || (idx * 10)) + (v * 0.001)
                });

            }

        }



        if (hasRoom && isArpon && row.arponVentas > 0) {

            totalVentas += row.arponVentas;

            const arponName = row.arpon || "PENDIENTE...";



            if (!lobbyMap[arponName]) {

                lobbyMap[arponName] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, link: 0, isArpon: true };

            }



            lobbyMap[arponName].ventas += row.arponVentas;

            lobbyMap[arponName].arpon += row.arponVentas; 

            

            agencyMap[agency].ventas += row.arponVentas;

            agencyMap[agency].arpon += row.arponVentas;



            if (row.exp) {

                lobbyMap[arponName].exp += row.arponVentas;

                agencyMap[agency].exp += row.arponVentas;

            }

            

            if (row.arponVentas > 1) {

                lobbyMap[arponName].ads += (row.arponVentas - 1);

                agencyMap[agency].ads += (row.arponVentas - 1);

            }



            if (row.bb) {

                lobbyMap[arponName].bb += row.arponVentas;

                agencyMap[agency].bb += row.arponVentas;

            }



            lobbyMap[arponName].isArpon = true;



            for (let v = 0; v < row.arponVentas; v++) {

                const isAds = (v > 0);

                topRRows.push({

                    name: arponName,

                    isAds: isAds,

                    isArpon: true,

                    exp: row.exp,

                    enteredBy: row.arponEnteredBy || '',

                    arponeado: name,

                    timestamp: (row.timestamp || (idx * 10)) + (v * 0.001) + 0.0005

                });

            }

        }

    });



    linksData.forEach(link => {

        totalVentas += link.amount;

        

        if (!lobbyMap[link.name]) {

            lobbyMap[link.name] = { shots: 0, ventas: 0, ads: 0, isArpon: false };

        }



        lobbyMap[link.name].ventas += link.amount;

        lobbyMap[link.name].link = (lobbyMap[link.name].link || 0) + link.amount;

        lobbyMap[link.name].link = (lobbyMap[link.name].link || 0) + link.amount;

        if (link.amount > 1) {

            lobbyMap[link.name].ads += (link.amount - 1);

        }



        for (let v = 0; v < link.amount; v++) {

            const isAds = (v > 0);

            topRRows.push({

                name: link.name,

                isAds: isAds,

                isArpon: false,

                exp: null,

                isLink: true,

                timestamp: (link.timestamp || 10000) + (v * 0.001)

            });

        }

    });



    // AUTO-CALCULATE noContables = count of reports with reason that are NOT COLGADOS, EARLIES, or LATE CHECKOUT

    const contables = ['COLGADOS', 'EARLIES DE MAÑANA', 'CHECKED OUT', 'LATE CHECKOUT', 'SALIDA DE MAÑANA'];

    noContables = reportsData.filter(r => r && r.reason && !contables.includes(r.reason)).length;

    if (statNoContables) statNoContables.textContent = noContables || '0';



    topRRows.sort((a, b) => a.timestamp - b.timestamp);

    renderTopRightTable(topRRows);

    renderLobbyTable(lobbyMap);

    renderStats(totalContactadas, totalVentas);

    saveBottomStatsToFirebase();

    

    if (typeof updateSupervisorBell === 'function') {

        updateSupervisorBell();

    }

    

    // Auto-Save to localStorage — but ONLY when there is real data.

    // Never overwrite with 100 blank rows (which would destároy the recovery backup).

    var _hasRealRows = mainData.some(function(r) { return r && r.name && r.name.trim() !== ''; });

    if (_hasRealRows) {

        localStorage.setItem('powerline_current_session_' + GLOBAL_LOBBY, JSON.stringify(mainData));

    }

}



function removeLinkUnit(name) {

    const idx = linksData.findIndex(l => l.name === name);

    if (idx !== -1) {

        linksData[idx].amount--;

        if (linksData[idx].amount <= 0) linksData.splice(idx, 1);

        saveLinksToFirebase();

        calculateAll();

        renderLinkList();

    }

}



function renderTopRightTable(rows) {

    topRTableBody.innerHTML = '';

    const maxRows = Math.max(1, rows.length);

    for (let i = 0; i < maxRows; i++) {

        const row = rows[i];

        const tr = document.createElement('tr');

        if (row) {

            const checkIcon = `<span style="color:var(--primary); font-weight:bold; font-size:0.75rem; line-height:1;">✓</span>`;

            let arponCheck = row.isArpon ? checkIcon : "";

            let linkCheck = row.isLink ? checkIcon : "";

            let adsCheck = row.isAds ? checkIcon : "";

            let expCheck = row.exp ? checkIcon : "";

            

            let displayName = row.name;

            if (row.isArpon && row.arponeado) {

                displayName = `${row.name} <span style="font-size:0.45rem; font-weight:400; color: var(--text-muted); margin-left:4px;">(${row.arponeado})</span>`;

            }



            let vtsCheck = (!row.isArpon && !row.isLink) ? checkIcon : "";

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td style="font-weight:600; color:var(--primary); line-height:1.2;">${displayName}</td>

                <td>${vtsCheck}</td>

                <td>${adsCheck}</td>

                <td>${linkCheck}</td>

                <td>${expCheck}</td>

                <td>${arponCheck}</td>

            `;

        } else {

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td></td><td></td><td></td><td></td><td></td><td></td>

            `;

        }

        topRTableBody.appendChild(tr);

    }

}



function renderLobbyTable(lobbyMap) {

    lobbyTableBody.innerHTML = '';

    const getCierre = (d) => d.shots > 0 ? ((d.ventas) / d.shots) * 100 : ((d.ventas > 0) ? 100 : 0);

    let sellers = Object.keys(lobbyMap).sort((a, b) => {

        const dataA = lobbyMap[a];

        const dataB = lobbyMap[b];

        if (dataB.ventas !== dataA.ventas) return dataB.ventas - dataA.ventas;

        const diffCierre = getCierre(dataB) - getCierre(dataA);

        if (diffCierre !== 0) return diffCierre;

        return Math.random() - 0.5;

    });



    // Rule: NANCY and NONO should never be adjacent (pegados).

    // If they are adjacent, ensure NANCY is higher, and separate them by swapping.

    const iNancy = sellers.indexOf('NANCY');

    const iNono = sellers.indexOf('NONO');

    if (iNancy !== -1 && iNono !== -1 && Math.abs(iNancy - iNono) === 1) {

        // Ensure Nancy is above Nono

        if (iNono < iNancy) {

            sellers[iNono] = 'NANCY';

            sellers[iNancy] = 'NONO';

        }

        // Now Nancy is at j, Nono is at j+1

        const j = sellers.indexOf('NANCY');

        if (j + 1 < sellers.length - 1) {

            // Push Nono down

            const temp = sellers[j + 2];

            sellers[j + 2] = 'NONO';

            sellers[j + 1] = temp;

        } else if (j > 0) {

            // Push Nancy up

            const temp = sellers[j - 1];

            sellers[j - 1] = 'NANCY';

            sellers[j] = temp;

        }

    }

    const maxRows = Math.max(1, sellers.length);

    

    for (let i = 0; i < maxRows; i++) {

        const sellerName = sellers[i];

        const tr = document.createElement('tr');

        

        if (sellerName) {

            const data = lobbyMap[sellerName];

            const arponCount = data.arpon || 0;

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td style="font-weight:bold">${sellerName}</td>

                <td>${data.shots}</td>

                <td>${data.ventas}</td>

                <td>${data.ads}</td>

                <td style="font-weight:bold; color:${arponCount > 0 ? 'var(--primary)' : 'inherit'}">${arponCount > 0 ? arponCount : '-'}</td>

                <td style="border-left: 2px double var(--border-color); font-weight:bold; color:#a78bfa;">${data.exp > 0 ? data.exp : '-'}</td>

            `;

        } else {

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td></td><td></td><td></td><td></td><td></td>

                <td style="border-left: 2px double var(--border-color);">-</td>

            `;

        }

        lobbyTableBody.appendChild(tr);

    }

}



function renderStats(totalContactadas, totalVentas) {

    statContactadas.textContent = totalContactadas;

    statVentas.textContent = totalVentas;



    let cierre = 0;

    if (totalContactadas > 0) {

        cierre = (totalVentas / totalContactadas) * 100;

    }

    

    statCierre.textContent = cierre.toFixed(2) + '%';

}



var linkModal = document.getElementById('linkModal');

var valLinkQty = document.getElementById('valLinkQty');

var inputLinkName = document.getElementById('inputLinkName');



function renderLinkList() {

    const list = document.getElementById('linkList');

    const container = document.getElementById('linkListContainer');

    if (!list || !container) return;

    

    if (!linksData || linksData.length === 0) {

        container.style.display = 'none';

        return;

    }

    

    container.style.display = 'block';

    list.innerHTML = '';

    

    linksData.forEach((l) => {

        const item = document.createElement('div');

        item.style.cssText = 'display:flex; justify-content:space-between; align-items:center; background:var(--bg-elevated); padding:0.4rem 0.6rem; border-radius:6px;';

        item.innerHTML = `

            <span style="color:var(--primary); font-weight:bold;">${l.name} <span style="color:#fff;">(x${l.amount})</span></span>

        `;

        const btnDelete = document.createElement('button');

        btnDelete.className = 'btn btn-danger';

        btnDelete.style.padding = '0.2rem 0.5rem';

        btnDelete.style.fontSize = '0.8rem';

        btnDelete.textContent = 'Borrar 1';

        btnDelete.onclick = (e) => {

            e.preventDefault();

            removeLinkUnit(l.name);

        };

        item.appendChild(btnDelete);

        list.appendChild(item);

    });

}



var _btnOpenLinkModal = document.getElementById('btnOpenLinkModal');

if (_btnOpenLinkModal) _btnOpenLinkModal.addEventListener('click', () => {

    valLinkQty.value = '1';

    inputLinkName.value = '';

    renderLinkList();

    linkModal.classList.remove('hidden');



    // Populate name dropdown from Firebase registered users

    inputLinkName.innerHTML = '<option value="">-- Selecciona vendedor --</option>';

    try {

        firebase.database().ref('users').once('value').then(snap => {

            const users = snap.val();

            if (users) {

                Object.values(users)

                    .sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''))

                    .forEach(u => {
                        const name = (u.firstName || '').toUpperCase();
                        if (!name) return;
                        
                        // Skip inactive users (same logic as peticiones)
                        if (u.status === 'inactive' || u.status === 'inactivo' || u.active === false) return;

                        const opt = document.createElement('option');

                        opt.value = name;

                        opt.textContent = name;

                        inputLinkName.appendChild(opt);

                    });

            }

            // Fix: Refresh the custom UI wrapper after adding the options dynamically

            if (inputLinkName.nextElementSibling && inputLinkName.nextElementSibling.classList.contains('custom-select-wrapper')) {

                inputLinkName.nextElementSibling.remove();

                inputLinkName.style.display = ''; // Reset display so initCustomSelects can process it

            }

            if (typeof window.initCustomSelects === 'function') {

                window.initCustomSelects();

            } else if (typeof initCustomSelects === 'function') {

                initCustomSelects();

            }

        });

    } catch(e) {

        // Firebase unavailable — leave the dropdown empty

    }

    inputLinkName.focus();

});



var _btnCancelLink = document.getElementById('btnCancelLink');

if (_btnCancelLink) _btnCancelLink.addEventListener('click', () => linkModal.classList.add('hidden'));



var _btnSaveLink = document.getElementById('btnSaveLink');

if (_btnSaveLink) _btnSaveLink.addEventListener('click', () => {

    let name = (inputLinkName.value || '').trim().toUpperCase();

    const qty = parseInt(valLinkQty.value) || 1;

    if (name) {

        linksData.push({ name: name, amount: qty, timestamp: Date.now() });

        saveLinksToFirebase();

        calculateAll();

        renderLinkList();

        

        // Reset inputs

        inputLinkName.value = '';

        valLinkQty.value = '1';

    }

});



var reportModal = document.getElementById('reportModal');

var inputReportRoom = document.getElementById('inputReportRoom');

var selectReportReason = document.getElementById('selectReportReason');



var inputReportId = document.getElementById('inputReportId');



const reportOptionsHTML = `

    <option value="" disabled selected>Selecciona un motivo...</option>

    <option value="COLGADOS">COLGADOS</option>

    <option value="EARLIES DE MAÑANA">EARLIES DE MAÑANA</option>

    <option value="CHECKED OUT">CHECKED OUT</option>

    <option value="LATE CHECKOUT">LATE CHECKOUT</option>

`;



const noContablesOptionsHTML = `

    <option value="" disabled selected>Selecciona un motivo...</option>

    <option value="BENEFICIARIO">BENEFICIARIO</option>

    <option value="EXT/TRANSFER">EXT/TRANSFER</option>

    <option value="NEW MEMBER">NEW MEMBER</option>

                            <option value="NO SHOW">NO SHOW</option>

    <option value="REPETIDA">REPETIDA</option>

    <option value="SOCIO">SOCIO</option>

`;



var _btnOpenReportModal = document.getElementById('btnOpenReportModal');

if (_btnOpenReportModal) _btnOpenReportModal.addEventListener('click', () => {

    inputReportRoom.value = '';

    if (inputReportId) inputReportId.value = '';

    

    // Force rebuild of custom dropdown wrapper

    if (selectReportReason.nextElementSibling && selectReportReason.nextElementSibling.classList.contains('custom-select-wrapper')) {

        selectReportReason.nextElementSibling.remove();

    }

    

    selectReportReason.innerHTML = reportOptionsHTML;

    selectReportReason.value = '';

    reportModal.classList.remove('hidden');

    inputReportRoom.focus();

});



var _btnOpenNoContablesModal = document.getElementById('btnOpenNoContablesModal');

if (_btnOpenNoContablesModal) _btnOpenNoContablesModal.addEventListener('click', () => {

    inputReportRoom.value = '';

    if (inputReportId) inputReportId.value = '';

    

    // Force rebuild of custom dropdown wrapper

    if (selectReportReason.nextElementSibling && selectReportReason.nextElementSibling.classList.contains('custom-select-wrapper')) {

        selectReportReason.nextElementSibling.remove();

    }

    

    selectReportReason.innerHTML = noContablesOptionsHTML;

    selectReportReason.value = '';

    reportModal.classList.remove('hidden');

    inputReportRoom.focus();

});



var _btnOpenNoContablesModal = document.getElementById('btnOpenNoContablesModal');

if (_btnOpenNoContablesModal) _btnOpenNoContablesModal.addEventListener('click', () => {

    inputReportRoom.value = '';

    if (inputReportId) inputReportId.value = '';

    selectReportReason.innerHTML = noContablesOptionsHTML;

    selectReportReason.value = '';

    reportModal.classList.remove('hidden');

    inputReportRoom.focus();

});



var _btnCancelReport = document.getElementById('btnCancelReport');

if (_btnCancelReport) _btnCancelReport.addEventListener('click', () => reportModal.classList.add('hidden'));



var _btnSaveReport = document.getElementById('btnSaveReport');

if (_btnSaveReport) _btnSaveReport.addEventListener('click', () => {

    let roomStr = inputReportRoom.value.trim().toUpperCase();

    let repId = inputReportId ? inputReportId.value.trim() : '';

    let reason = selectReportReason.value;

    

    if ((roomStr || repId) && reason) {

        let rooms = roomStr.split(',').map(r => r.trim()).filter(r => r !== '');

        

        if (rooms.length === 0 && repId) {

            reportsData.push({ room: '', id: repId, reason: reason, addedBy: window.getCurrentUserInitials() });

        } else {

            rooms.forEach(room => {

                reportsData.push({ room: room, id: repId, reason: reason, addedBy: window.getCurrentUserInitials() });

            });

        }

        

        saveReportsToFirebase();

        reportModal.classList.add('hidden');

        renderReports();

        calculateAll(); // update NO CONTABLES immediately

    }

});



// DIAMANTE MODAL LOGIC

var diamanteModal = document.getElementById('diamanteModal');

var diamanteRoom = document.getElementById('diamanteRoom');

var diamanteTime = document.getElementById('diamanteTime');



var _btnOpenDiamanteModal = document.getElementById('btnOpenDiamanteModal');

if (_btnOpenDiamanteModal) _btnOpenDiamanteModal.addEventListener('click', () => {

    diamanteRoom.value = '';

    diamanteTime.value = '';

    diamanteModal.classList.remove('hidden');

    diamanteRoom.focus();

});



var _btnCancelDiamante = document.getElementById('btnCancelDiamante');

if (_btnCancelDiamante) _btnCancelDiamante.addEventListener('click', () => diamanteModal.classList.add('hidden'));



var _btnSaveDiamante = document.getElementById('btnSaveDiamante');

if (_btnSaveDiamante) _btnSaveDiamante.addEventListener('click', () => {

    let room = diamanteRoom.value.trim();

    let time = diamanteTime.value;

    if (room && time) {

        diamantesData.push({ room: room, time: time, reminded: false, addedBy: window.getCurrentUserInitials() });

        renderDiamantes(); // Render immediately for instant local feedback

        saveDiamantesToFirebase(); // Persist to Firebase (all other clients update via listener)

        diamanteModal.classList.add('hidden');

    }

});





function renderReports() {

    const tbodyLeft = document.getElementById('reportsTableLeft');

    const tbodyRight = document.getElementById('reportsTableRight');

    

    if (!tbodyLeft || !tbodyRight) {

        // Fallback or missing tables

        return;

    }



    tbodyLeft.innerHTML = '';

    tbodyRight.innerHTML = '';



    // // if (reportsData.length === 0) return;



    const LEFT_ORDER = ['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'NO SHOW', 'REPETIDA', 'SOCIO'];

    const RIGHT_ORDER = ['COLGADOS', 'EARLIES DE MAÑANA', 'CHECKED OUT', 'LATE CHECKOUT', 'SALIDA DE MAÑANA'];



        const groups = {};

    [...LEFT_ORDER, ...RIGHT_ORDER].forEach(r => groups[r] = []);



        reportsData.forEach((rep, idx) => {

        if (!rep) return;

        if (rep.reason && rep.reason.startsWith('EARLIES DE MA')) {

            rep.reason = 'EARLIES DE MAÑANA';

        }

        if (rep.reason === 'EARLIES HOY') {

            rep.reason = 'CHECKED OUT';

        }

        let key = rep.reason;

        if (!groups[key]) {

            groups[key] = [];

            LEFT_ORDER.push(key);

        }

        groups[key].push({ ...rep, originalIdx: idx });

    });



    const renderTable = (orderArr, tbody) => {

        let rowNum = 1;

        orderArr.forEach(reason => {

            const items = groups[reason];

            if (!items || items.length === 0) return;



                        // Group header

            window.expandedReportCategories = window.expandedReportCategories || {};

            const isExpanded = !!window.expandedReportCategories[reason];

            

            // Group header

            const headerTr = document.createElement('tr');

            headerTr.style.cursor = 'pointer';

            headerTr.className = 'group-header-tr';

            headerTr.innerHTML = `<td colspan="4" style="background:var(--bg-elevated, rgba(255,255,255,0.03)); color:var(--text-main); font-weight:bold; font-size:0.8rem; letter-spacing:1px; padding:0.6rem 0.5rem; border-top:1px solid rgba(255,255,255,0.1); border-bottom:1px solid rgba(255,255,255,0.05); text-align: left; transition: background 0.2s; user-select:none;">

                <span class="toggle-icon" style="display:inline-block; margin-right:6px; transition:transform 0.2s; font-size:0.75rem; transform: ${isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)'};">&#9660;</span> 

                ${reason} <span style="color:var(--text-muted); font-weight:normal;">(${items.length})</span>

            </td>`;

            tbody.appendChild(headerTr);

            

            const rowElements = [];



            items.forEach(rep => {

                const tr = document.createElement('tr');

                tr.style.display = isExpanded ? '' : 'none'; // Use global state

                rowElements.push(tr);

                const delBtn = `<button class="btn-remove-room" onclick="deleteReport(${rep.originalIdx})" title="AEliminar" style="width:20px;height:20px;font-size:0.85rem;font-weight:bold;border:none;background:transparent;color:#fb7185;cursor:pointer;">&#x2715;</button>`;

                const editBtn = '';



                let actionCell = '';



                if (reason === 'EARLIES DE MAÑANA') {

                    let contactInfo = '';

                    if (rep.contactedBy) {

                        contactInfo = `<span style="color:#10b981;font-size:0.75rem;font-weight:bold;">✅ ${rep.contactedBy}</span>`;

                    } else {

                        contactInfo = `<button class="user-picker-btn" onclick="openUserPickerForReport(${rep.originalIdx})" style="padding:2px 8px;font-size:0.75rem;width:auto;border-radius:4px;" title="Seleccionar vendedor"> Vendedor</button>`;

                    }



                    const btnStyleSi = rep.respuesta === 'SI' ? 'background:#10b981;color:#fff;border-color:#10b981;' : 'background:transparent;color:var(--text-main);border-color:rgba(255,255,255,0.2);';

                    const btnStyleNo = rep.respuesta === 'NO' ? 'background:#ef4444;color:#fff;border-color:#ef4444;' : 'background:transparent;color:var(--text-main);border-color:rgba(255,255,255,0.2);';



                    actionCell = `

                        <div style="display:flex; flex-direction:column; gap:6px; align-items:center; width:100%;">

                            <div style="display:flex; align-items:center; gap:6px;">

                                ${rep.addedBy ? `<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">${rep.addedBy}</span>` : ''}

                                ${contactInfo}

                                ${editBtn}

                                ${delBtn}

                            </div>

                            <div style="display:flex; gap:4px; width:100%; justify-content:center; margin-top:2px;">

                                <button onclick="updateReportField(${rep.originalIdx}, 'respuesta', 'SI')" style="flex:1; border:1px solid; border-radius:4px; font-size:0.75rem; padding:4px 0; cursor:pointer; font-weight:bold; transition:all 0.2s; ${btnStyleSi}">👍 SÍ</button>

                                <button onclick="updateReportField(${rep.originalIdx}, 'respuesta', 'NO')" style="flex:1; border:1px solid; border-radius:4px; font-size:0.75rem; padding:4px 0; cursor:pointer; font-weight:bold; transition:all 0.2s; ${btnStyleNo}">👎 NO</button>

                            </div>

                        </div>

                    `;

                } else if (reason === 'LATE CHECKOUT') {

                    const timeVal = rep.checkoutTime || '';

                    actionCell = `

                        <div style="display:flex;align-items:center;gap:4px;justify-content:center;">

                            ${rep.addedBy ? `<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">${rep.addedBy}</span>` : ''}

                            <select onchange="saveCheckoutTime(${rep.originalIdx}, this.value)"

                                style="background:transparent;border:1px solid rgba(255,255,255,0.2);border-radius:4px;color:var(--text-main);font-weight:bold;padding:2px 4px;font-size:0.8rem;cursor:pointer;"

                                title="Hora de salida del cliente">

                                <option value="" ${timeVal === '' ? 'selected' : ''}>-</option>

                                <option value="1:00 PM" ${timeVal === '1:00 PM' ? 'selected' : ''}>1:00 PM</option>

                                <option value="1:30 PM" ${timeVal === '1:30 PM' ? 'selected' : ''}>1:30 PM</option>

                                <option value="2:00 PM" ${timeVal === '2:00 PM' ? 'selected' : ''}>2:00 PM</option>

                                <option value="2:30 PM" ${timeVal === '2:30 PM' ? 'selected' : ''}>2:30 PM</option>

                                <option value="3:00 PM" ${timeVal === '3:00 PM' ? 'selected' : ''}>3:00 PM</option>

                                <option value="3:30 PM" ${timeVal === '3:30 PM' ? 'selected' : ''}>3:30 PM</option>

                                <option value="4:00 PM" ${timeVal === '4:00 PM' ? 'selected' : ''}>4:00 PM</option>

                                <option value="4:30 PM" ${timeVal === '4:30 PM' ? 'selected' : ''}>4:30 PM</option>

                                <option value="5:00 PM" ${timeVal === '5:00 PM' ? 'selected' : ''}>5:00 PM</option>

                                <option value="5:30 PM" ${timeVal === '5:30 PM' ? 'selected' : ''}>5:30 PM</option>

                                <option value="6:00 PM" ${timeVal === '6:00 PM' ? 'selected' : ''}>6:00 PM</option>

                                <option value="6:30 PM" ${timeVal === '6:30 PM' ? 'selected' : ''}>6:30 PM</option>

                                <option value="7:00 PM" ${timeVal === '7:00 PM' ? 'selected' : ''}>7:00 PM</option>

                                <option value="7:30 PM" ${timeVal === '7:30 PM' ? 'selected' : ''}>7:30 PM</option>

                                <option value="8:00 PM" ${timeVal === '8:00 PM' ? 'selected' : ''}>8:00 PM</option>

                            </select>

                            ${editBtn}

                            ${delBtn}

                        </div>`;

                } else {

                    let authorBadge = rep.addedBy ? `<span style="font-size:0.65rem; color:var(--text-muted); border:1px solid rgba(255,255,255,0.1); padding:1px 3px; border-radius:4px; margin-right:4px;" title="Agregado por">${rep.addedBy}</span>` : '';

                    actionCell = `<div style="display:flex;align-items:center;gap:4px;justify-content:center;">${authorBadge}${editBtn}${delBtn}</div>`;

                }



                let displayStr = rep.room || '';

                if (rep.id) {

                    displayStr = displayStr ? `<span style="font-size:0.75rem; color: var(--text-muted);">${displayStr}</span><br><span style="color:#60a5fa; font-weight:bold;">${rep.id}</span>` : `<span style="color:#60a5fa; font-weight:bold;">${rep.id}</span>`;

                } else if (displayStr) {

                    displayStr = `<span style="font-weight:bold; color:var(--primary)">${displayStr}</span>`;

                }



                tr.innerHTML = `

                    <td class="row-index">${rowNum++}</td>

                    <td style="text-align:center;">${displayStr}</td>

                    <td>${rep.reason}</td>

                    <td>${actionCell}</td>

                `;

                tbody.appendChild(tr);

            });

            

            headerTr.addEventListener('click', () => {

                const icon = headerTr.querySelector('.toggle-icon');

                const isCollapsed = icon.style.transform !== 'rotate(0deg)';

                icon.style.transform = isCollapsed ? 'rotate(0deg)' : 'rotate(-90deg)';

                window.expandedReportCategories[reason] = isCollapsed;

                rowElements.forEach(row => {

                    row.style.display = isCollapsed ? '' : 'none';

                });

            });

        });

    };



    renderTable(LEFT_ORDER, tbodyLeft);

    if (tbodyLeft.children.length === 0) {

        tbodyLeft.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin no contables registrados</td></tr>';

    }



    renderTable(RIGHT_ORDER, tbodyRight);

    if (tbodyRight.children.length === 0) {

        tbodyRight.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1rem;">Sin reportadas registradas</td></tr>';

    }

}



window.deleteReport = function(idx) {

    Swal.fire({

        title: '¿Eliminar este reporte?',

        icon: 'warning',

        showCancelButton: true,

        confirmButtonText: 'Sí',

        cancelButtonText: 'No',

        background: 'var(--modal-bg)',

        color: 'var(--text-main)',

        confirmButtonColor: '#ef4444',

        cancelButtonColor: '#6B7280'

    }).then((result) => {

        if (result.isConfirmed) {

            reportsData.splice(idx, 1);

            saveReportsToFirebase();

            renderReports();

            calculateAll();

        }

    });

};



window.addReportId = function(idx) {

    if (!reportsData[idx]) return;

    const currentId = reportsData[idx].id || '';

    const newId = prompt("Agregar Folio / ID (8 dígitos):", currentId);

    if (newId !== null) {

        reportsData[idx].id = newId.trim();

        saveReportsToFirebase();

        renderReports();

        calculateAll();

    }

};



window.updateReportField = function(idx, field, value) {

    if (reportsData[idx]) {

        reportsData[idx][field] = value;

        saveReportsToFirebase();

        renderReports();

        calculateAll();

    }

};



// Opens the shared user picker modal but wired to confirm an EARLIES report contact

window.openUserPickerForReport = function(repIdx) {

    const modal   = document.getElementById('userPickerModal');

    const list    = document.getElementById('userPickerList');

    const loading = document.getElementById('userPickerLoading');

    if (!modal) return;



    list.innerHTML = '';

    loading.style.display = 'block';

    modal.classList.remove('hidden');



    Promise.all([

        firebase.database().ref('users').once('value'),

        firebase.database().ref('appSettings/exceptions').once('value')

    ]).then(([usersSnap, excSnap]) => {

        loading.style.display = 'none';

        

        let activeUsers = new Set();

        

        const users = usersSnap.val();

        if (users) {

            Object.values(users).forEach(u => {

                const name = (u.firstName || '').toUpperCase();

                if (!name) return;

                // Si la DB soporta u.active o u.isActive explicito

                if (u.isActive === false || u.active === false || u.active === 'false' || String(u.active).toLowerCase() === 'inactivo' || String(u.isActive).toLowerCase() === 'false') return;

                

                activeUsers.add(name);

            });

        }

        

        let allNames = activeUsers;

        

        if (allNames.size === 0) {

            list.innerHTML = '<p style="color: var(--text-muted);text-align:center;">No hay usuarios registrados.</p>';

        } else {

            Array.from(allNames).sort().forEach(name => {

                const btn = document.createElement('button');

                btn.className = 'user-picker-btn';

                btn.textContent = name;

                btn.addEventListener('click', () => {

                    reportsData[repIdx].contactedBy = name;

                    saveReportsToFirebase();

                    modal.classList.add('hidden');

                    renderReports();

                    calculateAll();

                });

                list.appendChild(btn);

            });

        }



        // Add "Otro" button at the end

        const otherBtn = document.createElement('button');

        otherBtn.className = 'user-picker-btn';

        otherBtn.style.backgroundColor = 'rgba(59,130,246,0.1)';

        otherBtn.style.color = '#60a5fa';

        otherBtn.style.fontWeight = 'bold';

        otherBtn.textContent = '➕ OTRO VENDEDOR...';

        otherBtn.addEventListener('click', () => {

            const customName = prompt('Nombre del vendedor:');

            if (customName && customName.trim()) {

                reportsData[repIdx].contactedBy = customName.trim().toUpperCase();

                saveReportsToFirebase();

                modal.classList.add('hidden');

                renderReports();

                calculateAll();

            }

        });

        list.appendChild(otherBtn);



    }).catch((err) => {

        loading.style.display = 'none';

        list.innerHTML = '<p style="color:#ef4444;text-align:center;">Error cargando usuarios.</p>';

        console.error("Error loading user picker:", err);

    });



    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });

};



window.saveCheckoutTime = function(repIdx, time) {

    reportsData[repIdx].checkoutTime = time;

    reportsData[repIdx].roles = null;

    saveReportsToFirebase();

    renderReports();

};



// --- SMART REFRESH (Idle Tracker) ---

let lastInteractionTime = Date.now();

let lastDisconnectTime = null;



['touchstart', 'click', 'keydown', 'mousemove', 'scroll'].forEach(evt => {

    document.addEventListener(evt, () => {

        lastInteractionTime = Date.now();

    }, { passive: true });

});



function checkSmartRefresh() {

    if (!lastDisconnectTime) return;

    const offlineDuration = (Date.now() - lastDisconnectTime) / 1000;

    const idleDuration = (Date.now() - lastInteractionTime) / 1000;

    

    if (offlineDuration > 3) {

        const isTyping = document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA');

        if (!isTyping && idleDuration > 3) {

            console.log("Smart Refresh triggered!");

            window.location.reload();

        } else if (isTyping) {

            if (typeof Toastify !== 'undefined') {

                Toastify({

                    text: "Conexión recuperada. Por favor recarga la página cuando termines de escribir para ver los datos más recientes.",

                    duration: 5000,

                    gravity: "top",

                    position: "center",

                    style: { background: "#F59E0B", color: "#fff", borderRadius: "8px", fontWeight: "bold" }

                }).showToast();

            }

        }

    }

    lastDisconnectTime = null;

}



// Listener de Conexión de Firebase

var connectionStatus = document.getElementById('connectionStatus');

var connectionText = connectionStatus ? connectionStatus.querySelector('.status-text') : null;



firebase.database().ref('.info/connected').on('value', (snap) => {

    if (snap.val() === true) {

        if (connectionStatus) {

            connectionStatus.classList.remove('offline');

            connectionStatus.classList.add('online');

        }

        if (connectionText) connectionText.textContent = "Conectado";

        checkSmartRefresh();

    } else {

        if (connectionStatus) {

            connectionStatus.classList.remove('online');

            connectionStatus.classList.add('offline');

        }

        if (connectionText) connectionText.textContent = "Offline";

    }

});



window.removeLinkUnit = function(name) {

    let linkIdx = linksData.findIndex(l => l.name === name);

    if (linkIdx > -1) {

        linksData[linkIdx].amount--;

        if (linksData[linkIdx].amount <= 0) {

            linksData.splice(linkIdx, 1);

        }

        saveLinksToFirebase();

        calculateAll();

    }

};





function initDate() {

    const dateDisplay = document.getElementById('currentDateDisplay');

    if(dateDisplay) {

        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

        if (isHistoricMode && historicDate) {

            // Show the date being edited, not today

            const parts = historicDate.split('-');

            const editDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));

            let dateString = editDate.toLocaleDateString('es-MX', options);

            dateString = dateString.charAt(0).toUpperCase() + dateString.slice(1);

            dateDisplay.innerHTML = `<span style="color:#f59e0b; font-weight:700;">&#x1F4C5; Editando: ${dateString}</span>`;

        } else {

            const today = new Date();

            let dateString = today.toLocaleDateString('es-MX', options);

            dateString = dateString.charAt(0).toUpperCase() + dateString.slice(1);

            dateDisplay.textContent = dateString;

        }

    }

}



function initUser() {

    const userDisplay = document.getElementById('currentUserDisplay');

    const userNameSpan = document.getElementById('currentUserName');

    if(userDisplay && userNameSpan) {

        try {

            let userData = JSON.parse(localStorage.getItem('powerline_current_user'));

            if(userData && userData.firstName) {

                userNameSpan.textContent = userData.firstName.split(' ')[0]; // first name

            } else {

                userNameSpan.textContent = 'Vendedor';

            }

        } catch(e) {

            userNameSpan.textContent = 'Vendedor';

        }

        

        userDisplay.style.cursor = 'default';

        userDisplay.title = 'Usuario actual';

    }

}



// Botón Panel de Control (Acceso Restáringido)

var btnAdminPanel = document.getElementById('btnAdminPanel');

if (btnAdminPanel) {

    btnAdminPanel.addEventListener('click', () => {

        document.getElementById('panelSelectionModal').style.display = 'flex';

    });

}



var btnClosePanelModal = document.getElementById('btnClosePanelModal');

if (btnClosePanelModal) {

    btnClosePanelModal.addEventListener('click', () => {

        document.getElementById('panelSelectionModal').style.display = 'none';

    });

}



var btnSelectSupervisores = document.getElementById('btnSelectSupervisores');

if (btnSelectSupervisores) {

    btnSelectSupervisores.addEventListener('click', () => {

        window.location.href = "historico.html";

    });

}



var btnSelectVendedores = document.getElementById('btnSelectVendedores');

if (btnSelectVendedores) {

    btnSelectVendedores.addEventListener('click', () => {

        window.location.href = "vendedores.html";

    });

}



// Botón Empezar Nuevo Día

var btnNewDay = document.getElementById('btnNewDay');



// Botón Agregar Fila Manual

var btnAddMainRow = document.getElementById('btnAddMainRow');

if (btnAddMainRow) {

    btnAddMainRow.addEventListener('click', () => {

        if (!db) return;

        

        const oldText = btnAddMainRow.innerHTML;

        btnAddMainRow.innerHTML = '⏳ Agregando...';

        btnAddMainRow.disabled = true;



        const maxRowRef = db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/maxRowIndex');

        

        maxRowRef.transaction((currentMax) => {

            if (currentMax === null) {

                return Math.max(149, MAIN_ROWS - 1) + 1;

            }

            return Math.max(currentMax, MAIN_ROWS - 1) + 1;

        }, (error, committed, snapshot) => {

            btnAddMainRow.innerHTML = oldText;

            btnAddMainRow.disabled = false;

            

            if (error) {

                console.error("Transaction failed: ", error);

                alert("Error de conexión al agregar fila.");

            } else if (committed) {

                const newIdx = snapshot.val();

                const newRow = createEmptyRow();

                

                db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/rows/' + newIdx).set(newRow).then(() => {
                    setTimeout(() => {
                        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                    }, 500);
                }).catch(err => console.error('[Firebase] Error adding row:', err));

            }

        });

    });

}



if (btnNewDay) {

    btnNewDay.addEventListener('click', () => {

        if (isHistoricMode) {

            alert("❌ No puedes finalizar un día estando en Modo Histórico.");

            return;

        }



        const todayStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());

        const currentLobby = GLOBAL_LOBBY;

        

        const wModal = document.getElementById('whatsappModal');
        if(wModal) {
            wModal.style.display = 'flex';
            document.getElementById('loadingCapture').style.display = 'block';
            document.getElementById('whatsappPreviewImg').style.display = 'none';
            const btnDownload = document.getElementById('btnDownloadImage');
            if (btnDownload) btnDownload.style.display = 'none';
            
            const btnCloseW = document.getElementById('btnCloseWhatsapp');
            if (btnCloseW) {
                btnCloseW.disabled = true;
                btnCloseW.style.opacity = '0.3';
                btnCloseW.style.cursor = 'not-allowed';
            }

            setTimeout(() => {

                // Populate the export container

                document.getElementById('export-lobby-title').textContent = GLOBAL_LOBBY;

                document.getElementById('export-date').textContent = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

                                    

                if (document.getElementById('export-afectas')) document.getElementById('export-afectas').textContent = document.getElementById('inputAfectas') ? document.getElementById('inputAfectas').value : '0';

                if (document.getElementById('export-contactadas')) document.getElementById('export-contactadas').textContent = document.getElementById('statContactadas') ? document.getElementById('statContactadas').textContent : '0';

                if (document.getElementById('export-nocontables')) document.getElementById('export-nocontables').textContent = document.getElementById('statNoContables') ? document.getElementById('statNoContables').textContent : '0';

                if (document.getElementById('export-ventas')) document.getElementById('export-ventas').textContent = document.getElementById('statVentas') ? document.getElementById('statVentas').textContent : '0';

                if (document.getElementById('export-cierre')) document.getElementById('export-cierre').textContent = document.getElementById('statCierre') ? document.getElementById('statCierre').textContent : '0.00%';

                

                // Build Lobby Stats

                const tbodyStats = document.getElementById('lobbyTableBody');

                if (tbodyStats) {

                    let htmlStats = `

                    <table style="width: 100%; border-collapse: collapse; text-align: center; font-size: 0.9rem;">

                        <thead>

                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); color: #94a3b8; font-size: 0.75rem;">

                                <th style="padding: 0.8rem; text-align: left;">#</th>

                                <th style="padding: 0.8rem; text-align: left;">NOMBRE</th>

                                <th style="padding: 0.8rem;">SHOTS</th>

                                <th style="padding: 0.8rem;">VENTAS</th>

                                <th style="padding: 0.8rem;">ADS</th>

                                                            </tr>

                        </thead>

                        <tbody>

                    `;

                    const rows = tbodyStats.querySelectorAll('tr');

                    rows.forEach(tr => {

                        const cells = tr.querySelectorAll('td');

                        if (cells.length >= 7) {

                            htmlStats += `

                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">

                                <td style="padding: 0.8rem; text-align: left; color: #94a3b8;">${cells[0].textContent}</td>

                                <td style="padding: 0.8rem; text-align: left; font-weight: bold; color: #f8fafc;">${cells[1].textContent}</td>

                                <td style="padding: 0.8rem; color: #f8fafc;">${cells[2].textContent}</td>

                                <td style="padding: 0.8rem; color: #34d399; font-weight: bold;">${cells[3].textContent}</td>

                                <td style="padding: 0.8rem; color: #f8fafc; font-weight: bold;">${cells[4].textContent}</td>

                                                            </tr>

                            `;

                        }

                    });

                    htmlStats += `</tbody></table>`;

                    document.getElementById('export-lobby-stats').innerHTML = htmlStats;

                }



                // Build No Contables

                let htmlNC = `

                <div style="margin-top: 1.5rem; background: rgba(59,130,246,0.05); border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(59,130,246,0.2);">

                    <h3 style="color: #f8fafc; font-size: 1rem; margin: 0 0 1rem 0; text-align: left;">HABITACIONES NO CONTABLES</h3>

                    <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.85rem;">

                        <thead>

                            <tr style="color: #94a3b8; border-bottom: 1px solid rgba(59,130,246,0.2);">
                                <th style="padding: 0.5rem;">Hab.</th>
                                <th style="padding: 0.5rem;">Motivo</th>
                            </tr>

                        </thead>

                        <tbody>

                `;

                const ncReasons = ['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'NO SHOW', 'REPETIDA', 'SOCIO'];

                let foundNC = false;

                if (typeof reportsData !== 'undefined') {

                    const ncItems = reportsData.filter(r => ncReasons.includes(r.reason));

                    if (ncItems.length > 0) {

                        foundNC = true;

                        ncItems.forEach(rep => {

                            htmlNC += `

                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                                <td style="padding: 0.5rem; color: #f8fafc; font-weight: bold;">${rep.room || '-'}</td>
                                <td style="padding: 0.5rem; color: #fbbf24;">${rep.reason || '-'}</td>
                            </tr>
                            `;

                        });

                    }

                }

                if (!foundNC) {

                    htmlNC += `<tr><td colspan="2" style="padding: 1rem; text-align: center; color: #94a3b8;">No hay habitaciones no contables registradas</td></tr>`;

                }

                htmlNC += `</tbody></table></div>`;

                const expRep = document.getElementById('export-reportadas');
                if(expRep) expRep.innerHTML = htmlNC;

                try {
                    const originalContainer = document.querySelector("#export-container");

                    html2canvas(originalContainer, {
                        scale: 1,
                        backgroundColor: "#0f172a",
                        logging: true,
                        useCORS: true
                    }).then(canvas => {
                        const lc = document.getElementById('loadingCapture');
                        if(lc) lc.style.display = 'none';

                        const img = document.getElementById('whatsappPreviewImg');
                        img.src = canvas.toDataURL("image/png");
                        img.style.display = 'block';

                        const btnDownload = document.getElementById('btnDownloadImage');
                        if (btnDownload) btnDownload.style.display = 'flex';
                        if (btnDownload) {
                            btnDownload.onclick = async () => {
                                const dataUrl = canvas.toDataURL("image/png");
                                const filename = `Reporte_${GLOBAL_LOBBY}_${todayStr}.png`;
                                
                                try {
                                    const res = await fetch(dataUrl);
                                    const blob = await res.blob();
                                    const file = new File([blob], filename, { type: "image/png" });
                                    
                                    // Try native share (works well on iOS PWA)
                                    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                                        await navigator.share({
                                            files: [file],
                                            title: 'Reporte del Día',
                                            text: 'Reporte de ventas.'
                                        });
                                    } else {
                                        // Fallback for desktop/non-iOS
                                        let a = document.createElement('a');
                                        a.href = dataUrl;
                                        a.download = filename;
                                        a.click();
                                    }
                                } catch(e) {
                                    console.error('Error sharing', e);
                                    let a = document.createElement('a');
                                    a.href = dataUrl;
                                    a.download = filename;
                                    a.click();
                                }
                                
                                const btnCloseW = document.getElementById('btnCloseWhatsapp');
                                if (btnCloseW) {
                                    btnCloseW.disabled = false;
                                    btnCloseW.style.opacity = '1';
                                    btnCloseW.style.cursor = 'pointer';
                                }
                            };
                        }
                    }).catch(err => {
                        const lc = document.getElementById('loadingCapture');
                        if(lc) {
                            lc.style.animation = 'none';
                            lc.style.color = '#ef4444';
                            lc.innerHTML = '&#x274C; Error al generar foto: ' + err.message;
                        }
                        console.error("html2canvas error:", err);
                    });
                } catch (syncErr) {
                    const lc = document.getElementById('loadingCapture');
                    if (lc) {
                        lc.style.animation = 'none';
                        lc.style.color = '#ef4444';
                        lc.innerHTML = '&#x274C; Error (Sync): ' + syncErr.message;
                    }
                    console.error("Sync error in btnNewDay:", syncErr);
                }

            }, 500);



            // Handler for Close / Finish

            const btnCloseWhatsapp = document.getElementById('btnCloseWhatsapp');

            if (btnCloseWhatsapp) {

                btnCloseWhatsapp.onclick = () => {

                    Swal.fire({

                        title: '¿Estás seguro que quieres reiniciar el día?',

                        text: 'Esto archivará la información y limpiará tu tablero en vivo.',

                        icon: 'warning',

                        showCancelButton: true,

                        confirmButtonText: 'Sí, reiniciar día',

                        cancelButtonText: 'Cancelar',

                        background: 'var(--modal-bg)',

                        color: 'var(--text-main)',

                        confirmButtonColor: '#ef4444',

                        cancelButtonColor: '#4b5563'

                    }).then((result) => {

                        if (result.isConfirmed) {

                            if (typeof db === 'undefined' || !db) {

                                alert("No se pudo conectar a Firebase.");

                                return;

                            }

                            

                            // 1) Generar registro histA3rico en "history_sessions/"

                            const historicoPayload = mainData.filter(r => r.name !== '');

                            db.ref('historico/' + currentLobby + '/' + todayStr).set(historicoPayload).catch(err => console.error(err));

                            

                            if (typeof linksData !== 'undefined') db.ref('historico_links/' + currentLobby + '/' + todayStr).set(linksData).catch(err => console.error(err));
                            if (typeof reportsData !== 'undefined') db.ref('historico_reports/' + currentLobby + '/' + todayStr).set(reportsData).catch(err => console.error(err));
                            if (typeof diamantesData !== 'undefined') db.ref('historico_diamantes/' + currentLobby + '/' + todayStr).set(diamantesData).catch(err => console.error(err));
                            if (typeof peticionesData !== 'undefined') db.ref('historico_peticiones/' + currentLobby + '/' + todayStr).set(peticionesData).catch(err => console.error(err));
                            
                            // Guardar Roles en Histórico
                            if (typeof rolesRef !== 'undefined' && rolesRef !== null) {
                                rolesRef.once('value').then(snap => {
                                    db.ref('historico_roles/' + currentLobby + '/' + todayStr).set(snap.val() || {}).catch(err => console.error(err));
                                }).catch(err => console.error("Error reading roles for historico:", err));
                            }

                            

                            // 1.5) Limpiamos el respaldo local ANTES de borrar Firebase

                            // Esto evita que Firebase active un evento local 'value' null 

                            // y nuestáro código intente resucitar los datos desde el localStorage.

                            localStorage.removeItem('powerline_current_session_' + currentLobby);

                            

                            Promise.resolve()

                                .then(() => {

                                    // 2) Limpiamos la sesión en vivo

                                    const liveRef = db.ref('sessions/' + (currentLobby === 'THE GRAND' ? 'THE GRAND V2' : currentLobby));

                                    

                                    // TRUCO PARA VENCER A LOS IPADS FANTASMAS (CACHED CLIENTS):

                                    // En lugar de hacer .remove() (que vuelve la data null y activa el código viejo de rescate),

                                    // le mandamos explícitamente un arreglo de filas vacías.

                                    let blankRows = [];

                                    for(let i = 0; i < MAIN_ROWS; i++) blankRows.push(createEmptyRow());

                                    

                                    return liveRef.update({

                                        rows: blankRows,

                                        bottomStats: null,

                                        links: null,

                                        reports: null,

                                        diamantes: null,

                                        quote: null,
                                        
                                        roles: null

                                    });

                                })

                                .then(() => {

                                    // Limpiamos afectas también

                                    db.ref('sessions_bottom_stats/' + currentLobby).remove();

                                    

                                    alert("✅ Día reiniciado correctamente.");

                                    location.reload();

                                })

                                .catch(err => {

                                    console.error('[Firebase] Error finalizando día:', err);

                                    alert("❌ Ocurrió un error al intentar finalizar el día.");

                                });

                        }

                    });

                };

            }



            const btnCancelWhatsapp = document.getElementById('btnCancelWhatsapp');

            if (btnCancelWhatsapp) {

                btnCancelWhatsapp.onclick = () => {

                    wModal.style.display = 'none';

                };

            }

        }

    });

}





// GUARDAR PROGRESO

var btnGuardarProgreso = document.getElementById('btnGuardarProgreso');

if (btnGuardarProgreso) {

    btnGuardarProgreso.addEventListener('click', () => {

        let lockedCount = 0;

        let salidaDeMananaCount = 0;

        for (let i = 0; i < MAIN_ROWS; i++) {

            const row = mainData[i];

            const isReadyToLock = (row.name !== '' && row.rooms && row.rooms[0] && String(row.rooms[0]).trim() !== '');

            if (isReadyToLock && !row.locked) {

                if (row.exp == null && row.agency !== 'SALTO') {

                      const expInput = document.querySelector('input[name="exp_' + i + '"]');

                      const td = expInput ? expInput.closest('td') : null;

                      if (td) { td.style.border = "2px solid #ef4444"; td.style.animation = "pulseRed 1.5s infinite"; }

                      Swal.fire({

                          icon: 'warning',

                          title: '¡Falta Express Checkout!',

                          text: 'Debes indicar si es Express Checkout (Sí/No) en la fila ' + (i+1) + ' antes de guardar.',

                          confirmButtonColor: '#3b82f6'

                      });

                      return;

                  }

                  row.locked = true;

                row.autoLocked = true;

                

                // Regla para EXP. C y # de habitación (igual que al auto-bloquear/bloquear manual)

                if (row.exp) {

                    const hasSpecialRoom = row.rooms.some(r => {

                        if (r === null || r === undefined) return false;

                        const str = String(r).trim();

                        return str.startsWith('0') || str.length === 3;

                    });

                    if (hasSpecialRoom) {

                        alert('Atención! Se seleccionó EXP. C en la fila ' + (i+1) + ' con un número de habitación que comienza con 0 o tiene 3 dígitos.\n\nPor favor asegúrate de colocarla en la Hoja Diaria Manual ("TO").');

                    }

                }



                // Regla para SALIDA DE MAÑANA

                if (row.agency === 'SALIDA DE MAÑANA') {

                    row.rooms.forEach(r => {

                        if (r && String(r).trim() !== '') {

                            let roomStr = String(r).trim().toUpperCase();

                            if (!reportsData.some(rep => rep && rep.room === roomStr && rep.reason === 'SALIDA DE MAÑANA')) {

                                reportsData.push({ room: roomStr, reason: 'SALIDA DE MAÑANA' });

                                salidaDeMananaCount++;

                            }

                        }

                    });

                }



                saveRowToFirebase(i, true);

                

                const tr = document.querySelector("#mainTableBody tr:nth-child(" + (i + 1) + ")");

                if (tr) {

                    tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {

                        el.disabled = true;

                        el.style.opacity = '0.8';

                    });

                    const btnLock = tr.querySelector('.btn-lock');

                    if (btnLock) {

                        btnLock.textContent = '🔒';

                        btnLock.title = 'Editar';

                    }

                }

                lockedCount++;

            }

        }



        if (lockedCount > 0) {

            Swal.fire({

                icon: 'success',

                title: '¡Guardado!',

                text: `¡Se guardaron y bloquearon ${lockedCount} fila(s) pendiente(s)!`,

                timer: 2500,

                showConfirmButton: false

            });

        } else {

            Swal.fire({

                icon: 'info',

                title: 'Al día',

                text: 'No hay filas pendientes de bloquear.',

                timer: 2000,

                showConfirmButton: false

            });

        }

    });

}









// INITIALIZE APP LOGIC

window._onAppReady = function() {

    GLOBAL_LOBBY = localStorage.getItem('powerline_current_lobby') || 'NIZUC';



    initDate();

    initUser();



    if (currentUserData && currentUserData.isOfflineMode) {

        console.log("Modo Offline: Bypass Firebase in app.ts");

        initTables();

        windowIsApplyingRemote = true;

        calculateAll();

        windowIsApplyingRemote = false;

        renderReports();

        return;

    }



    if (typeof firebase !== 'undefined' && firebase.apps.length) {

        db = firebase.database();

        if (isHistoricMode) {

            dbRef = db.ref('historico/' + GLOBAL_LOBBY + '/' + historicDate);

        } else {

            dbRef = db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/rows');

        }

    }



    // Renders table immediately, then overlays Firebase data as soon as it arrives

    _attachFirebaseListeners();

};



// If auth.js already finished (user was already logged in + had lobby), fire immediately.

if (window._authReady) {

    window._onAppReady();

}





// ============================================================

// SUPERVISOR SOFT LOCK LOGIC — CROSS-LOBBY

// ============================================================



var ALL_LOBBIES = ['THE GRAND', 'SUNRISE', 'NIZUC'];



// Stores pending edit requestás from ALL lobbies: { lobby, rowIdx, rowData }

var allPendingEdits = [];

var allPendingPeticiones = [];



// Firebase listeners per lobby (to avoid duplicates on re-init)

var _bellLobbyListeners = {};



function _isPrivilegedUser() {

    if (typeof currentUserData === 'undefined' || !currentUserData) return false;

    const r = currentUserData.role;

    return r === 'supervisor' || r === 'admin' || r === 'mod' || r === 'gerente';

}



function initSupervisorBellListeners() {

    if (!_isPrivilegedUser()) return;

    if (typeof db === 'undefined' || !db) return;



    ALL_LOBBIES.forEach(lobbyName => {

        if (_bellLobbyListeners[lobbyName]) return; // already listening

        const ref = db.ref('sessions/' + (lobbyName === 'THE GRAND' ? 'THE GRAND V2' : lobbyName) + '/rows');

        ref.on('value', (snap) => {

            const data = snap.val();

            // Remove previous entries for this lobby

            allPendingEdits = allPendingEdits.filter(e => e.lobby !== lobbyName);

            if (data) {

                Object.keys(data).forEach(idx => {

                    const row = data[idx];

                    if (row && row.editRequested) {

                        allPendingEdits.push({

                            lobby: lobbyName,

                            rowIdx: parseInt(idx),

                            rowData: row

                        });

                    }

                });

            }

            updateSupervisorBell();

            // If modal is open, refresh it live

            const modal = document.getElementById('supervisorEditsModal');

            if (modal && modal.style.display === 'flex') {

                renderSupervisorEditsModal();

            }

        });

        _bellLobbyListeners[lobbyName] = ref;

    });



    const r = currentUserData.role;

    const canSeePeticiones = (r === 'admin' || r === 'gerente' || r === 'supervisor');



    if (canSeePeticiones) {

        // Listeners for new Peticiones and Estancias

        if (!_bellLobbyListeners['estancias']) {

            const estanciasRef = db.ref('estancias');

            estanciasRef.on('value', (snap) => {

                const data = snap.val();

                window._pendingEstancias = [];

                if (data) {

                    Object.keys(data).forEach(key => {

                        const req = data[key];

                        if (req && req.status === 'PENDIENTE') {

                            req.id = key;

                            window._pendingEstancias.push(req);

                        }

                    });

                }

                updateSupervisorBell();

                const modal = document.getElementById('supervisorEditsModal');

                if (modal && modal.style.display === 'flex') {

                    renderSupervisorEditsModal();

                }

            });

            _bellLobbyListeners['estancias'] = estanciasRef;

        }



        if (!_bellLobbyListeners['peticiones']) {

            const peticionesRef = db.ref('peticiones');

            peticionesRef.on('value', (snap) => {

                const data = snap.val();

                window._pendingPeticionesList = [];

                if (data) {

                    Object.keys(data).forEach(key => {

                        const req = data[key];

                        if (req && req.status === 'PENDIENTE') {

                            req.id = key;

                            window._pendingPeticionesList.push(req);

                        }

                    });

                }

                updateSupervisorBell();

                const modal = document.getElementById('supervisorEditsModal');

                if (modal && modal.style.display === 'flex') {

                    renderSupervisorEditsModal();

                }

            });

            _bellLobbyListeners['peticiones'] = peticionesRef;

        }

    }

}



function getCombinedPendingPeticiones() {

    const arr1 = window._pendingEstancias || [];

    const arr2 = window._pendingPeticionesList || [];

    return arr1.concat(arr2);

}



function updateSupervisorBell() {

    if (!_isPrivilegedUser()) return;



    const combined = getCombinedPendingPeticiones();

    const count = allPendingEdits.length + combined.length;

    const badge = document.getElementById('supervisorBellBadge');

    const bellBtn = document.getElementById('btnSupervisorBell');

    if (badge && bellBtn) {

        if (count > 0) {

            badge.textContent = count;

            badge.style.display = 'flex';

            bellBtn.style.animation = 'pulseRed 2s infinite';

            bellBtn.style.color = '#ef4444';

        } else {

            badge.style.display = 'none';

            bellBtn.style.animation = 'none';

            bellBtn.style.color = 'inherit';

        }

    }

}



var LOBBY_COLORS = {

    'THE GRAND': '#ec4899',

    'SUNRISE':   '#f8fafc',

    'NIZUC':     '#8b5cf6'

};



function renderSupervisorEditsModal() {

    const list = document.getElementById('supervisorEditsList');

    if (!list) return;



    let html = '';



    // --- SECCIÓN 1: SOLICITUDES DE EDICIÓN ---

    html += `

        <div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem;">

                <h3 style="color: #fff; font-size: 1rem; font-weight: 700; margin: 0;">Solicitudes de Edición</h3>

                <span style="background: rgba(255,255,255,0.05); color: #fff; padding: 2px 10px; border-radius: 12px; font-size: 0.75rem; border: 1px solid rgba(255,255,255,0.1);">${allPendingEdits.length}</span>

            </div>

    `;

    

    if (allPendingEdits.length === 0) {

        html += `

            <div style="background: rgba(15, 23, 42, 0.4); border: 1px solid rgba(255,255,255,0.05); border-radius: 8px; padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">

                No hay solicitudes pendientes.

            </div>

        `;

    } else {

        html += '<div style="display: flex; flex-direction: column; gap: 0.5rem;">';

        allPendingEdits.forEach((entry, i) => {

            const { lobby, rowIdx, rowData } = entry;

            const numHab = (rowData.rooms && rowData.rooms.length) ? Object.values(rowData.rooms).join(', ') : '-';

            const agencia = rowData.agency || '-';

            const rRep = rowData.name || 'Sin Asignar';

            const lobbyColor = LOBBY_COLORS[lobby] || '#6b7280';



            html += `

                <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px; border-left: 4px solid ${lobbyColor}; border-top: 1px solid var(--border-color); border-right: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">

                    <div>

                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.3rem;">

                            <span style="background: ${lobbyColor}; color: #ffffff; font-size: 0.85rem; font-weight: bold; padding: 2px 8px; border-radius: 12px;"> LOBBY ${lobby}</span>

                            <span style="font-size: 0.75rem; color: var(--text-muted);">Fila #${rowIdx + 1}</span>

                        </div>

                        <div style="font-weight: bold; color: var(--text-main);">Vendedor: ${rRep}</div>

                        <div style="font-size: 0.85rem; color: var(--text-muted);">Agencia: ${agencia} | Hab: ${numHab}</div>

                    </div>

                    <div style="display: flex; gap: 0.5rem; flex-shrink: 0;">

                        <button class="btn btn-success" onclick="approveEditRequestá('${lobby}', ${rowIdx})" style="font-size:0.8rem;">✅ Aprobar</button>

                        <button class="btn btn-danger" onclick="rejectEditRequestá('${lobby}', ${rowIdx})" style="font-size:0.8rem;">❌ Rechazar</button>

                    </div>

                </div>

            `;

        });

        html += '</div>';

    }

    

    html += '</div>'; // close seccion 1



    const r_user = (typeof currentUserData !== 'undefined' && currentUserData) ? currentUserData.role : '';

    const canSeePet = (r_user === 'admin' || r_user === 'gerente' || r_user === 'supervisor');



    if (canSeePet) {

        // --- SECCIÓN 2: PETICIONES PENDIENTES ---

        const combinedPeticiones = getCombinedPendingPeticiones();

        

        html += `

            <div style="border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem; display: flex; justify-content: space-between; align-items: center; background: rgba(255,255,255,0.02);">

                <div>

                    <h3 style="color: #fff; font-size: 1rem; font-weight: 700; margin: 0 0 0.2rem 0;">Peticiones pendientes</h3>

                    <div style="color: var(--text-muted); font-size: 0.8rem;">${combinedPeticiones.length} sin resolver</div>

                </div>

                <button class="btn btn-outline-cyan" onclick="document.getElementById('btnAdminPanel').click(); document.getElementById('btnCloseSupervisorEdits').click();" style="display: flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; font-size: 0.85rem; border-radius: 6px; border-color: #f8fafc; color: rgba(6, 182, 212, 0.1); background: transparent; font-weight: 600; border: 1px solid rgba(6, 182, 212, 0.1)">

                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>

                    Ir a Peticiones

                </button>

            </div>

        `;

    }





    list.innerHTML = html;

    

    // Update footer name

    const footerName = document.getElementById('supervisorEditsFooterName');

    if (footerName && typeof currentUserData !== 'undefined' && currentUserData) {

        footerName.textContent = (currentUserData.firstName || '').toUpperCase();

    }

}



window.approveEditRequestá = function(lobby, rowIdx) {

    Swal.fire({

        title: `AAutorizar la edición de Fila #${rowIdx + 1} en LOBBY ${lobby}?`,

        icon: 'questáion',

        showCancelButton: true,

        confirmButtonText: 'Sí',

        cancelButtonText: 'No',

        background: 'var(--modal-bg)',

        color: 'var(--text-main)',

        confirmButtonColor: '#10b981',

        cancelButtonColor: '#6B7280'

    }).then((result) => {

        if (result.isConfirmed) {

            if (typeof db !== 'undefined' && db) {

                const ref = db.ref('sessions/' + (lobby === 'THE GRAND' ? 'THE GRAND V2' : lobby) + '/rows/' + rowIdx);

                // autoLocked: true prevents checkAutoLock from immediately re-locking the row

                ref.update({ editRequested: false, editRequestedBy: '', editRequestedLobby: '', locked: false, autoLocked: true })

                    .then(() => {

                        // If it's the current lobby, update mainData too

                        if (lobby === GLOBAL_LOBBY && mainData[rowIdx]) {

                            mainData[rowIdx].editRequested = false;

                            mainData[rowIdx].editRequestedBy = '';

                            mainData[rowIdx].editRequestedLobby = '';

                            mainData[rowIdx].locked = false;

                            mainData[rowIdx].autoLocked = true;

                            saveRowToFirebase(rowIdx);

                            initTables();

                        }

                    });

            }

        }

    });

};



window.rejectEditRequestá = function(lobby, rowIdx) {

    Swal.fire({

        title: `¿Rechazar la edición de Fila #${rowIdx + 1} en LOBBY ${lobby}? La fila seguirá bloqueada.`,

        icon: 'warning',

        showCancelButton: true,

        confirmButtonText: 'Sí',

        cancelButtonText: 'No',

        background: 'var(--modal-bg)',

        color: 'var(--text-main)',

        confirmButtonColor: '#ef4444',

        cancelButtonColor: '#6B7280'

    }).then((result) => {

        if (result.isConfirmed) {

            if (typeof db !== 'undefined' && db) {

                const ref = db.ref('sessions/' + (lobby === 'THE GRAND' ? 'THE GRAND V2' : lobby) + '/rows/' + rowIdx);

                ref.update({ editRequested: false, editRequestedBy: '', editRequestedLobby: '' })

                    .then(() => {

                        if (lobby === GLOBAL_LOBBY && mainData[rowIdx]) {

                            mainData[rowIdx].editRequested = false;

                            mainData[rowIdx].editRequestedBy = '';

                            mainData[rowIdx].editRequestedLobby = '';

                        }

                        renderSupervisorEditsModal();

                        updateSupervisorBell();

                    })

                    .catch(err => alert('Error al rechazar: ' + err.message));

            }

        }

    });

};



var btnSupervisorBell = document.getElementById('btnSupervisorBell');

if (btnSupervisorBell) {

    btnSupervisorBell.addEventListener('click', () => {

        const modal = document.getElementById('supervisorEditsModal');

        if (modal) {

            renderSupervisorEditsModal();

            modal.style.display = 'flex';

        }

    });

}



var btnCloseSupervisorEdits = document.getElementById('btnCloseSupervisorEdits');

if (btnCloseSupervisorEdits) {

    btnCloseSupervisorEdits.addEventListener('click', () => {

        const modal = document.getElementById('supervisorEditsModal');

        if (modal) modal.style.display = 'none';

    });

}



// Hook into _onAppReady so listeners start after Firebase is ready

var _origOnAppReady = window._onAppReady;

window._onAppReady = function() {

    if (typeof _origOnAppReady === 'function') _origOnAppReady();

    // Small delay so db is initialized first

    setTimeout(initSupervisorBellListeners, 1500);

};

// Also fire if app was already ready

if (window._authReady) {

    setTimeout(initSupervisorBellListeners, 1500);

}











// ✅ FASE 4: Caja Negra (Auditoría)

window.logAuditAction = function(action, details) {

    if (typeof db === 'undefined' || !db || typeof currentUserData === 'undefined' || !currentUserData || !(currentUserData.firstName || currentUserData.name) || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;

    

    const lobby = (typeof GLOBAL_LOBBY !== 'undefined' && GLOBAL_LOBBY === 'THE GRAND') ? 'THE GRAND V2' : (typeof GLOBAL_LOBBY !== 'undefined' ? GLOBAL_LOBBY : 'NIZUC');

    const auditRef = db.ref('sessions/' + lobby + '/audit_logs').push();

    auditRef.set({

        timestamp: firebase.database.ServerValue.TIMESTAMP,

        user: (currentUserData.firstName || currentUserData.name).toUpperCase(),

        role: currentUserData.role || 'unknown',

        action: action,

        details: details

    }).catch(e => console.error("Audit log error:", e));

};



// ✅ FASE 2: Sistema Aúnti-Choques (Candados en Vivo)

function setupLiveLocks() {

    const mainTbody = document.getElementById('mainTableBody');

    if (!mainTbody) return;



    const handleFocus = (e) => {
        const showDebug = (msg) => {
            let dot = document.getElementById('debug-lock');
            if(!dot){ dot = document.createElement('div'); dot.id='debug-lock'; document.body.appendChild(dot); }
            dot.style.cssText = 'position:fixed;bottom:2px;left:2px;background:rgba(0,0,0,0.8);color:white;font-size:10px;z-index:9999;padding:2px;';
            dot.innerText = msg;
            setTimeout(() => dot.remove(), 2000);
        };
        
        if (!db) { showDebug("NO DB"); return; }
        if (typeof currentUserData === 'undefined' || !currentUserData) { showDebug("NO USER"); return; }
        if (!(currentUserData.firstName || currentUserData.name)) { showDebug("NO NAME"); return; }
        if (typeof isHistoricMode !== 'undefined' && isHistoricMode) return;
        const tr = e.target.closest('tr');
        if (!tr) return;
        if (!tr.id || !tr.id.startsWith('row-')) { showDebug("NO TR ID"); return; }
        const idx = parseInt(tr.id.replace('row-', ''), 10);
        if (isNaN(idx)) { showDebug("NAN IDX"); return; }
        
        const lockPath = 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks/' + idx;
        const lockRef = db.ref(lockPath);
        lockRef.set((currentUserData.firstName || currentUserData.name).toUpperCase()).then(() => {
            showDebug("OK GREEN");
        }).catch(err => {
            showDebug("ERR RED");
        });
        lockRef.onDisconnect().remove();
    };

    mainTbody.addEventListener('focus', handleFocus, true);
    mainTbody.addEventListener('touchstart', handleFocus, {passive: true});
    mainTbody.addEventListener('mousedown', handleFocus, {passive: true});
    mainTbody.addEventListener('change', handleFocus, true);

    mainTbody.addEventListener('blur', (e) => {
        if (!db || typeof currentUserData === 'undefined' || !currentUserData || !(currentUserData.firstName || currentUserData.name) || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;
        const tr = e.target.closest('tr');
        if (!tr || !tr.id || !tr.id.startsWith('row-')) return;
        
        if (e.relatedTarget && tr.contains(e.relatedTarget)) return;

        const idx = parseInt(tr.id.replace('row-', ''), 10);
        if (isNaN(idx)) return;
        
        const lockPath = 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks/' + idx;
        const lockRef = db.ref(lockPath);
        lockRef.remove();
        lockRef.onDisconnect().cancel();
    }, true);



    const locksRef = db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks');

    locksRef.on('value', (snap) => {

        const locks = snap.val() || {};

        for (let i = 0; i < MAIN_ROWS; i++) {

            const tr = document.getElementById('row-' + i);

            if (!tr) continue;

            

            const lockUser = locks[i];
            let nameCell = null;
            const selectName = tr.querySelector('.input-name');
            if (selectName) nameCell = selectName.closest('td');
            
            if (lockUser && (typeof currentUserData === 'undefined' || !currentUserData || lockUser !== (currentUserData.firstName || currentUserData.name).toUpperCase())) {
                tr.classList.add('live-locked');
                tr.setAttribute('data-locked-by', lockUser);
                if (nameCell) nameCell.setAttribute('data-locked-by', lockUser);
            } else {
                tr.classList.remove('live-locked');
                tr.removeAttribute('data-locked-by');
                if (nameCell) nameCell.removeAttribute('data-locked-by');
            }

        }

    });

}

