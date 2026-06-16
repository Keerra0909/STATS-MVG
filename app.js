// Constantes
let MAIN_ROWS = 100; // Capacidad inicial, puede crecer dinámicamente
const EARLY_ROWS = 5;

// DOM Elements
const mainTbody = document.getElementById('mainTableBody');
const topRTableBody = document.getElementById('topRightTableBody');
const lobbyTableBody = document.getElementById('lobbyTableBody');

const inputAfectas = document.getElementById('inputAfectas');
const statContactadas = document.getElementById('statContactadas');
const statNoContables = document.getElementById('statNoContables');
const statVentas = document.getElementById('statVentas');
const statCierre = document.getElementById('statCierre');
const inputQuote = document.getElementById('inputQuote');

// THEME LOGIC
const themeToggleBtn = document.getElementById('themeToggleBtn');
let currentTheme = localStorage.getItem('powerline_theme') || 'light';

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if(themeToggleBtn) themeToggleBtn.textContent = '🌙';
    } else {
        document.documentElement.removeAttribute('data-theme');
        if(themeToggleBtn) themeToggleBtn.textContent = '☀️';
    }
}
applyTheme(currentTheme);

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('powerline_theme', currentTheme);
        applyTheme(currentTheme);
    });
}

// VARIABLE GLOBAL DE LOBBY — set after auth+lobby selection
let GLOBAL_LOBBY = localStorage.getItem('powerline_current_lobby') || 'NIZUC';

const urlParams = new URLSearchParams(window.location.search);
const historicDate = urlParams.get('date');
const isHistoricMode = !!historicDate;

let db = null;
let dbRef = null;

// Firebase was already initialized by auth.js; we just grab the instance.
if (typeof firebase !== 'undefined' && firebase.apps.length) {
    db = firebase.database();
    if (isHistoricMode) {
        dbRef = db.ref('historico/' + GLOBAL_LOBBY + '/' + historicDate);
    } else {
        dbRef = db.ref('sessions/' + GLOBAL_LOBBY + '/rows');
    }
}
let windowIsApplyingRemote = false;

// Global Error Logger for Auto-Diagnóstico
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
        exp: false,
        locked: false,
        bb: false
    };
}

let mainData = Array(MAIN_ROWS).fill(null).map(() => createEmptyRow());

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
function _attachFirebaseListeners() {
    // ── Helper: patch one row's DOM from a data object ────────────────────────
    function patchRow(i, row) {
        const tr = mainTbody.querySelector('tr:nth-child(' + (i + 1) + ')');
        if (!tr) return;
        const active = document.activeElement;

        // NOMBRE: always rebuild options so ANY name (ISA, NANCY, etc.) has a matching option
        const selName = tr.querySelector('.input-name');
        if (selName && active !== selName) {
            mainData[i].name = row.name;
            mainData[i].nameEnteredBy = row.nameEnteredBy;
            if (typeof buildNameOptions === 'function') {
                selName.innerHTML = buildNameOptions(row.name);
                selName.title = row.nameEnteredBy ? `Capturado por: ${row.nameEnteredBy}` : '';
            }
        }
        const lblName = tr.querySelector('.entered-by-label-name');
        if (lblName) {
            lblName.textContent = row.nameEnteredBy ? `(por ${row.nameEnteredBy})` : '';
        }

        const selAgency = tr.querySelector('.input-agency');
        if (selAgency && active !== selAgency) {
            mainData[i].agency = row.agency;
            selAgency.innerHTML = buildAgencyOptions(row.agency);
        }

        const selVentas = tr.querySelector('.input-ventas');
        if (selVentas && active !== selVentas) {
            mainData[i].ventas = row.ventas;
            selVentas.value = row.ventas;
        }

        const chkExp = tr.querySelector('.input-exp');
        if (chkExp && active !== chkExp) {
            mainData[i].exp = row.exp;
            chkExp.checked = row.exp;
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
        
        if (row.locked) {
            tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                el.disabled = true;
                if (el.tagName === 'INPUT' || el.tagName === 'SELECT') {
                    el.style.background = 'rgba(255,255,255,0.05)';
                    el.style.border     = '1px solid transparent';
                    el.style.color      = '#9ca3af';
                }
            });
            tr.style.opacity = '0.6';
            const bl = tr.querySelector('.btn-lock');
            if (bl) bl.textContent = '✏️';
        } else {
            tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                el.disabled = false;
                el.style.background = '';
                el.style.border     = '';
                el.style.color      = '';
            });
            tr.style.opacity = '1';
            const bl = tr.querySelector('.btn-lock');
            if (bl) bl.textContent = '💾';
        }
    }

    // ── Render the table immediately (fast) then fill with Firebase data ───────
    initTables();
    calculateAll();
    renderReports();

    if (!dbRef) return; // No Firebase — done

    // ── Wire bottomStats ───────────────────────────────────────────────────────
    if (db) {
        db.ref('sessions/' + GLOBAL_LOBBY + '/bottomStats').on('value', (snap) => {
            if (!snap.exists()) return;
            const s = snap.val();
            if (s.noContables !== undefined) {
                noContables = s.noContables;
                
            }
            if (s.parejasAfectasManual !== undefined && document.activeElement !== inputAfectas) {
                parejasAfectasManual = s.parejasAfectasManual;
                if (inputAfectas) inputAfectas.value = parejasAfectasManual || '';
            }
            calculateAll();
        });
        
        db.ref('sessions/' + GLOBAL_LOBBY + '/links').on('value', (snap) => {
            // Normalize: Firebase can return object or array, always flatten to array
            let arr = snap.val() || [];
            if (!Array.isArray(arr)) arr = Object.values(arr);
            linksData = arr.filter(l => l !== null && l !== undefined);
            calculateAll();
            if (typeof renderLinkList === 'function') renderLinkList();
        });
        
        db.ref('sessions/' + GLOBAL_LOBBY + '/reports').on('value', (snap) => {
            // Normalize: Firebase can return object or array, always flatten to array
            let arr = snap.val() || [];
            if (!Array.isArray(arr)) arr = Object.values(arr);
            reportsData = arr.filter(r => r !== null && r !== undefined);
            renderReports();
            calculateAll();
        });

        db.ref('sessions/' + GLOBAL_LOBBY + '/diamantes').on('value', (snap) => {
            if (windowIsApplyingRemote) return; // skip if we triggered this ourselves
            // Normalize: Firebase can return object or array, always flatten to array
            let arr = snap.val() || [];
            if (!Array.isArray(arr)) arr = Object.values(arr);
            diamantesData = arr.filter(d => d !== null && d !== undefined);
            renderDiamantes();
        });
        
        db.ref('sessions/' + GLOBAL_LOBBY + '/quote').on('value', (snap) => {
            const q = snap.val() || '';
            if (inputQuote && document.activeElement !== inputQuote) {
                inputQuote.value = q;
            }
        });
    }

    // ── Main rows listener: fires on load + every time any user makes a change ─
    dbRef.on('value', (snapshot) => {
        const data = snapshot.val();

        if (!data) {
            // Firebase is empty — seed it and return
            const saved = localStorage.getItem('powerline_current_session_' + GLOBAL_LOBBY);
            if (saved) { try { mainData = JSON.parse(saved); } catch(e) {} }
            sanitizeMainData();
            dbRef.set(mainData);
            return;
        }

        // Merge incoming data and patch any changed rows
        windowIsApplyingRemote = true;
        try {
            for (let i = 0; i < MAIN_ROWS; i++) {
                if (!data[i]) continue;
                // Sanitize
                data[i].name        = data[i].name        || '';
                data[i].nameEnteredBy = data[i].nameEnteredBy || '';
                if (Array.isArray(data[i].rooms)) {
                    // It's already an array
                } else if (typeof data[i].rooms === 'object' && data[i].rooms !== null) {
                    data[i].rooms = Object.values(data[i].rooms);
                } else {
                    data[i].rooms = [''];
                }
                if (data[i].rooms.length === 0) data[i].rooms = [''];
                data[i].agency      = data[i].agency      || '';
                data[i].arpon       = data[i].arpon       || '';
                data[i].arponEnteredBy = data[i].arponEnteredBy || '';
                data[i].arponVentas = data[i].arponVentas ?? 0;
                data[i].ventas      = data[i].ventas      !== undefined ? data[i].ventas : '';
                data[i].exp         = data[i].exp    ?? false;
                data[i].locked      = data[i].locked ?? false;
                data[i].autoLocked  = data[i].autoLocked ?? false;
                data[i].bb          = data[i].bb     ?? false;

                // Always merge into mainData
                // Update the DOM and merge non-focused fields into mainData safely

                // Patch this row's DOM
                patchRow(i, data[i]);
            }
            calculateAll();
        } catch (err) {
            console.error('Firebase sync error:', err);
        } finally {
            windowIsApplyingRemote = false;
        }
    });
}




