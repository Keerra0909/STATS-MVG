// =====================================================
// AUTH.JS â€” Login â†’ Lobby â†’ App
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


function updateSidebarProfile() {
    if (!currentUserData) return;
    const avatarEl = document.getElementById('sidebarAvatar');
    const nameEl = document.getElementById('sidebarUserName');
    const roleEl = document.getElementById('sidebarUserRole');
    if (!nameEl) return;
    
    let displayName = currentUserData.firstName || 'Usuario';
    let initial = displayName.charAt(0).toUpperCase();
    
    let displayRole = 'VENDEDOR';
    let role = (currentUserData.role || '').toLowerCase();
    
    if (role === 'supervisor' || role === 'gerente') {
        displayRole = 'ADMIN';
    } else if (role === 'mod') {
        displayRole = 'VENDEDOR â­';
    } else {
        displayRole = role.toUpperCase();
    }
    
    if (avatarEl) avatarEl.textContent = initial;
    if (nameEl) nameEl.textContent = displayName;
    if (roleEl) roleEl.textContent = displayRole;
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
        // Not logged in â†’ show login modal
        if (authModal)   authModal.style.display   = 'flex';
        if (authWelcome) authWelcome.style.display  = 'none';
    } else {
        // Logged in â†’ hide login, check lobby
        if (authModal)   authModal.style.display   = 'none';
        
        // Show admin buttons if applicable
        const r = currentUserData.role;
        updateSidebarProfile();
              const btnSelectSupervisores = document.getElementById('btnSelectSupervisores');
        const btnSupervisorBell = document.getElementById('btnSupervisorBell');

        if (r === 'supervisor' || r === 'admin' || r === 'gerente') {
            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'block';
            if (btnSupervisorBell) btnSupervisorBell.style.display = 'inline-block';
        } else if (r === 'mod') {
            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'none';
            if (btnSupervisorBell) btnSupervisorBell.style.display = 'inline-block';
        } else {
            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'none';
            if (btnSupervisorBell) btnSupervisorBell.style.display = 'none';
        }
        
        updateSidebarProfile();
                          const savedLobby = localStorage.getItem('powerline_current_lobby');
        if (!savedLobby) {
            // No lobby chosen yet â†’ show lobby picker
            if (authWelcome) authWelcome.style.display = 'flex';
        } else {
            // Everything ready â†’ hide lobby picker, let app.js run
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
        const pwd = document.getElementById('loginPassword') ? document.getElementById('loginPassword').value.trim() : '';
        if (!emp) return;

        const btn = formLogin.querySelector('button[type="submit"]');
        const origText = btn.textContent;
        btn.textContent = 'Conectando...';
        btn.disabled = true;

        firebase.database().ref('users').once('value')
            .then(snap => {
                if (snap.exists()) {
                    let matchedUid = null;
                    let u = null;
                    
                    snap.forEach(child => {
                        const childUser = child.val();
                        const id = child.key;
                        if (id === emp || 
                            (childUser.firstName && childUser.firstName.toUpperCase() === emp) || 
                            (childUser.name && childUser.name.toUpperCase() === emp) || 
                            (childUser.fullName && childUser.fullName.toUpperCase() === emp) ||
                            (childUser.fullName && childUser.fullName.toUpperCase().includes(emp))) {
                            matchedUid = id;
                            u = childUser;
                        }
                    });

                    if (matchedUid && u) {
                        if (u.isActive === false) {
                            if (loginError) {
                                loginError.textContent = 'Esta cuenta se encuentra inactiva. Por favor contacta a un administrador.';
                                loginError.style.display = 'block';
                            }
                            btn.textContent = origText;
                            btn.disabled = false;
                            return;
                        }
                        
                        if (u.role === 'supervisor' || u.role === 'mod' || u.role === 'admin' || u.role === 'gerente') {
                            if (u.password && u.password !== pwd) {
                                if (loginError) {
                                    loginError.textContent = 'ContraseÃ±a incorrecta para rol de administrador.';
                                    loginError.style.display = 'block';
                                }
                                btn.textContent = origText;
                                btn.disabled = false;
                                return;
                            }
                        }
                        
                        // Success
                        u.employeeId = matchedUid; // ensure it's saved
                        if (u.firstName && (u.firstName.toUpperCase() === 'NANCY' || u.firstName.toUpperCase() === 'KARIM' || u.firstName.toUpperCase() === 'ALEX')) {
                            u.role = 'supervisor';
                        }

                        currentUserData = u;
                        localStorage.setItem('powerline_current_user', JSON.stringify(currentUserData));
                        if (authModal) authModal.style.display = 'none';
                        // Now show lobby picker
                        updateSidebarProfile();
                          const savedLobby = localStorage.getItem('powerline_current_lobby');
                        if (!savedLobby) {
                            if (authWelcome) authWelcome.style.display = 'flex';
                        } else {
                            if (authWelcome) authWelcome.style.display = 'none';
                            _appStart();
                        }
                        
                        // Show admin buttons if applicable
                        const r2 = currentUserData.role;
                        updateSidebarProfile();
              const btnSelectSupervisores = document.getElementById('btnSelectSupervisores');
                        const btnSupervisorBell = document.getElementById('btnSupervisorBell');

                        if (r2 === 'supervisor' || r2 === 'admin' || r2 === 'gerente') {
                            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'block';
                            if (btnSupervisorBell) btnSupervisorBell.style.display = 'inline-block';
                        } else if (r2 === 'mod') {
                            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'none';
                            if (btnSupervisorBell) btnSupervisorBell.style.display = 'inline-block';
                        } else {
                            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'none';
                            if (btnSupervisorBell) btnSupervisorBell.style.display = 'none';
                        }
                    } else {
                        if (loginError) {
                            loginError.textContent = 'NÃºmero de empleado no registrado.';
                            loginError.style.display = 'block';
                        }
                    }
                } else {
                    if (loginError) {
                        loginError.textContent = 'NÃºmero de empleado no registrado.';
                        loginError.style.display = 'block';
                    }
                }
                btn.textContent = origText;
                btn.disabled = false;
            })
            .catch(err => {
                btn.textContent = origText;
                btn.disabled = false;
                
                console.warn("Database error during login, falling back to OFFLINE MODE", err);
                
                const isOfflineSupervisor = (emp === '117852' || emp.toUpperCase() === 'ADMIN');
                const mockRole = isOfflineSupervisor ? 'supervisor' : 'vendedor';
                const mockName = isOfflineSupervisor ? 'Admin Offline' : ('Vendedor ' + emp);
                
                currentUserData = {
                    uid: 'offline_' + emp,
                    firstName: mockName,
                    role: mockRole,
                    isActive: true,
                    isOfflineMode: true
                };
                
                localStorage.setItem('powerline_current_user', JSON.stringify(currentUserData));
                
                if (typeof Swal !== 'undefined') {
                    Swal.fire({
                        title: 'Modo Offline Activado',
                        text: 'No se pudo conectar con la base de datos (Error de permisos). Se ha iniciado sesión en Modo Offline local.',
                        icon: 'info',
                        background: 'var(--bg-elevated, #141418)',
                        color: 'var(--text-main, #f8fafc)',
                        confirmButtonColor: '#3b82f6'
                    }).then(() => {
                        if (authModal) authModal.style.display = 'none';
                        updateSidebarProfile();
                        const savedLobby = localStorage.getItem('powerline_current_lobby');
                        if (!savedLobby) {
                            if (authWelcome) authWelcome.style.display = 'flex';
                        } else {
                            if (authWelcome) authWelcome.style.display = 'none';
                            _appStart();
                        }
                    });
                } else {
                    alert('Modo Offline: ' + err.message);
                }
            });
    });
}

