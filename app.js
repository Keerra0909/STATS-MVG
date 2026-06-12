// Constantes
let MAIN_ROWS = 100; // Capacidad inicial, puede crecer dinámicamente
const EARLY_ROWS = 5;

// DOM Elements
const mainTbody = document.getElementById('mainTableBody');
const topRTableBody = document.getElementById('topRightTableBody');
const lobbyTableBody = document.getElementById('lobbyTableBody');

const inputAfectas = document.getElementById('inputAfectas');
const statContactadas = document.getElementById('statContactadas');
const inputNoContables = document.getElementById('inputNoContables');
const statVentas = document.getElementById('statVentas');
const statCierre = document.getElementById('statCierre');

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

// VARIABLE GLOBAL DE LOBBY
let GLOBAL_LOBBY = localStorage.getItem('powerline_current_lobby') || "NIZUC";

// Auto-Save: Cargar datos guardados si existen, sino crear array vacío
// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48",
  authDomain: "powerline-mvg.firebaseapp.com",
  projectId: "powerline-mvg",
  storageBucket: "powerline-mvg.firebasestorage.app",
  messagingSenderId: "198261500020",
  appId: "1:198261500020:web:3d4086db3c54bf7fbc0921",
  databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"
};

const urlParams = new URLSearchParams(window.location.search);
const historicDate = urlParams.get('date');
const isHistoricMode = !!historicDate;

let db = null;
let dbRef = null;

if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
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
        rooms: [''],
        agency: '',
        arpon: '',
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
            mainData[i].rooms = mainData[i].rooms || [''];
            mainData[i].agency = mainData[i].agency || '';
            mainData[i].arpon = mainData[i].arpon || '';
            mainData[i].arponVentas = mainData[i].arponVentas || 0;
            mainData[i].ventas = mainData[i].ventas !== undefined ? mainData[i].ventas : "";
            mainData[i].exp = mainData[i].exp || false;
            mainData[i].locked = mainData[i].locked || false;
            mainData[i].bb = mainData[i].bb || false;
        }
    }
}