let saveTimeouts = {};


function checkAutoLock(idx) {
    const row = mainData[idx];
    const isComplete = (row.name !== '' && row.rooms[0] !== '' && row.agency !== '' && row.ventas !== '');
    
    if (!isComplete) {
        row.autoLocked = false;
    } else if (!row.autoLocked && !row.locked) {
        row.locked = true;
        row.autoLocked = true;
        
        // Regla para EXP. C y # habitación
        if (row.exp) {
            const hasSpecialRoom = row.rooms.some(r => {
                if (r === null || r === undefined) return false;
                const str = String(r).trim();
                return str.startsWith('0') || str.length === 3;
            });
            if (hasSpecialRoom) {
                alert('¿El HUÉSPED ENTREGÓ LLAVE DE CARRITO?');
            }
        }
        
        // Actualizar la vista (DOM)
        const btnLock = document.querySelector(`.btn-lock[data-index="${idx}"]`);
        if (btnLock) {
            btnLock.textContent = '✏️';
            btnLock.title = 'Editar';
            const tr = btnLock.closest('tr');
            if (tr) {
                tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                    el.disabled = true;
                    el.style.opacity = '0.6';
                });
            }
        }
    }
}

function saveRowToFirebase(idx) {
    if (windowIsApplyingRemote) return;
    
    checkAutoLock(idx);
    
    if (db) {
        if (saveTimeouts[idx]) clearTimeout(saveTimeouts[idx]);
        saveTimeouts[idx] = setTimeout(() => {
            const rowRef = isHistoricMode 
                ? db.ref('historico/' + GLOBAL_LOBBY + '/' + historicDate + '/' + idx)
                : db.ref('sessions/' + GLOBAL_LOBBY + '/rows/' + idx);
                
            rowRef.set(mainData[idx]).catch(err => {
                alert("🔥 FATAL SYNC ERROR (Row " + (parseInt(idx)+1) + "): " + err.message + "\nPor favor envíale una foto de este error al desarrollador.");
                console.error("Firebase Sync Error on Row", idx, err);
            });
            delete saveTimeouts[idx];
        }, 300);
    }
}

let noContables = 0;
let parejasAfectasManual = 0;
let linksData = [];
let reportsData = [];
let diamantesData = [];

function saveBottomStatsToFirebase() {
    if (windowIsApplyingRemote) return;
    if (db) {
        db.ref('sessions/' + GLOBAL_LOBBY + '/bottomStats').set({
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
            db.ref('sessions/' + GLOBAL_LOBBY + '/quote').set(e.target.value);
        }
    });
}

function saveLinksToFirebase() {
    if (db && !windowIsApplyingRemote) {
        db.ref('sessions/' + GLOBAL_LOBBY + '/links').set(linksData)
            .catch(err => console.error('[Firebase] Error saving links:', err));
    }
}

function saveReportsToFirebase() {
    if (db && !windowIsApplyingRemote) {
        db.ref('sessions/' + GLOBAL_LOBBY + '/reports').set(reportsData)
            .catch(err => console.error('[Firebase] Error saving reports:', err));
    }
}

window.deleteDiamante = function(index) {
    if (confirm('¿Eliminar este diamante?')) {
        diamantesData.splice(index, 1);
        renderDiamantes(); // Immediate local update
        saveDiamantesToFirebase(); // Sync to Firebase
    }
};