// ---- Register ----
if (formRegister) {
    formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullName = document.getElementById('regFullName').value.trim().toUpperCase();
        const name = document.getElementById('regName').value.trim().toUpperCase();
        const emp  = document.getElementById('regEmp').value.trim();
        if (!fullName || !name || !emp) return;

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
                    const newUser = { employeeId: emp, fullName: fullName, firstName: name };
                    firebase.database().ref('users/' + emp).set(newUser)
                        .then(() => {
                            alert('Â¡Registro exitoso! Ahora inicia sesiÃ³n con tu nÃºmero de empleado.');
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
        document.getElementById('panelSelectionModal').style.display = 'flex';
    });
}

// ---- Change lobby badge (top bar) ----
const _lobbyBadge = document.getElementById('lobbyBadge');
if (_lobbyBadge && authWelcome) {
    _lobbyBadge.addEventListener('click', () => {
        
if (_btnCancelLobby) _btnCancelLobby.style.display = 'block';
        authWelcome.style.display = 'flex';
    });
}

// ---- Logout ----
const _btnLogout = document.getElementById('btnLogout');
if (_btnLogout) {
    _btnLogout.addEventListener('click', () => {
        Swal.fire({
            title: 'ACerrar sesión?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí',
            cancelButtonText: 'No',
            background: 'var(--modal-bg)',
            color: 'var(--text-main)',
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6B7280'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.removeItem('powerline_current_user');
                localStorage.removeItem('powerline_current_lobby');
                location.reload();
            }
        });
    });
}

