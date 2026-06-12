// =====================================================
// AUTH.JS — Login → Lobby → App
// Runs BEFORE app.js. Controls all gating.
// =====================================================

// Firebase is initialized in app.js (which runs after auth.js loads Firebase SDK)
// We initialize it here first since auth.js loads first.
const _authFirebaseConfig = {
    apiKey: "AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48",
    authDomain: "powerline-mvg.firebaseapp.com",
    projectId: "powerline-mvg",
    storageBucket: "powerline-mvg.firebasestorage.app",
    messagingSenderId: "198261500020",
    appId: "1:198261500020:web:3d4086db3c54bf7fbc0921",
    databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"
};

if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(_authFirebaseConfig);
}

// ---- State ----
let currentUserData = null;
try {
    currentUserData = JSON.parse(localStorage.getItem('powerline_current_user')) || null;
} catch(e) { currentUserData = null; }

// ---- Element refs ----
const authModal    = document.getElementById('authModal');
const authWelcome  = document.getElementById('welcomeModal');   // lobby picker
const tabLogin     = document.getElementById('tabLogin');
const tabRegister  = document.getElementById('tabRegister');
const formLogin    = document.getElementById('formLogin');
const formRegister = document.getElementById('formRegister');
const loginError   = document.getElementById('loginError');
const regError     = document.getElementById('regError');

// ---- Gate logic: hide everything until auth is resolved ----
// Both modals start hidden in HTML; we show the right one on load.
window.addEventListener('DOMContentLoaded', () => {
    if (!currentUserData) {
        // Not logged in → show login modal
        if (authModal)   authModal.style.display   = 'flex';
        if (authWelcome) authWelcome.style.display  = 'none';
    } else {
        // Logged in → hide login, check lobby
        if (authModal)   authModal.style.display   = 'none';
        const savedLobby = localStorage.getItem('powerline_current_lobby');
        if (!savedLobby) {
            // No lobby chosen yet → show lobby picker
            if (authWelcome) authWelcome.style.display = 'flex';
        } else {
            // Everything ready → hide lobby picker, let app.js run
            if (authWelcome) authWelcome.style.display = 'none';
            _appStart();
        }
    }
});

// ---- Tab switching ----
if (tabLogin && tabRegister) {
    tabLogin.addEventListener('click', (e) => {
        e.preventDefault();
        tabLogin.style.borderBottomColor    = 'var(--primary)';
        tabLogin.style.color                = 'white';
        tabRegister.style.borderBottomColor = 'transparent';
        tabRegister.style.color             = '#9ca3af';
        if (formLogin)  formLogin.style.display  = 'flex';
        if (formRegister) formRegister.style.display = 'none';
        if (loginError) loginError.style.display = 'none';
    });

    tabRegister.addEventListener('click', (e) => {
        e.preventDefault();
        tabRegister.style.borderBottomColor = 'var(--primary)';
        tabRegister.style.color             = 'white';
        tabLogin.style.borderBottomColor    = 'transparent';
        tabLogin.style.color                = '#9ca3af';
        if (formRegister) formRegister.style.display = 'flex';
        if (formLogin)    formLogin.style.display    = 'none';
        if (regError)     regError.style.display     = 'none';
    });
}

// ---- Login ----
if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const emp = document.getElementById('loginEmp').value.trim();
        if (!emp) return;

        const btn = formLogin.querySelector('button[type="submit"]');
        const origText = btn.textContent;
        btn.textContent = 'Conectando...';
        btn.disabled = true;

        firebase.database().ref('users/' + emp).once('value')
            .then(snap => {
                if (snap.exists()) {
                    currentUserData = snap.val();
                    localStorage.setItem('powerline_current_user', JSON.stringify(currentUserData));
                    if (authModal) authModal.style.display = 'none';
                    // Now show lobby picker
                    if (authWelcome) authWelcome.style.display = 'flex';
                } else {
                    if (loginError) loginError.style.display = 'block';
                }
                btn.textContent = origText;
                btn.disabled = false;
            })
            .catch(err => {
                btn.textContent = origText;
                btn.disabled = false;
                alert('Error al conectar con la base de datos: ' + err.message);
            });
    });
}