function saveDiamantesToFirebase() {
    if (db && !windowIsApplyingRemote) {
        db.ref('sessions/' + GLOBAL_LOBBY + '/diamantes').set(diamantesData)
            .catch(err => console.error('[Firebase] Error saving diamantes:', err));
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

    let exportHTML = `<table style="width:100%;border-collapse:collapse;color:white;font-size:0.85rem;">
        <thead>
            <tr>
                <th style="color:#9ca3af;text-align:left;padding:0.3rem 0.5rem;border-bottom:1px solid #374151;">#</th>
                <th style="color:#9ca3af;text-align:left;padding:0.3rem 0.5rem;border-bottom:1px solid #374151;">ROOM</th>
                <th style="color:#9ca3af;text-align:left;padding:0.3rem 0.5rem;border-bottom:1px solid #374151;">SALIDA</th>
            </tr>
        </thead><tbody>`;

    if (diamantesData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#6b7280;padding:1rem;">Sin diamantes registrados</td></tr>';
        exportHTML += `<tr><td colspan="3" style="text-align:center;color:#6b7280;padding:0.5rem;">-</td></tr>`;
    } else {
        sorted.forEach((d, displayIndex) => {
            const originalIndex = diamantesData.indexOf(d);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${displayIndex + 1}</td>
                <td style="font-weight:bold;color:#a855f7;">${d.room}</td>
                <td style="color:#e5e7eb;">${d.time}</td>
                <td><button class="btn-delete" onclick="deleteDiamante(${originalIndex})" style="background:transparent;border:none;cursor:pointer;font-size:1rem;padding:0.2rem 0.4rem;">❌</button></td>
            `;
            tbody.appendChild(tr);

            exportHTML += `<tr style="border-top:1px solid #374151;">
                <td style="padding:0.4rem 0.5rem;">${displayIndex + 1}</td>
                <td style="font-weight:bold;color:#a855f7;padding:0.4rem 0.5rem;">${d.room}</td>
                <td style="color:#e5e7eb;padding:0.4rem 0.5rem;">${d.time}</td>
            </tr>`;
        });
    }

    exportHTML += `</tbody></table>`;
    if (exportTbody) exportTbody.innerHTML = exportHTML;
}

// ── 10-minute departure reminder (checks every 60 seconds) ───────────────────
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
        if (diff <= 10 && diff > 0) {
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
    mainData[idx].rooms = Array.from(inputs).map(inp => inp.value.trim());
    if (mainData[idx].rooms.length === 0) mainData[idx].rooms = [''];
}

function buildAgencyOptions(selectedValue) {
    const groups = {
        'AGENCIAS': [
            'AIR TRANSAT', 'BODA', 'BOOKING', 'CLASSIC VACATION', 'COSTCO', 
            'DELTA', 'EXPEDIA', 'GRUPO', 'HOTELBEDS', 'PRICE TRAVEL', 
            'SUNWING', 'WESJET'
        ],
        'CERTS': ['MVG SALA'],
        'HOTEL': ['CALLCENTER', 'RESERVHOTEL', 'WEB'],
        'INVITADOS': ['GODM', 'GOM', 'GORM', 'GOVM', 'PALACE PREMIER'],
        'OPERADORAS': ['AZABACHE', 'CORONADO']
    };
    const specialAgencies = ['FREE SHOT', 'TO EU', 'SALTO', 'BENEFICIARIO'];

    // Collect all standard agencies to check for custom ones
    const allStandard = [...specialAgencies];
    for (let g in groups) {
        allStandard.push(...groups[g]);
    }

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

    html += `<option disabled>──────────</option>`;
    
    // Special agencies at the bottom
    specialAgencies.forEach(ag => {
        html += `<option value="${ag}" ${selectedValue === ag ? 'selected' : ''}>${ag}</option>`;
    });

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
    if (val && val !== '' && val !== myName) {
        mainData[idx][field + 'EnteredBy'] = myName;
    } else {
        mainData[idx][field + 'EnteredBy'] = '';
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
            list.innerHTML = '<p style="color:#9ca3af;text-align:center;">No hay usuarios registrados aún.</p>';
            return;
        }

        Object.values(users)
            .sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''))
            .forEach(u => {
                const name = (u.firstName || '').toUpperCase();
                if (!name) return;
                const btn = document.createElement('button');
                btn.className = 'user-picker-btn';
                btn.textContent = name;
                btn.addEventListener('click', () => {
                    // CERRAR EL MODAL INMEDIATAMENTE
                    modal.classList.add('hidden');

                    mainData[rowIdx][field] = name;
                    trackEnteredBy(rowIdx, field);
                    
                    // Manually update the DOM to reflect the new selection immediately
                    const tbody = document.getElementById('mainTableBody');
                    if (tbody && tbody.children[rowIdx]) {
                        const tr = tbody.children[rowIdx];
                        const sel = tr.querySelector(field === 'name' ? '.input-name' : '.input-arpon');
                        if (sel && typeof buildNameOptions === 'function') {
                            sel.innerHTML = buildNameOptions(name);
                            sel.value = name;
                            sel.blur(); // Quitar foco para no interferir con patchRow
                            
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
                        if (field === 'name' && typeof renderNameSelects === 'function') renderNameSelects();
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

function initTables() {
    mainTbody.innerHTML = ''; // Limpiar la tabla antes de renderizar para evitar duplicados
    // Main Table
    for(let i = 0; i < MAIN_ROWS; i++) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="checkbox" class="input-exp" data-index="${i}" ${mainData[i].exp ? 'checked' : ''}></td>
            <td><input type="checkbox" class="input-bb" data-index="${i}" ${mainData[i].bb ? 'checked' : ''}></td>
            <td class="row-index">${i + 1}</td>
            <td>
                <select class="input-name" data-index="${i}">${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].name) : '<option value="">-</option>'}</select>
                <div class="entered-by-label-name" style="font-size:0.6rem; color:#9ca3af; text-align:center; height:10px; margin-top:2px;">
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
                        <button class="btn-remove-room" data-index="${i}" title="Quitar cuarto">-</button>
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
                        
                        <div class="entered-by-label-arpon" style="font-size:0.6rem; color:#9ca3af; text-align:center; height:10px; width:100%;">
                            ${mainData[i].arponEnteredBy ? `(por ${mainData[i].arponEnteredBy})` : ''}
                        </div>
                    </div>
                </div>
            </td>
            <td>
                <button class="btn-lock" data-index="${i}">${mainData[i].locked ? '✏️' : '💾'}</button>
            </td>
        `;
        mainTbody.appendChild(tr);
    }

    // Event Listeners
    document.querySelectorAll('.input-name').forEach(select => {
        let previousValue = select.value;
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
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
            }
            
            previousValue = mainData[idx].name;
            saveRowToFirebase(idx);
            calculateAll();
            if (typeof renderNameSelects === 'function') renderNameSelects();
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
                saveRowToFirebase(idx);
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

    document.querySelectorAll('.input-agency').forEach(select => {
        let previousAgencyValue = select.value;
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;
            if (val === 'OTHER') {
                const customAgency = prompt('Escribe el nombre de la agencia:');
                if (customAgency && customAgency.trim() !== '') {
                    mainData[idx].agency = customAgency.trim().toUpperCase();
                } else {
                    mainData[idx].agency = previousAgencyValue;
                    e.target.value = previousAgencyValue;
                    return;
                }
            } else {
                mainData[idx].agency = val;
            }
            previousAgencyValue = mainData[idx].agency;
            saveRowToFirebase(idx);
            calculateAll();
            e.target.innerHTML = buildAgencyOptions(mainData[idx].agency);
        });
    });

        document.querySelectorAll('.select-arpon-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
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
                mainData[idx].arponVentas = parseInt(val);
            }
            saveRowToFirebase(idx);
            calculateAll();
        });
    });

    document.querySelectorAll('.input-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].ventas = e.target.value === "" ? "" : parseInt(e.target.value);
            saveRowToFirebase(idx);
            calculateAll();
        });
    });

    document.querySelectorAll('.input-exp').forEach(chk => {
        chk.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].exp = e.target.checked;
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

    

    document.querySelectorAll('.btn-lock').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = e.target.getAttribute('data-index');
            const wasLocked = mainData[idx].locked;
            mainData[idx].locked = !wasLocked;
            
            // Si lo bloquean, revisar la regla de EXP. C y # de habitación
            if (!wasLocked && mainData[idx].locked) {
                if (mainData[idx].exp) {
                    const hasSpecialRoom = mainData[idx].rooms.some(r => {
                        if (r === null || r === undefined) return false;
                        const str = String(r).trim();
                        return str.startsWith('0') || str.length === 3;
                    });
                    if (hasSpecialRoom) {
                        alert('¿El HUÉSPED ENTREGÓ LLAVE DE CARRITO?');
                    }
                }
            }

            // Si lo desbloquean a mano, le ponemos la bandera para que no se vuelva a auto-bloquear solo
            if (!mainData[idx].locked) {
                mainData[idx].autoLocked = true;
            }
            
            const isLocked = mainData[idx].locked;
            
            const rowInputs = e.target.closest('tr').querySelectorAll('input, select, button:not(.btn-lock)');
            rowInputs.forEach(input => {
                input.disabled = isLocked;
                input.style.opacity = isLocked ? '0.6' : '1';
            });
            
            e.target.textContent = isLocked ? '✏️' : '💾';
            e.target.title = isLocked ? 'Editar' : 'Guardar';
            
            saveRowToFirebase(idx);
        });
    });
}

// Variables Globales de Exportación
let GLOBAL_REP_MAP = {};
let GLOBAL_AGENCY_MAP = {};