// Listen for remote changes
if (dbRef) {
dbRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (data) {
        windowIsApplyingRemote = true;
        let needsCalculate = false;
        
        try {
            for (let i = 0; i < MAIN_ROWS; i++) {
            if (data[i]) {
                // Firebase strips empty arrays and false values, so we restore defaults
                data[i].name = data[i].name || '';
                data[i].rooms = data[i].rooms || [''];
                data[i].agency = data[i].agency || '';
                data[i].arpon = data[i].arpon || '';
                data[i].arponVentas = data[i].arponVentas ?? 0;
                data[i].ventas = data[i].ventas !== undefined ? data[i].ventas : "";
                data[i].exp = data[i].exp ?? false;
                data[i].locked = data[i].locked ?? false;
                data[i].bb = data[i].bb ?? false;
                
                // Limpiar los 0 viejos de Firebase en las filas vacías
                if (data[i].name === '' && data[i].ventas === 0) {
                    data[i].ventas = "";
                    // Forzamos la actualización silenciosa a Firebase
                    if (db && !windowIsApplyingRemote) {
                        db.ref('sessions/' + GLOBAL_LOBBY + '/rows/' + i + '/ventas').set("");
                    }
                }
                
                if (JSON.stringify(data[i]) !== JSON.stringify(mainData[i])) {

                mainData[i] = data[i];
                needsCalculate = true;
                
                // Update DOM for this row safely
                const tr = document.querySelector("#mainTableBody tr:nth-child(" + (i + 1) + ")");
                if (tr) {
                    const inpName = tr.querySelector('.input-name');
                    if (inpName && document.activeElement !== inpName) inpName.value = data[i].name;
                    
                    const selAgency = tr.querySelector('.input-agency');
                    if (selAgency && document.activeElement !== selAgency) selAgency.value = data[i].agency;
                    
                    const selVentas = tr.querySelector('.input-ventas');
                    if (selVentas && document.activeElement !== selVentas) selVentas.value = data[i].ventas;
                    
                    const chkExp = tr.querySelector('.input-exp');
                    if (chkExp && document.activeElement !== chkExp) chkExp.checked = data[i].exp;
                    
                    const chkBb = tr.querySelector('.input-bb');
                    if (chkBb && document.activeElement !== chkBb) chkBb.checked = data[i].bb;
                    
                    const inpArpon = tr.querySelector('.input-arpon');
                    if (inpArpon && document.activeElement !== inpArpon) inpArpon.value = data[i].arpon;
                    
                    const arponVal = tr.querySelector('.arpon-stepper-val');
                    if (arponVal) arponVal.textContent = data[i].arponVentas || 1;
                    
                    // Sincronizar visibilidad del arpón
                    const btnArpon = tr.querySelector('.btn-arpon');
                    const arponInputs = tr.querySelector('.arpon-inputs');
                    if (data[i].arponVentas > 0 || data[i].arpon !== '') {
                        if (btnArpon) btnArpon.classList.add('hidden');
                        if (arponInputs) arponInputs.classList.remove('hidden');
                    } else {
                        if (btnArpon) btnArpon.classList.remove('hidden');
                        if (arponInputs) arponInputs.classList.add('hidden');
                    }
                    
                    // Re-render rooms for this row safely
                    const roomContainer = tr.querySelector('.room-inputs-container');
                    // Check if any room input is currently focused
                    let isRoomFocused = false;
                    if (roomContainer) {
                        roomContainer.querySelectorAll('.input-room').forEach(r => {
                            if (document.activeElement === r) isRoomFocused = true;
                        });
                        
                        if (!isRoomFocused) {
                            roomContainer.innerHTML = data[i].rooms.length > 0 ? 
                                data[i].rooms.map(r => "<input type='text' inputmode='numeric' pattern='[0-9]*' class='input-room' data-index='" + i + "' value='" + r + "'>").join('') : 
                                "<input type='text' inputmode='numeric' pattern='[0-9]*' class='input-room' data-index='" + i + "' value=''>";
                            
                            roomContainer.querySelectorAll('.input-room').forEach(input => {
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
                        }
                    }
                    
                    // Lock state
                    if (data[i].locked) {
                        tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                            el.disabled = true;
                            if(el.tagName === 'INPUT' || el.tagName === 'SELECT') {
                                el.style.background = 'rgba(255,255,255,0.05)';
                                el.style.border = '1px solid transparent';
                                el.style.color = '#9ca3af';
                            }
                        });
                        tr.style.opacity = '0.6';
                        tr.querySelector('.btn-lock').textContent = '✏️';
                    } else {
                        tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                            el.disabled = false;
                            el.style.background = '';
                            el.style.border = '';
                            el.style.color = '';
                        });
                        tr.style.opacity = '1';
                        tr.querySelector('.btn-lock').textContent = '💾';
                    }
                }
            }
            }
        }
        
        if (needsCalculate) {
            calculateAll();
        }
    } catch (err) {
        console.error("Error updating from Firebase:", err);
    } finally {
        windowIsApplyingRemote = false;
    }
    
    // Escuchar bottomStats
    if (db) {
        db.ref('sessions/' + GLOBAL_LOBBY + '/bottomStats').on('value', (snap) => {
            if (snap.exists()) {
                const stats = snap.val();
                
                windowIsApplyingRemote = true;
                
                if (stats.noContables !== undefined && document.activeElement !== inputNoContables) {
                    noContables = stats.noContables;
                    if (inputNoContables) inputNoContables.value = noContables === 0 ? '' : noContables;
                }
                
                if (stats.parejasAfectasManual !== undefined && document.activeElement !== inputAfectas) {
                    parejasAfectasManual = stats.parejasAfectasManual;
                    if (inputAfectas) inputAfectas.value = parejasAfectasManual === 0 ? '' : parejasAfectasManual;
                }
                windowIsApplyingRemote = false;
                calculateAll();
                if (typeof renderNameSelects === 'function') renderNameSelects();
            }
        });
    }
    } else {
        // If Firebase is completely empty, initialize it with the local fallback OR the default empty data
        let savedSession = localStorage.getItem('powerline_current_session_' + GLOBAL_LOBBY);
        if (savedSession) {
            mainData = JSON.parse(savedSession);
        }
        sanitizeMainData();
        dbRef.set(mainData);
    }
});
} else {
    // FALLBACK IF FIREBASE IS BLOCKED
    let savedSession = localStorage.getItem('powerline_current_session_' + GLOBAL_LOBBY);
    if (savedSession) {
        mainData = JSON.parse(savedSession);
    }
    sanitizeMainData();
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
            if (isHistoricMode) {
                db.ref('historico/' + GLOBAL_LOBBY + '/' + historicDate + '/' + idx).set(mainData[idx]);
            } else {
                db.ref('sessions/' + GLOBAL_LOBBY + '/rows/' + idx).set(mainData[idx]);
            }
            delete saveTimeouts[idx];
        }, 300);
    }
}