// ---- Register ----
if (formRegister) {
    formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim().toUpperCase();
        const emp  = document.getElementById('regEmp').value.trim();
        if (!name || !emp) return;

        const btn = formRegister.querySelector('button[type="submit"]');
        const origText = btn.textContent;
        btn.textContent = 'Registrando...';
        btn.disabled = true;

        firebase.database().ref('users/' + emp).once('value')
            .then(snap => {
                if (snap.exists()) {
                    if (regError) regError.style.display = 'block';
                    btn.textContent = origText;
                    btn.disabled = false;
                } else {
                    const newUser = { employeeId: emp, firstName: name, coworkers: [] };
                    firebase.database().ref('users/' + emp).set(newUser)
                        .then(() => {
                            alert('¡Registro exitoso! Ahora inicia sesión con tu número de empleado.');
                            if (document.getElementById('loginEmp')) {
                                document.getElementById('loginEmp').value = emp;
                            }
                            btn.textContent = origText;
                            btn.disabled = false;
                            if (tabLogin) tabLogin.click();
                        })
                        .catch(err => {
                            btn.textContent = origText;
                            btn.disabled = false;
                            alert('Error al guardar el registro: ' + err.message);
                        });
                }
            })
            .catch(err => {
                btn.textContent = origText;
                btn.disabled = false;
                alert('Error al conectar con la base de datos: ' + err.message);
            });
    });
}

// ---- Lobby selection ----
const _lobbyBtns = document.querySelectorAll('.btn-lobby-select');
_lobbyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const lobby = e.currentTarget.getAttribute('data-lobby');
        localStorage.setItem('powerline_current_lobby', lobby);
        if (authWelcome) authWelcome.style.display = 'none';
        // Reload so app.js picks up the new lobby from localStorage
        location.reload();
    });
});

// Cancel lobby (if user had a previous lobby and opened the picker again)
const _btnCancelLobby = document.getElementById('btnCancelLobby');
if (_btnCancelLobby) {
    _btnCancelLobby.addEventListener('click', () => {
        if (authWelcome) authWelcome.style.display = 'none';
    });
}

// ---- Admin panel from welcome screen ----
const _btnAdminPanelWelcome = document.getElementById('btnAdminPanelWelcome');
if (_btnAdminPanelWelcome) {
    _btnAdminPanelWelcome.addEventListener('click', () => {
        const pin = prompt('🔒 Ingresa el código de acceso de supervisores:');
        if (pin === '1234') {
            window.location.href = 'historico.html';
        } else if (pin !== null) {
            alert('❌ Código incorrecto.');
        }
    });
}

// ---- Change lobby badge (top bar) ----
const _lobbyBadge = document.getElementById('lobbyBadge');
if (_lobbyBadge && authWelcome) {
    _lobbyBadge.addEventListener('click', () => {
        if (confirm('Vas a cambiar de Lobby. ¿Deseas continuar?')) {
            if (_btnCancelLobby) _btnCancelLobby.style.display = 'block';
            authWelcome.style.display = 'flex';
        }
    });
}

// ---- Logout ----
const _btnLogout = document.getElementById('btnLogout');
if (_btnLogout) {
    _btnLogout.addEventListener('click', () => {
        if (confirm('¿Cerrar sesión?')) {
            localStorage.removeItem('powerline_current_user');
            localStorage.removeItem('powerline_current_lobby');
            location.reload();
        }
    });
}

// ---- Name management helpers (used by app.js table) ----
function buildNameOptions(selectedValue) {
    if (!currentUserData) return '<option value="">-</option>';
    let html = '<option value="">-</option>';
    const myName = (currentUserData.firstName || '').toUpperCase();
    html += `<option value="${myName}" ${selectedValue === myName ? 'selected' : ''}>${myName} (Tú)</option>`;

    if (currentUserData.coworkers && Array.isArray(currentUserData.coworkers)) {
        currentUserData.coworkers.forEach(cw => {
            const cwName = cw.toUpperCase();
            html += `<option value="${cwName}" ${selectedValue === cwName ? 'selected' : ''}>${cwName}</option>`;
        });
    }
    // Preserve inherited name
    const knownNames = [myName, ...(currentUserData.coworkers || []).map(c => c.toUpperCase())];
    if (selectedValue && selectedValue !== '' && !knownNames.includes(selectedValue)) {
        html += `<option value="${selectedValue}" selected>${selectedValue} (Heredado)</option>`;
    }
    html += '<option disabled>──────────</option>';
    html += '<option value="__ADD__">➕ Agregar Coworker</option>';
    html += '<option value="__MANAGE__">✏️ Administrar Nombres</option>';
    return html;
}