// Motor de Cálculo Principal
function calculateAll() {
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
        
        if (!lobbyMap[name]) lobbyMap[name] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0 };
        if (!agencyMap[agency]) agencyMap[agency] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0 };

        const isFreeShot = (row.agency === 'FREE SHOT' || row.agency === 'BENEFICIARIO' || row.agency === 'TO EU');
        const isSalto = (row.agency === 'SALTO');
        
        const isArpon = (row.arpon !== '' || row.arponVentas > 0);
        const hasSale = (row.ventas > 0 || row.arponVentas > 0);

        const countsAsShot = (!isFreeShot && !isSalto) || (isFreeShot && hasSale);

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
            rowIndexCell.innerHTML = `${idx + 1} <span style="color:red; font-size: 0.8rem">❌</span>`;
        }

        if (row.ventas > 0) {
            totalVentas += row.ventas;
            lobbyMap[name].ventas += row.ventas;
            agencyMap[agency].ventas += row.ventas;
            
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
                    enteredBy: row.nameEnteredBy || ''
                });
            }
        }

        if (isArpon && row.arponVentas > 0) {
            totalVentas += row.arponVentas;
            const arponName = row.arpon || "PENDIENTE...";

            if (!lobbyMap[arponName]) {
                lobbyMap[arponName] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, isArpon: true };
            }

            lobbyMap[arponName].ventas += row.arponVentas;
            lobbyMap[arponName].arpon += row.arponVentas; 
            
            agencyMap[agency].ventas += row.arponVentas;
            agencyMap[agency].arpon += row.arponVentas;
            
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
                    enteredBy: row.arponEnteredBy || ''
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
        if (link.amount > 1) {
            lobbyMap[link.name].ads += (link.amount - 1);
        }

        for (let v = 0; v < link.amount; v++) {
            const isAds = (v > 0);
            topRRows.push({
                name: link.name,
                isAds: isAds,
                isArpon: false,
                exp: false,
                isLink: true
            });
        }
    });

    // AUTO-CALCULATE noContables = count of reports with reason that are NOT COLGADOS, EARLIES, or LATE CHECKOUT
    const contables = ['COLGADOS', 'EARLIES DE MAÑANA', 'EARLIES HOY', 'LATE CHECKOUT'];
    noContables = reportsData.filter(r => r && r.reason && !contables.includes(r.reason)).length;
    if (statNoContables) statNoContables.textContent = noContables || '0';

    renderTopRightTable(topRRows);
    renderLobbyTable(lobbyMap);
    renderStats(totalContactadas, totalVentas);
    saveBottomStatsToFirebase();
    // Auto-Save a LocalStorage especifico para el lobby
    localStorage.setItem('powerline_current_session_' + GLOBAL_LOBBY, JSON.stringify(mainData));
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
            
            tr.innerHTML = `
                <td class="row-index">${i + 1}</td>
                <td style="font-weight:600; color:var(--primary); line-height:1.2;">${row.name}</td>
                <td>${adsCheck}</td>
                <td>${linkCheck}</td>
                <td>${expCheck}</td>
                <td>${arponCheck}</td>
            `;
        } else {
            tr.innerHTML = `
                <td class="row-index">${i + 1}</td>
                <td></td><td></td><td></td><td></td><td></td>
            `;
        }
        topRTableBody.appendChild(tr);
    }
}

function renderLobbyTable(lobbyMap) {
    lobbyTableBody.innerHTML = '';
    const sellers = Object.keys(lobbyMap);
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
            `;
        } else {
            tr.innerHTML = `
                <td class="row-index">${i + 1}</td>
                <td></td><td></td><td></td><td></td><td></td>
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

const linkModal = document.getElementById('linkModal');
const valLinkQty = document.getElementById('valLinkQty');
const inputLinkName = document.getElementById('inputLinkName');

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
        item.style.cssText = 'display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.05); padding:0.4rem 0.6rem; border-radius:6px;';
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

document.getElementById('btnOpenLinkModal').addEventListener('click', () => {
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
                        const opt = document.createElement('option');
                        opt.value = name;
                        opt.textContent = name;
                        inputLinkName.appendChild(opt);
                    });
            }
        });
    } catch(e) {
        // Firebase unavailable — leave the dropdown empty
    }
    inputLinkName.focus();
});

document.getElementById('btnCancelLink').addEventListener('click', () => linkModal.classList.add('hidden'));

document.getElementById('btnSaveLink').addEventListener('click', () => {
    let name = (inputLinkName.value || '').trim().toUpperCase();
    const qty = parseInt(valLinkQty.value) || 1;
    if (name) {
        const existingIdx = linksData.findIndex(l => l.name === name);
        if (existingIdx !== -1) {
            linksData[existingIdx].amount += qty;
        } else {
            linksData.push({ name: name, amount: qty });
        }
        saveLinksToFirebase();
        calculateAll();
        renderLinkList();
        
        // Reset inputs
        inputLinkName.value = '';
        valLinkQty.value = '1';
    }
});

const reportModal = document.getElementById('reportModal');
const inputReportRoom = document.getElementById('inputReportRoom');
const selectReportReason = document.getElementById('selectReportReason');

document.getElementById('btnOpenReportModal').addEventListener('click', () => {
    inputReportRoom.value = '';
    selectReportReason.value = '';
    reportModal.classList.remove('hidden');
    inputReportRoom.focus();
});

document.getElementById('btnCancelReport').addEventListener('click', () => reportModal.classList.add('hidden'));

document.getElementById('btnSaveReport').addEventListener('click', () => {
    let room = inputReportRoom.value.trim().toUpperCase();
    let reason = selectReportReason.value;
    if (room && reason) {
        reportsData.push({ room: room, reason: reason });
        saveReportsToFirebase();
        reportModal.classList.add('hidden');
        renderReports();
        calculateAll(); // update NO CONTABLES immediately
    }
});

// DIAMANTE MODAL LOGIC
const diamanteModal = document.getElementById('diamanteModal');
const diamanteRoom = document.getElementById('diamanteRoom');
const diamanteTime = document.getElementById('diamanteTime');

document.getElementById('btnOpenDiamanteModal').addEventListener('click', () => {
    diamanteRoom.value = '';
    diamanteTime.value = '';
    diamanteModal.classList.remove('hidden');
    diamanteRoom.focus();
});

document.getElementById('btnCancelDiamante').addEventListener('click', () => diamanteModal.classList.add('hidden'));