let noContables = 0;
let parejasAfectasManual = 0;
let linksData = [];
let reportsData = [];

// Inicialización de la Tabla Izquierda
function updateRoomData(idx, container) {
    const inputs = container.querySelectorAll('.input-room');
    mainData[idx].rooms = Array.from(inputs).map(inp => inp.value.trim());
    if (mainData[idx].rooms.length === 0) mainData[idx].rooms = [''];
}

function initTables() {
    mainTbody.innerHTML = ''; // Limpiar la tabla antes de renderizar para evitar duplicados
    // Main Table
    for(let i = 0; i < MAIN_ROWS; i++) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><input type="checkbox" class="input-exp" data-index="${i}" ${mainData[i].exp ? 'checked' : ''}></td>
            <td><input type="checkbox" class="input-bb" data-index="${i}" ${mainData[i].bb ? 'checked' : ''}></td>
            <td><input type="checkbox"></td>
            <td class="row-index">${i + 1}</td>
            <td><select class="input-name" data-index="${i}">${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].name) : '<option value="">-</option>'}</select></td>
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
                    <option value="" ${mainData[i].agency === '' ? 'selected' : ''}>-</option>
                    <option value="AIR TRANSAT" ${mainData[i].agency === 'AIR TRANSAT' ? 'selected' : ''}>AIR TRANSAT</option>
                    <option value="BENEFICIARIO" ${mainData[i].agency === 'BENEFICIARIO' ? 'selected' : ''}>BENEFICIARIO</option>
                    <option value="BODA" ${mainData[i].agency === 'BODA' ? 'selected' : ''}>BODA</option>
                    <option value="BOOKING" ${mainData[i].agency === 'BOOKING' ? 'selected' : ''}>BOOKING</option>
                    <option value="CALLCENTER" ${mainData[i].agency === 'CALLCENTER' ? 'selected' : ''}>CALLCENTER</option>
                    <option value="CLASSIC VACATION" ${mainData[i].agency === 'CLASSIC VACATION' ? 'selected' : ''}>CLASSIC VACATION</option>
                    <option value="COSTCO" ${mainData[i].agency === 'COSTCO' ? 'selected' : ''}>COSTCO</option>
                    <option value="DELTA" ${mainData[i].agency === 'DELTA' ? 'selected' : ''}>DELTA</option>
                    <option value="EXPEDIA" ${mainData[i].agency === 'EXPEDIA' ? 'selected' : ''}>EXPEDIA</option>
                    <option value="GOM" ${mainData[i].agency === 'GOM' ? 'selected' : ''}>GOM</option>
                    <option value="GRUPO" ${mainData[i].agency === 'GRUPO' ? 'selected' : ''}>GRUPO</option>
                    <option value="HOTELBEDS" ${mainData[i].agency === 'HOTELBEDS' ? 'selected' : ''}>HOTELBEDS</option>
                    <option value="MVG SALA" ${mainData[i].agency === 'MVG SALA' ? 'selected' : ''}>MVG SALA</option>
                    <option value="PALACE PREMIER" ${mainData[i].agency === 'PALACE PREMIER' ? 'selected' : ''}>PALACE PREMIER</option>
                    <option value="PRICE TRAVEL" ${mainData[i].agency === 'PRICE TRAVEL' ? 'selected' : ''}>PRICE TRAVEL</option>
                    <option value="SUNWING" ${mainData[i].agency === 'SUNWING' ? 'selected' : ''}>SUNWING</option>
                    <option value="WEB" ${mainData[i].agency === 'WEB' ? 'selected' : ''}>WEB</option>
                    <option value="WESJET" ${mainData[i].agency === 'WESJET' ? 'selected' : ''}>WESJET</option>
                    <option value="OTHER" ${mainData[i].agency === 'OTHER' ? 'selected' : ''}>OTHER ...</option>
                    <option value="FREE SHOT" ${mainData[i].agency === 'FREE SHOT' ? 'selected' : ''}>FREE SHOT</option>
                    <option value="TO EU" ${mainData[i].agency === 'TO EU' ? 'selected' : ''}>TO EU</option>
                    <option value="SALTO" ${mainData[i].agency === 'SALTO' ? 'selected' : ''}>SALTO</option>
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
                        <input type="text" class="input-arpon" value="${mainData[i].arpon}">
                        <select class="select-arpon-ventas" data-index="${i}" title="Ventas del Arponero" ${mainData[i].locked ? 'disabled' : ''}>
                            <option value="">-</option>
                            ${Array.from({length: 19}, (_, k) => `<option value="${k}" ${mainData[i].arponVentas === k ? 'selected' : ''}>${k}</option>`).join('')}
                        </select>
                        <button class="btn-cancel-arpon" title="Cancelar Arpón">×</button>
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
            
            if (val === '__ADD__') {
                const newCw = prompt('Ingresa el primer nombre del nuevo Coworker:');
                if (newCw && newCw.trim() !== '') {
                    if (typeof addCoworker === 'function') addCoworker(newCw);
                    mainData[idx].name = newCw.trim().toUpperCase();
                } else {
                    e.target.value = previousValue; // revertir
                    return;
                }
            } else if (val === '__MANAGE__') {
                if (typeof openManageNamesModal === 'function') openManageNamesModal();
                e.target.value = previousValue; // revertir selección
                return;
            } else {
                mainData[idx].name = val;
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
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].agency = e.target.value;
            saveRowToFirebase(idx);
            calculateAll();
        });
    });

    document.querySelectorAll('.select-arpon-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].arponVentas = e.target.value === "" ? 0 : parseInt(e.target.value);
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

    document.querySelectorAll('.input-arpon').forEach(input => {
        input.addEventListener('input', (e) => {
            const idx = e.target.closest('.arpon-inputs').getAttribute('data-index');
            mainData[idx].arpon = e.target.value.trim().toUpperCase();
            saveRowToFirebase(idx);
            calculateAll();
        });
        
        input.addEventListener('blur', (e) => {
            let val = e.target.value.trim();
            if (val) {
                val = val.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
                e.target.value = val;
            }
            const idx = e.target.closest('.arpon-inputs').getAttribute('data-index');
            mainData[idx].arpon = e.target.value.trim().toUpperCase();
            saveRowToFirebase(idx);
            calculateAll();
        });
        input.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') e.target.blur();
        });
    });

    document.querySelectorAll('.btn-cancel-arpon').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const cell = e.target.closest('.arpon-cell');
            const inputsContainer = cell.querySelector('.arpon-inputs');
            const arponBtn = cell.querySelector('.btn-arpon');
            const nameInput = inputsContainer.querySelector('.input-arpon');
            const idx = inputsContainer.getAttribute('data-index');
            
            inputsContainer.classList.add('hidden');
            arponBtn.classList.remove('hidden');
            
            nameInput.value = '';
            inputsContainer.querySelector('.select-arpon-ventas').value = "";
            
            mainData[idx].arpon = '';
            mainData[idx].arponVentas = 0;
            saveRowToFirebase(idx);
            calculateAll();
        });
    });

    document.querySelectorAll('.btn-lock').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].locked = !mainData[idx].locked;
            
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

    let noContables = 0;
    let parejasAfectasManual = 0;

    function saveBottomStatsToFirebase() {
        if (windowIsApplyingRemote) return;
        if (db) {
            db.ref('sessions/' + GLOBAL_LOBBY + '/bottomStats').set({
                noContables: noContables,
                parejasAfectasManual: parejasAfectasManual
            });
        }
    }

    if (inputNoContables) {
        inputNoContables.addEventListener('input', (e) => {
            noContables = parseInt(e.target.value) || 0;
            saveBottomStatsToFirebase();
            calculateAll();
        });
    }

    if (inputAfectas) {
        inputAfectas.addEventListener('input', (e) => {
            parejasAfectasManual = parseInt(e.target.value) || 0;
            saveBottomStatsToFirebase();
            calculateAll();
        });
    }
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
                    exp: row.exp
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
                    exp: row.exp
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

    renderTopRightTable(topRRows);
    renderLobbyTable(lobbyMap);
    renderStats(totalContactadas, totalVentas);
    // Auto-Save a LocalStorage especifico para el lobby
    localStorage.setItem('powerline_current_session_' + GLOBAL_LOBBY, JSON.stringify(mainData));
}