function renderNameSelects() {
    if (typeof mainData === 'undefined') return;
    document.querySelectorAll('.input-name').forEach(sel => {
        const idx = parseInt(sel.getAttribute('data-index'));
        const val = mainData[idx] ? mainData[idx].name : '';
        sel.innerHTML = buildNameOptions(val);
    });
}

function saveUserToFirebase() {
    if (currentUserData) {
        localStorage.setItem('powerline_current_user', JSON.stringify(currentUserData));
        firebase.database().ref('users/' + currentUserData.employeeId).set(currentUserData);
        renderNameSelects();
    }
}

function addCoworker(name) {
    name = name.trim().toUpperCase();
    if (!name || !currentUserData) return;
    if (!currentUserData.coworkers) currentUserData.coworkers = [];
    if (!currentUserData.coworkers.includes(name) && name !== currentUserData.firstName.toUpperCase()) {
        currentUserData.coworkers.push(name);
        saveUserToFirebase();
    }
}

function removeCoworker(name) {
    if (!currentUserData || !currentUserData.coworkers) return;
    currentUserData.coworkers = currentUserData.coworkers.filter(c => c !== name);
    saveUserToFirebase();
    renderManageCoworkersList();
}

function openManageNamesModal() {
    const modal     = document.getElementById('manageNamesModal');
    const nameInput = document.getElementById('manageMyName');
    if (currentUserData && modal && nameInput) {
        nameInput.value = currentUserData.firstName;
        renderManageCoworkersList();
        modal.classList.remove('hidden');
    }
}

function renderManageCoworkersList() {
    const list = document.getElementById('manageCoworkersList');
    if (!list) return;
    list.innerHTML = '';
    if (currentUserData && currentUserData.coworkers) {
        currentUserData.coworkers.forEach(cw => {
            const li = document.createElement('li');
            li.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:0.5rem;background:#374151;border-radius:6px;margin-bottom:0.3rem;';
            li.innerHTML = `<span style="color:white;font-weight:bold;">${cw}</span>
                <button class="btn btn-danger" style="padding:0.2rem 0.5rem;font-size:0.8rem;" onclick="removeCoworker('${cw}')">Borrar</button>`;
            list.appendChild(li);
        });
    }
}

const _btnCloseManageNames = document.getElementById('btnCloseManageNames');
if (_btnCloseManageNames) {
    _btnCloseManageNames.addEventListener('click', () => {
        const modal = document.getElementById('manageNamesModal');
        if (modal) modal.classList.add('hidden');
    });
}

const _btnSaveMyName = document.getElementById('btnSaveMyName');
if (_btnSaveMyName) {
    _btnSaveMyName.addEventListener('click', () => {
        const nameInput = document.getElementById('manageMyName');
        const newName = nameInput ? nameInput.value.trim().toUpperCase() : '';
        if (newName && currentUserData) {
            currentUserData.firstName = newName;
            saveUserToFirebase();
            alert('Nombre actualizado.');
        }
    });
}

// ---- _appStart: called once user is logged in AND lobby is selected ----
// app.js exposes window._onAppReady which it sets on DOMContentLoaded.
function _appStart() {
    // Update lobby badge in header
    const badge = document.getElementById('lobbyBadge');
    const lobby = localStorage.getItem('powerline_current_lobby') || 'NIZUC';
    if (badge) {
        badge.innerHTML = `<span>📍 LOBBY ${lobby}</span> <span style="font-size:0.8rem;background:rgba(0,0,0,0.3);padding:2px 6px;border-radius:4px;margin-left:5px;">Cambiar</span>`;
        badge.style.display = 'inline-flex';
        if (lobby === 'NIZUC')     badge.style.background = 'var(--primary)';
        if (lobby === 'SUNRISE')   badge.style.background = '#8b5cf6';
        if (lobby === 'THE GRAND') badge.style.background = '#ec4899';
        badge.style.color  = 'white';
        badge.style.border = 'none';
    }
    const cs = document.getElementById('connectionStatus');
    if (cs) cs.style.display = 'flex';

    // Tell app.js it can now initialize
    window._authReady = true;
    if (typeof window._onAppReady === 'function') {
        window._onAppReady();
    }
}