document.getElementById('btnSaveDiamante').addEventListener('click', () => {
    let room = diamanteRoom.value.trim();
    let time = diamanteTime.value;
    if (room && time) {
        diamantesData.push({ room: room, time: time, reminded: false });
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

    if (reportsData.length === 0) return;

    const LEFT_ORDER = ['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'REPETIDA', 'SOCIO'];
    const RIGHT_ORDER = ['COLGADOS', 'EARLIES DE MAÑANA', 'EARLIES HOY', 'LATE CHECKOUT'];

        const groups = {};
    [...LEFT_ORDER, ...RIGHT_ORDER].forEach(r => groups[r] = []);

        reportsData.forEach((rep, idx) => {
        if (!rep) return;
        if (rep.reason && rep.reason.startsWith('EARLIES DE MA')) {
            rep.reason = 'EARLIES DE MAÑANA';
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
            const headerTr = document.createElement('tr');
            headerTr.innerHTML = `<td colspan="4" style="background:rgba(59,130,246,0.12); color:var(--primary); font-weight:bold; font-size:0.75rem; letter-spacing:1px; padding:0.3rem 0.5rem; border-top:1px solid rgba(59,130,246,0.3);">${reason} (${items.length})</td>`;
            tbody.appendChild(headerTr);

            items.forEach(rep => {
                const tr = document.createElement('tr');
                const delBtn = `<button class="btn-remove-room" onclick="deleteReport(${rep.originalIdx})" title="Eliminar" style="width:24px;height:24px;font-size:1rem;font-weight:bold;">❌</button>`;

                let actionCell = '';

                if (reason === 'EARLIES DE MAÑANA') {
                    let contactInfo = '';
                    if (rep.contactedBy) {
                        contactInfo = `<span style="color:#10b981;font-size:0.75rem;font-weight:bold;">✅ ${rep.contactedBy}</span>`;
                    } else {
                        contactInfo = `<button class="user-picker-btn" onclick="openUserPickerForReport(${rep.originalIdx})" style="padding:2px 8px;font-size:0.75rem;width:auto;border-radius:4px;" title="Seleccionar vendedor">🧑 Vendedor</button>`;
                    }

                    actionCell = `
                        <div style="display:flex; flex-direction:column; gap:4px; align-items:center;">
                            <div style="display:flex; align-items:center; gap:6px;">
                                ${contactInfo}
                                ${delBtn}
                            </div>
                            <select onchange="updateReportField(${rep.originalIdx}, 'respuesta', this.value)" style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-size:0.75rem;padding:2px;">
                                <option value="">- Contestó? -</option>
                                <option value="SI" ${rep.respuesta === 'SI' ? 'selected' : ''}>Sí contestó</option>
                                <option value="NO" ${rep.respuesta === 'NO' ? 'selected' : ''}>No contestó</option>
                            </select>
                            ${rep.respuesta === 'SI' ? `
                                <div style="display:flex; gap:4px; align-items:center;">
                                    <select onchange="updateReportField(${rep.originalIdx}, 'horaBajar', this.value)" style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-weight:bold;padding:2px 4px;font-size:0.75rem;cursor:pointer;" title="Hora en que bajarán">
                                        <option value="" ${!rep.horaBajar ? 'selected' : ''}>--:--</option>
                                        <option value="7:00 AM" ${rep.horaBajar === '7:00 AM' ? 'selected' : ''}>7:00 AM</option>
                                        <option value="7:30 AM" ${rep.horaBajar === '7:30 AM' ? 'selected' : ''}>7:30 AM</option>
                                        <option value="8:00 AM" ${rep.horaBajar === '8:00 AM' ? 'selected' : ''}>8:00 AM</option>
                                        <option value="8:30 AM" ${rep.horaBajar === '8:30 AM' ? 'selected' : ''}>8:30 AM</option>
                                        <option value="9:00 AM" ${rep.horaBajar === '9:00 AM' ? 'selected' : ''}>9:00 AM</option>
                                        <option value="9:30 AM" ${rep.horaBajar === '9:30 AM' ? 'selected' : ''}>9:30 AM</option>
                                        <option value="10:00 AM" ${rep.horaBajar === '10:00 AM' ? 'selected' : ''}>10:00 AM</option>
                                        <option value="10:30 AM" ${rep.horaBajar === '10:30 AM' ? 'selected' : ''}>10:30 AM</option>
                                        <option value="11:00 AM" ${rep.horaBajar === '11:00 AM' ? 'selected' : ''}>11:00 AM</option>
                                        <option value="11:30 AM" ${rep.horaBajar === '11:30 AM' ? 'selected' : ''}>11:30 AM</option>
                                        <option value="12:00 PM" ${rep.horaBajar === '12:00 PM' ? 'selected' : ''}>12:00 PM</option>
                                        <option value="12:30 PM" ${rep.horaBajar === '12:30 PM' ? 'selected' : ''}>12:30 PM</option>
                                        <option value="1:00 PM" ${rep.horaBajar === '1:00 PM' ? 'selected' : ''}>1:00 PM</option>
                                        <option value="1:30 PM" ${rep.horaBajar === '1:30 PM' ? 'selected' : ''}>1:30 PM</option>
                                        <option value="2:00 PM" ${rep.horaBajar === '2:00 PM' ? 'selected' : ''}>2:00 PM</option>
                                    </select>
                                    <label style="font-size:0.7rem; display:flex; align-items:center; gap:2px; color:#9ca3af; cursor:pointer;" title="Bajaron y fueron Pitchadas">
                                        <input type="checkbox" ${rep.pitchada ? 'checked' : ''} onchange="updateReportField(${rep.originalIdx}, 'pitchada', this.checked)"> Pitch
                                    </label>
                                </div>
                            ` : ''}
                        </div>
                    `;
                } else if (reason === 'LATE CHECKOUT') {
                    const timeVal = rep.checkoutTime || '';
                    actionCell = `
                        <div style="display:flex;align-items:center;gap:4px;justify-content:center;">
                            <select onchange="saveCheckoutTime(${rep.originalIdx}, this.value)"
                                style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-weight:bold;padding:2px 4px;font-size:0.8rem;cursor:pointer;"
                                title="Hora de salida del cliente">
                                <option value="" ${timeVal === '' ? 'selected' : ''}>-</option>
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
                            ${delBtn}
                        </div>`;
                } else {
                    actionCell = delBtn;
                }

                tr.innerHTML = `
                    <td class="row-index">${rowNum++}</td>
                    <td style="font-weight:bold; color:var(--primary)">${rep.room}</td>
                    <td>${rep.reason}</td>
                    <td>${actionCell}</td>
                `;
                tbody.appendChild(tr);
            });
        });
    };

    renderTable(LEFT_ORDER, tbodyLeft);
    renderTable(RIGHT_ORDER, tbodyRight);
}

window.deleteReport = function(idx) {
    reportsData.splice(idx, 1);
    saveReportsToFirebase();
    renderReports();
    calculateAll();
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

    firebase.database().ref('users').once('value').then(snap => {
        loading.style.display = 'none';
        const users = snap.val();
        if (!users) {
            list.innerHTML = '<p style="color:#9ca3af;text-align:center;">No hay usuarios registrados.</p>';
            return;
        }
        Object.values(users)
            .sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''))
            .forEach(u => {
                const name = (u.firstName || '').toUpperCase();
                if (!name) return;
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
    }).catch(() => {
        loading.style.display = 'none';
        list.innerHTML = '<p style="color:#ef4444;text-align:center;">Error cargando usuarios.</p>';
    });

    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.add('hidden'); });
};

window.saveCheckoutTime = function(repIdx, time) {
    reportsData[repIdx].checkoutTime = time;
    saveReportsToFirebase();
    renderReports();
};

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

// Listener de Conexión de Firebase
const connectionStatus = document.getElementById('connectionStatus');
const connectionText = connectionStatus.querySelector('.status-text');

firebase.database().ref('.info/connected').on('value', (snap) => {
    if (snap.val() === true) {
        connectionStatus.classList.remove('offline');
        connectionStatus.classList.add('online');
        connectionText.textContent = "Conectado";
    } else {
        connectionStatus.classList.remove('online');
        connectionStatus.classList.add('offline');
        connectionText.textContent = "Sin Conexión (Offline)";
    }
});

function initDate() {
    const dateDisplay = document.getElementById('currentDateDisplay');
    if(dateDisplay) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const today = new Date();
        let dateString = today.toLocaleDateString('es-MX', options);
        dateString = dateString.charAt(0).toUpperCase() + dateString.slice(1);
        dateDisplay.textContent = dateString;
    }
}