function renderTopRightTable(rows) {
    topRTableBody.innerHTML = '';
    const maxRows = Math.max(50, rows.length);
    for (let i = 0; i < maxRows; i++) {
        const row = rows[i];
        const tr = document.createElement('tr');
        if (row) {
            let arponCheck = row.isArpon ? "checked disabled" : "disabled";
            let linkCheck = row.isLink ? "checked disabled" : "disabled"; /* Ya no es clickeable */
            let deleteBtn = row.isLink ? `<button class="btn-cancel-arpon" onclick="removeLinkUnit('${row.name}')" style="font-size:0.8rem; float:right; margin-top:2px;" title="Borrar 1 Link">✖</button>` : '';
            
            tr.innerHTML = `
                <td class="row-index">${i + 1}</td>
                <td style="font-weight:600; color:var(--primary)">${row.name} ${deleteBtn}</td>
                <td><input type="checkbox" ${row.isAds ? 'checked disabled' : 'disabled'}></td>
                <td><input type="checkbox" ${linkCheck}></td>
                <td><input type="checkbox" ${row.exp ? 'checked disabled' : 'disabled'}></td>
                <td><input type="checkbox" ${arponCheck}></td>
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
    const maxRows = Math.max(15, sellers.length);
    
    for (let i = 0; i < maxRows; i++) {
        const sellerName = sellers[i];
        const tr = document.createElement('tr');
        
        if (sellerName) {
            const data = lobbyMap[sellerName];
            let arponHtml = data.isArpon ? '<input type="checkbox" checked disabled>' : '<input type="checkbox" disabled>'; /* Ya no es clickeable */
            tr.innerHTML = `
                <td class="row-index">${i + 1}</td>
                <td style="font-weight:bold">${sellerName}</td>
                <td>${data.shots}</td>
                <td>${data.ventas}</td>
                <td>${data.ads}</td>
                <td>${arponHtml}</td>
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
const inputLinkName = document.getElementById('inputLinkName');
const valLinkQty = document.getElementById('valLinkQty');
let currentLinkQty = 1;

document.getElementById('btnOpenLinkModal').addEventListener('click', () => {
    inputLinkName.value = '';
    currentLinkQty = 1;
    valLinkQty.textContent = currentLinkQty;
    linkModal.classList.remove('hidden');
    inputLinkName.focus();
});

document.getElementById('btnCancelLink').addEventListener('click', () => linkModal.classList.add('hidden'));

document.getElementById('btnLinkPlus').addEventListener('click', () => {
    currentLinkQty++;
    valLinkQty.textContent = currentLinkQty;
});

document.getElementById('btnLinkMinus').addEventListener('click', () => {
    if(currentLinkQty > 1) {
        currentLinkQty--;
        valLinkQty.textContent = currentLinkQty;
    }
});

document.getElementById('btnSaveLink').addEventListener('click', () => {
    let name = inputLinkName.value.trim().toUpperCase();
    if (name) {
        linksData.push({ name: name, amount: currentLinkQty });
        linkModal.classList.add('hidden');
        calculateAll();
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
        reportModal.classList.add('hidden');
        renderReports();
    }
});

function renderReports() {
    const tbody = document.getElementById('reportsTableBody');
    tbody.innerHTML = '';
    reportsData.forEach((rep, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="row-index">${idx + 1}</td>
            <td style="font-weight:bold; color:var(--primary)">${rep.room}</td>
            <td>${rep.reason}</td>
            <td><button class="btn-cancel-arpon" onclick="deleteReport(${idx})" title="Eliminar Reporte">✖</button></td>
        `;
        tbody.appendChild(tr);
    });
}

window.deleteReport = function(idx) {
    reportsData.splice(idx, 1);
    renderReports();
};

window.removeLinkUnit = function(name) {
    let linkIdx = linksData.findIndex(l => l.name === name);
    if (linkIdx > -1) {
        linksData[linkIdx].amount--;
        if (linksData[linkIdx].amount <= 0) {
            linksData.splice(linkIdx, 1);
        }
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
        let pin = prompt("🔒 ACCESO RESTRINGIDO A SUPERVISORES.\n\nPor favor ingresa el código de acceso:");
        if (pin === "1234") {
            window.location.href = "historico.html";
        } else if (pin !== null) {
            alert("❌ Código incorrecto. Acceso denegado.");
        }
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
            
            // SAVE TO FIREBASE HISTORY AND WIPE LIVE
            if (typeof firebase !== 'undefined' && db) {
                db.ref('historico/' + currentLobby + '/' + todayStr).set(mainData);
                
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
                db.ref('sessions/' + currentLobby + '/rows').set(emptyData);
            }
            
            const wModal = document.getElementById('whatsappModal');
            if(wModal) {
                wModal.style.display = 'flex';
                document.getElementById('loadingCapture').style.display = 'block';
                document.getElementById('whatsappPreviewImg').style.display = 'none';
                document.getElementById('btnDownloadImage').style.display = 'none';

                setTimeout(() => {
                    // Hide headers temporarily for a clean screenshot of the whole dark grid
                    const headerEl = document.querySelector('.header');
                    const controlsEl = document.querySelector('.controls-section');
                    if(headerEl) headerEl.style.display = 'none';
                    if(controlsEl) controlsEl.style.display = 'none';
                    
                    html2canvas(document.querySelector('.powerline-content'), { scale: 1.5, backgroundColor: "#0f172a" }).then(canvas => {
                        // Restore headers
                        if(headerEl) headerEl.style.display = 'flex';
                        if(controlsEl) controlsEl.style.display = 'flex';
                        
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
                    alert("✅ Día archivado en el Histórico de Supervisores correctamente. La sesión en vivo se ha limpiado.");
                    location.reload();
                };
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
        alert('¡La información se está respaldando en la base de datos de forma automática e instantánea!');
    });
}


// Inicialización de Bienvenida
const welcomeModal = document.getElementById('welcomeModal');
const lobbyBadge = document.getElementById('lobbyBadge');
const btnLobbySelects = document.querySelectorAll('.btn-lobby-select');

// Ocultar modal si ya hay un lobby elegido en esta sesión
if (localStorage.getItem('powerline_current_lobby') && welcomeModal) {
    welcomeModal.style.display = 'none';
    if (lobbyBadge) {
        lobbyBadge.innerHTML = `<span>📍 LOBBY ${GLOBAL_LOBBY}</span> <span style="font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 4px; margin-left: 5px;">Cambiar</span>`;
        lobbyBadge.style.display = 'inline-flex';
        if(GLOBAL_LOBBY === 'NIZUC') lobbyBadge.style.background = 'var(--primary)';
        if(GLOBAL_LOBBY === 'SUNRISE') lobbyBadge.style.background = '#8b5cf6';
        if(GLOBAL_LOBBY === 'THE GRAND') lobbyBadge.style.background = '#ec4899';
        lobbyBadge.style.color = 'white';
        lobbyBadge.style.border = 'none';
        
        // Mostrar también el estado de conexión
        if (connectionStatus) connectionStatus.style.display = 'flex';
    }
}

const btnCancelLobby = document.getElementById('btnCancelLobby');
if (btnCancelLobby) {
    btnCancelLobby.addEventListener('click', () => {
        welcomeModal.style.display = 'none';
    });
}

const btnAdminPanelWelcome = document.getElementById('btnAdminPanelWelcome');
if (btnAdminPanelWelcome) {
    btnAdminPanelWelcome.addEventListener('click', () => {
        let pin = prompt("🔒 ACCESO RESTRINGIDO A SUPERVISORES.\n\nPor favor ingresa el código de acceso:");
        if (pin === "1234") {
            window.location.href = "historico.html";
        } else if (pin !== null) {
            alert("❌ Código incorrecto. Acceso denegado.");
        }
    });
}

// Si el vendedor se equivocó, le pica al letrero para volver a elegir
if (lobbyBadge && welcomeModal) {
    lobbyBadge.addEventListener('click', () => {
        let confirmChange = confirm("Vas a cambiar de Lobby.\n\nCada Lobby tiene sus propios datos guardados por separado. ¿Deseas continuar?");
        if (confirmChange) {
            btnCancelLobby.style.display = 'block'; // Mostrar botón de cancelar porque ya tenían un lobby
            welcomeModal.style.display = 'flex';
        }
    });
}

if (welcomeModal) {
    btnLobbySelects.forEach(btn => {
        btn.addEventListener('click', (e) => {
            GLOBAL_LOBBY = e.target.getAttribute('data-lobby');
            localStorage.setItem('powerline_current_lobby', GLOBAL_LOBBY);
            
            // Recargar la página para cargar los datos del nuevo lobby elegido
            location.reload();
        });
    });
}

// Start
initDate();
initTables();
calculateAll();
renderReports();