// ---- Name management helpers (used by app.js table) ----
function buildNameOptions(selectedValue) {
    if (!currentUserData) return '<option value="">-</option>';
    const myName = (currentUserData.firstName || '').toUpperCase();
    let html = '<option value="">-</option>';

    // Always show the logged-in rep's own name first
    html += `<option value="${myName}" ${selectedValue === myName ? 'selected' : ''}>${myName}</option>`;

    // If the saved value is someone else (not the logged-in rep), show them as selected so it renders correctly
    if (selectedValue && selectedValue !== '' && selectedValue !== myName && selectedValue !== '__OTHER__') {
        html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;
    }

    // Separator + Otro option
    html += '<option disabled>----------</option>';
    html += `<option value="__OTHER__">&#128101; Otro...</option>`;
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

function openManageNamesModal() {
    const modal     = document.getElementById('manageNamesModal');
    const nameInput = document.getElementById('manageMyName');
    if (currentUserData && modal && nameInput) {
        nameInput.value = currentUserData.firstName;
        modal.classList.remove('hidden');
    }
}

const _btnSettings = document.getElementById('btnSettings');
if (_btnSettings) {
    _btnSettings.addEventListener('click', openManageNamesModal);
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
                        badge.innerHTML = `<div class="header-lobby-pill" style="display:flex; align-items:center; gap:8px;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> 
            <span>${lobby}</span> 
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg>
        </div>`;
        const pill = badge.querySelector('.header-lobby-pill');
        if (lobby === 'NIZUC') {
            pill.style.borderColor = '#38bdf8'; pill.style.color = '#38bdf8'; pill.style.boxShadow = '0 0 10px rgba(56,189,248,0.2)';
        } else if (lobby === 'SUNRISE') {
            pill.style.borderColor = '#fb7185'; pill.style.color = '#fb7185'; pill.style.boxShadow = '0 0 10px rgba(251,113,133,0.2)';
        } else if (lobby === 'THE GRAND') {
            pill.style.borderColor = '#fbbf24'; pill.style.color = '#fbbf24'; pill.style.boxShadow = '0 0 10px rgba(251,191,36,0.2)';
        }
        badge.style.color  = 'white';
        badge.style.border = 'none';
        badge.style.display = 'inline-flex';
    }
    const cs = document.getElementById('connectionStatus');
    if (cs) cs.style.display = 'flex';

    // Tell app.js it can now initialize
    window._authReady = true;
    if (typeof window._onAppReady === 'function') {
        window._onAppReady();
    }
}