// Botón Panel de Control (Acceso Restringido)
const btnAdminPanel = document.getElementById('btnAdminPanel');
if (btnAdminPanel) {
    btnAdminPanel.addEventListener('click', () => {
        document.getElementById('panelSelectionModal').style.display = 'flex';
    });
}

const btnClosePanelModal = document.getElementById('btnClosePanelModal');
if (btnClosePanelModal) {
    btnClosePanelModal.addEventListener('click', () => {
        document.getElementById('panelSelectionModal').style.display = 'none';
    });
}

const btnSelectSupervisores = document.getElementById('btnSelectSupervisores');
if (btnSelectSupervisores) {
    btnSelectSupervisores.addEventListener('click', () => {
        let pin = prompt("🔒 ACCESO RESTRINGIDO A SUPERVISORES.\n\nPor favor ingresa el código de acceso:");
        if (pin === "1234") {
            window.location.href = "historico.html";
        } else if (pin !== null) {
            alert("❌ Código incorrecto. Acceso denegado.");
        }
    });
}

const btnSelectVendedores = document.getElementById('btnSelectVendedores');
if (btnSelectVendedores) {
    btnSelectVendedores.addEventListener('click', () => {
        window.location.href = "vendedores.html";
    });
}

// Botón Empezar Nuevo Día
const btnNewDay = document.getElementById('btnNewDay');

// Botón Agregar Fila Manual
const btnAddMainRow = document.getElementById('btnAddMainRow');
if (btnAddMainRow) {
    btnAddMainRow.addEventListener('click', () => {
        MAIN_ROWS++;
        mainData.push({
            name: '',
            rooms: [''],
            agency: '',
            arpon: '',
            arponVentas: 0,
            ventas: "",
            exp: false,
            locked: false,
            bb: false
        });
        initTables(); // Renderizar y re-adjuntar listeners
        calculateAll(); // Refrescar stats
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); // Scroll automático hacia abajo
    });
}

if (btnNewDay) {
    btnNewDay.addEventListener('click', () => {
        let inputConfirm = document.getElementById('inputConfirmDone');
        
        // Two-step verification logic: reveal input first
        if (inputConfirm && inputConfirm.style.display === 'none') {
            inputConfirm.style.display = 'inline-block';
            inputConfirm.focus();
            btnNewDay.textContent = 'Confirmar Borrado';
            return; // Esperar al segundo click
        }

        let pwd = inputConfirm ? inputConfirm.value.trim().toUpperCase() : '';
        
        if (pwd === "DONE") {
            if (isHistoricMode) {
                alert("❌ No puedes finalizar un día estando en Modo Histórico.");
                return;
            }

            const todayStr = new Date().toISOString().split('T')[0];
            const currentLobby = GLOBAL_LOBBY;
            
            // La captura se genera AHORA (en vivo), pero el guardado y borrado
            // solo ocurre si el usuario presiona "Cerrar e Iniciar Nuevo Día".
            
            const wModal = document.getElementById('whatsappModal');
            if(wModal) {
                wModal.style.display = 'flex';
                document.getElementById('loadingCapture').style.display = 'block';
                document.getElementById('whatsappPreviewImg').style.display = 'none';
                document.getElementById('btnDownloadImage').style.display = 'none';

                setTimeout(() => {
                    // Populate the export container
                    document.getElementById('export-lobby').textContent = GLOBAL_LOBBY;
                    document.getElementById('export-date').textContent = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
                                        
                    
                    if (document.getElementById('export-afectas')) document.getElementById('export-afectas').textContent = document.getElementById('inputAfectas') ? document.getElementById('inputAfectas').value : '0';
                    if (document.getElementById('export-contactadas')) document.getElementById('export-contactadas').textContent = document.getElementById('statContactadas') ? document.getElementById('statContactadas').textContent : '0';
                    if (document.getElementById('export-nocontables')) document.getElementById('export-nocontables').textContent = document.getElementById('statNoContables') ? document.getElementById('statNoContables').textContent : '0';
                    if (document.getElementById('export-ventas')) document.getElementById('export-ventas').textContent = document.getElementById('statVentas') ? document.getElementById('statVentas').textContent : '0';
                    if (document.getElementById('export-cierre')) document.getElementById('export-cierre').textContent = document.getElementById('statCierre') ? document.getElementById('statCierre').textContent : '0.00%';
                    
                    // Clone tables
                    
                    document.getElementById('export-lobby-stats').innerHTML = '';
                    const lTable = document.getElementById('lobbyTable');
                    if (lTable) document.getElementById('export-lobby-stats').appendChild(lTable.cloneNode(true));
                    
                    document.getElementById('export-reportadas').innerHTML = '';
                    const rTable = document.querySelector('.reports-section table');
                    if (rTable) document.getElementById('export-reportadas').appendChild(rTable.cloneNode(true));
                    
                    const exportContainer = document.getElementById('export-container');
                    exportContainer.parentElement.style.opacity = '1';
                    exportContainer.parentElement.style.zIndex = '9999'; // Traer al frente rápido
                    
                    html2canvas(exportContainer, { scale: 2, backgroundColor: "#0f172a" }).then(canvas => {
                        exportContainer.parentElement.style.opacity = '0.01';
                        exportContainer.parentElement.style.zIndex = '-100';
                        
                        let imgData = canvas.toDataURL("image/png");
                        document.getElementById('whatsappPreviewImg').src = imgData;
                        document.getElementById('whatsappPreviewImg').style.display = 'block';
                        document.getElementById('loadingCapture').style.display = 'none';
                        document.getElementById('btnDownloadImage').style.display = 'flex';

                        document.getElementById('btnDownloadImage').onclick = () => {
                            let a = document.createElement('a');
                            a.href = imgData;
                            a.download = `Reporte_${GLOBAL_LOBBY}_${todayStr}.png`;
                            a.click();
                        };
                    });
                }, 500);

                                document.getElementById('btnCloseWhatsapp').onclick = () => {
                    // SAVE TO FIREBASE HISTORY AND WIPE LIVE
                    if (typeof firebase !== 'undefined' && db) {
                        // --- ARCHIVE everything to historico ---
                        db.ref('historico/' + currentLobby + '/' + todayStr).set(mainData)
                            .catch(err => console.error('[Firebase] Error archiving mainData:', err));
                        db.ref('historico_links/' + currentLobby + '/' + todayStr).set(linksData)
                            .catch(err => console.error('[Firebase] Error archiving links:', err));
                        db.ref('historico_reports/' + currentLobby + '/' + todayStr).set(reportsData)
                            .catch(err => console.error('[Firebase] Error archiving reports:', err));
                        db.ref('historico_diamantes/' + currentLobby + '/' + todayStr).set(diamantesData)
                            .catch(err => console.error('[Firebase] Error archiving diamantes:', err));
                        db.ref('historico_stats/' + currentLobby + '/' + todayStr).set({
                            noContables: noContables,
                            parejasAfectasManual: parejasAfectasManual
                        }).catch(err => console.error('[Firebase] Error archiving stats:', err));
                        
                        // --- WIPE live session ---
                        let emptyData = Array(MAIN_ROWS).fill(null).map(() => ({
                            name: '',
                            rooms: [''],
                            agency: '',
                            arpon: '',
                            arponVentas: 0,
                            ventas: "",
                            exp: false,
                            locked: false,
                            bb: false
                        }));
                        db.ref('sessions/' + currentLobby + '/rows').set(emptyData)
                            .catch(err => console.error('[Firebase] Error wiping rows:', err));
                        db.ref('sessions/' + currentLobby + '/links').remove()
                            .catch(err => console.error('[Firebase] Error wiping links:', err));
                        db.ref('sessions/' + currentLobby + '/reports').remove()
                            .catch(err => console.error('[Firebase] Error wiping reports:', err));
                        db.ref('sessions/' + currentLobby + '/diamantes').remove()
                            .catch(err => console.error('[Firebase] Error wiping diamantes:', err));
                        db.ref('sessions/' + currentLobby + '/quote').remove()
                            .catch(err => console.error('[Firebase] Error wiping quote:', err));
                        db.ref('sessions/' + currentLobby + '/bottomStats').set({
                            noContables: 0,
                            parejasAfectasManual: 0
                        }).catch(err => console.error('[Firebase] Error wiping bottomStats:', err));
                    }
                    
                    alert("✅ Día archivado en el Histórico de Supervisores correctamente. La sesión en vivo se ha limpiado.");
                    location.reload();
                };

                const btnCancelWhatsapp = document.getElementById('btnCancelWhatsapp');
                if (btnCancelWhatsapp) {
                    btnCancelWhatsapp.onclick = () => {
                        wModal.style.display = 'none';
                        if (inputConfirm) {
                            inputConfirm.value = '';
                            inputConfirm.style.display = 'none';
                        }
                        btnNewDay.textContent = 'Finalizar Día';
                    };
                }
            }
        } else {
            alert("❌ Debes escribir la palabra DONE en el cuadro de texto junto al botón para confirmar.");
        }
    });
}

// GUARDAR PROGRESO
const btnGuardarProgreso = document.getElementById('btnGuardarProgreso');
if (btnGuardarProgreso) {
    btnGuardarProgreso.addEventListener('click', () => {
        let lockedCount = 0;
        for (let i = 0; i < MAIN_ROWS; i++) {
            const row = mainData[i];
            const isComplete = (row.name !== '' && row.rooms[0] !== '' && row.agency !== '' && row.ventas !== '');
            if (isComplete && !row.locked) {
                row.locked = true;
                row.autoLocked = true;
                
                // Regla para EXP. C y # habitación (igual que al auto-bloquear/bloquear manual)
                if (row.exp) {
                    const hasSpecialRoom = row.rooms.some(r => {
                        if (r === null || r === undefined) return false;
                        const str = String(r).trim();
                        return str.startsWith('0') || str.length === 3;
                    });
                    if (hasSpecialRoom) {
                        alert('Fila ' + (i+1) + ': ¿El HUÉSPED ENTREGÓ LLAVE DE CARRITO?');
                    }
                }

                saveRowToFirebase(i);
                
                const tr = document.querySelector("#mainTableBody tr:nth-child(" + (i + 1) + ")");
                if (tr) {
                    tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                        el.disabled = true;
                        el.style.opacity = '0.6';
                    });
                    const btnLock = tr.querySelector('.btn-lock');
                    if (btnLock) {
                        btnLock.textContent = '✏️';
                        btnLock.title = 'Editar';
                    }
                }
                lockedCount++;
            }
        }

        if (lockedCount > 0) {
            alert(`¡Se guardaron y bloquearon ${lockedCount} fila(s) pendiente(s)!`);
        } else {
            alert('Todo está al día. No hay filas pendientes de bloquear.');
        }
    });
}


// ---- App startup — called by auth.js once login + lobby are both done ----
window._onAppReady = function() {
    GLOBAL_LOBBY = localStorage.getItem('powerline_current_lobby') || 'NIZUC';

    initDate();

    if (typeof firebase !== 'undefined' && firebase.apps.length) {
        db = firebase.database();
        if (isHistoricMode) {
            dbRef = db.ref('historico/' + GLOBAL_LOBBY + '/' + historicDate);
        } else {
            dbRef = db.ref('sessions/' + GLOBAL_LOBBY + '/rows');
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
// EXPORT LOGIC — PDF (jsPDF + AutoTable) & EXCEL (SheetJS)
// ============================================================

function buildExportRows() {
    // Rebuild lobbyMap same as calculateAll but just for export
    const map = {};
    const linksMap = {};

    // Count links per person
    linksData.forEach(l => {
        if (l && l.name) {
            linksMap[l.name] = (linksMap[l.name] || 0) + (l.amount || 1);
        }
    });

    mainData.forEach(row => {
        if (!row.name) return;
        const isFreeShot = ['FREE SHOT', 'BENEFICIARIO', 'TO EU'].includes(row.agency);
        const isSalto = (row.agency === 'SALTO');
        const hasSale = (row.ventas > 0 || row.arponVentas > 0);
        const countsAsShot = (!isFreeShot && !isSalto) || (isFreeShot && hasSale);

        const name = row.name;
        if (!map[name]) map[name] = { name, shots: 0, ventas: 0, ads: 0, exp: 0, arpon: 0 };

        const multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;
        if (countsAsShot) map[name].shots += multiplier;

        if (row.ventas > 0) {
            map[name].ventas += row.ventas;
            if (row.ventas > 1) map[name].ads += (row.ventas - 1);
            if (row.exp) map[name].exp += row.ventas;
        }

        // Arpon owner
        if (row.arponVentas > 0) {
            const arponName = row.arpon || 'PENDIENTE';
            if (!map[arponName]) map[arponName] = { name: arponName, shots: 0, ventas: 0, ads: 0, exp: 0, arpon: 0 };
            map[arponName].arpon += row.arponVentas;
            map[arponName].ventas += row.arponVentas;
        }
    });

    // Merge link counts
    Object.keys(linksMap).forEach(n => {
        if (!map[n]) map[n] = { name: n, shots: 0, ventas: 0, ads: 0, exp: 0, arpon: 0 };
        map[n].ads = (map[n].ads || 0) + linksMap[n];
    });

    // Sort by ventas desc, then shots desc
    const rows = Object.values(map).filter(r => r.shots > 0 || r.ventas > 0);
    rows.sort((a, b) => b.ventas - a.ventas || b.shots - a.shots);

    // Add cierre
    rows.forEach(r => {
        r.cierre = r.shots > 0 ? ((r.ventas / r.shots) * 100).toFixed(1) + '%' : '0.0%';
        r.cierreNum = r.shots > 0 ? (r.ventas / r.shots) * 100 : 0;
    });

    return rows;
}

function getColorByCierre(pct) {
    if (pct >= 25) return { bg: '#166534', fg: '#bbf7d0' }; // green
    if (pct >= 15) return { bg: '#713f12', fg: '#fef08a' }; // yellow
    return { bg: '#7f1d1d', fg: '#fecaca' };                 // red
}

// ── PDF Export ────────────────────────────────────────────────
document.getElementById('btnExportPDF').addEventListener('click', () => {
    if (typeof window.jspdf === 'undefined') {
        alert('jsPDF no cargó todavía, intenta en unos segundos.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    const today = new Date();
    const dateStr = today.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const rows = buildExportRows();

    // Header
    doc.setFillColor(15, 23, 42); // dark bg
    doc.rect(0, 0, 297, 297, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text('POWERLINE MVG', 148.5, 16, { align: 'center' });

    doc.setFontSize(10);
    doc.setTextColor(156, 163, 175);
    doc.text(GLOBAL_LOBBY + '  ·  ' + dateStr, 148.5, 23, { align: 'center' });

    // Stats summary bar
    const totalShots = rows.reduce((a, r) => a + r.shots, 0);
    const totalVtas = rows.reduce((a, r) => a + r.ventas, 0);
    const totalCierre = totalShots > 0 ? ((totalVtas / totalShots) * 100).toFixed(1) : '0.0';

    const summaryY = 28;
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(14, summaryY, 269, 12, 3, 3, 'F');
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(`SHOTS: ${totalShots}    VENTAS: ${totalVtas}    % CIERRE: ${totalCierre}%    PERSONAS: ${rows.length}`, 148.5, summaryY + 8, { align: 'center' });

    // Table
    const tableRows = rows.map((r, i) => [
        i + 1,
        r.name.toUpperCase(),
        r.shots,
        r.ventas,
        r.cierre,
        r.ads || '-',
        r.exp || '-',
        r.arpon || '-'
    ]);

    // Totals row
    tableRows.push([
        '—',
        'TOTALES',
        rows.reduce((a, r) => a + r.shots, 0),
        rows.reduce((a, r) => a + r.ventas, 0),
        totalCierre + '%',
        rows.reduce((a, r) => a + (r.ads || 0), 0) || '-',
        rows.reduce((a, r) => a + (r.exp || 0), 0) || '-',
        rows.reduce((a, r) => a + (r.arpon || 0), 0) || '-'
    ]);

    doc.autoTable({
        startY: summaryY + 16,
        head: [['#', 'VENDEDOR', 'SHOTS', 'VENTAS', '% CIERRE', 'ADS', 'EXP.C', 'ARPÓN']],
        body: tableRows,
        theme: 'grid',
        styles: {
            fillColor: [15, 23, 42],
            textColor: [226, 232, 240],
            fontSize: 9,
            cellPadding: 3,
            font: 'helvetica',
            lineColor: [51, 65, 85],
            lineWidth: 0.3
        },
        headStyles: {
            fillColor: [30, 58, 138],
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            fontSize: 9,
            halign: 'center'
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 10 },
            1: { halign: 'left', cellWidth: 55 },
            2: { halign: 'center' },
            3: { halign: 'center' },
            4: { halign: 'center' },
            5: { halign: 'center' },
            6: { halign: 'center' },
            7: { halign: 'center' }
        },
        didParseCell: (data) => {
            // Color the % CIERRE column
            if (data.column.index === 4 && data.section === 'body') {
                const raw = rows[data.row.index];
                if (raw) {
                    const col = getColorByCierre(raw.cierreNum);
                    data.cell.styles.fillColor = hexToRgb(col.bg);
                    data.cell.styles.textColor = hexToRgb(col.fg);
                    data.cell.styles.fontStyle = 'bold';
                }
            }
            // Last row (totals) gets a special style
            if (data.row.index === tableRows.length - 1 && data.section === 'body') {
                data.cell.styles.fillColor = [30, 41, 59];
                data.cell.styles.textColor = [255, 255, 255];
                data.cell.styles.fontStyle = 'bold';
            }
        },
        alternateRowStyles: { fillColor: [22, 33, 54] }
    });

    doc.save(`Reporte_${GLOBAL_LOBBY}_${today.toISOString().slice(0,10)}.pdf`);
});

// ── Excel Export ──────────────────────────────────────────────
document.getElementById('btnExportExcel').addEventListener('click', () => {
    if (typeof XLSX === 'undefined') {
        alert('SheetJS no cargó todavía, intenta en unos segundos.');
        return;
    }

    const today = new Date();
    const rows = buildExportRows();

    // Build worksheet data
    const wsData = [
        ['POWERLINE MVG — ' + GLOBAL_LOBBY],
        [today.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })],
        [],
        ['#', 'VENDEDOR', 'SHOTS', 'VENTAS', '% CIERRE', 'ADS', 'EXP.C', 'ARPÓN']
    ];

    rows.forEach((r, i) => {
        wsData.push([
            i + 1,
            r.name.toUpperCase(),
            r.shots,
            r.ventas,
            r.cierreNum / 100,  // as decimal for Excel %
            r.ads || 0,
            r.exp || 0,
            r.arpon || 0
        ]);
    });

    // Totals row
    const totalShots = rows.reduce((a, r) => a + r.shots, 0);
    const totalVtas = rows.reduce((a, r) => a + r.ventas, 0);
    wsData.push([
        '',
        'TOTALES',
        totalShots,
        totalVtas,
        totalShots > 0 ? totalVtas / totalShots : 0,
        rows.reduce((a, r) => a + (r.ads || 0), 0),
        rows.reduce((a, r) => a + (r.exp || 0), 0),
        rows.reduce((a, r) => a + (r.arpon || 0), 0)
    ]);

    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Column widths
    ws['!cols'] = [
        { wch: 4 }, { wch: 28 }, { wch: 8 }, { wch: 8 },
        { wch: 12 }, { wch: 8 }, { wch: 8 }, { wch: 8 }
    ];

    // Format % column (E5 onwards)
    for (let rowIdx = 4; rowIdx < wsData.length; rowIdx++) {
        const cellAddr = XLSX.utils.encode_cell({ r: rowIdx, c: 4 });
        if (ws[cellAddr]) {
            ws[cellAddr].z = '0.0%';
            ws[cellAddr].t = 'n';
        }
    }

    // Merge title row
    ws['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 7 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, GLOBAL_LOBBY);

    // Also add a raw data sheet
    const rawData = [['NOMBRE', 'ROOM', 'AGENCY', 'VENTAS', 'ARPON', 'ARPON_VENTAS', 'EXP', 'BB', 'LOCKED']];
    mainData.forEach(r => {
        if (r.name) {
            rawData.push([r.name, (r.rooms||[]).join(','), r.agency, r.ventas||0, r.arpon||'', r.arponVentas||0, r.exp?'SI':'NO', r.bb?'SI':'NO', r.locked?'SI':'NO']);
        }
    });
    const wsRaw = XLSX.utils.aoa_to_sheet(rawData);
    wsRaw['!cols'] = [{ wch: 20 }, { wch: 12 }, { wch: 18 }, { wch: 8 }, { wch: 15 }, { wch: 14 }, { wch: 6 }, { wch: 6 }, { wch: 8 }];
    XLSX.utils.book_append_sheet(wb, wsRaw, 'Datos Crudos');

    XLSX.writeFile(wb, `Reporte_${GLOBAL_LOBBY}_${today.toISOString().slice(0,10)}.xlsx`);
});

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return [r, g, b];
}