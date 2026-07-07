// =====================================================
// AUTH.JS "” Login → Lobby → App
// Runs BEFORE app.js. Controls all gating.
// =====================================================

// Firebase is initialized in app.js (which runs after auth.js loads Firebase SDK)
// We initialize it here first since auth.js loads first.
var _authFirebaseConfig = {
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
        displayRole = 'VENDEDOR ⭐';
    } else {
        displayRole = role.toUpperCase();
    }
    
    if (avatarEl) avatarEl.textContent = initial;
    if (nameEl) nameEl.textContent = displayName;
    if (roleEl) roleEl.textContent = displayRole;

    // Role-based UI restrictions for Vendedores
    const applyRestrictions = () => {
        const nP = document.getElementById('navPodio');
        // If sidebar is not yet injected by components.js, try again shortly
        if (!nP && document.getElementById('sidebarContainer')) {
            setTimeout(applyRestrictions, 100);
            return;
        }

        if (role === 'user' || role === 'nuevo_ingreso' || role === 'vendedor') {
            if (nP) {
                nP.style.display = 'none';
                if (nP.previousElementSibling && nP.previousElementSibling.classList.contains('crm-nav-title')) {
                    nP.previousElementSibling.style.display = 'none';
                }
            }
            const nR = document.getElementById('navResultados');
            if (nR) nR.style.display = 'none';
            
            const nU = document.getElementById('navUsuariosMain');
            if (nU) nU.style.display = 'none';

            const nH = document.getElementById('navHorarioGroup');
            const hArrow = document.getElementById('horarioArrow');
            const hSub = document.getElementById('horarioSubMenu');
            
            if (nH) {
                nH.removeAttribute('onclick');
                nH.onclick = function() {
                    if (document.getElementById('viewHorario')) {
                        if (typeof showHorario === 'function') {
                            showHorario('Generador', this);
                        } else if (typeof showView === 'function') {
                            showView('horario');
                            if (typeof loadPublishedHorario === 'function') loadPublishedHorario();
                        }
                    } else {
                        localStorage.setItem('powerline_last_view_vend', 'horario');
                        window.location.href = 'vendedores.html';
                    }
                };
            }
            if (hArrow) hArrow.style.display = 'none';
            if (hSub) hSub.style.display = 'none';
        } else {
            // Restore visibility for admins/supervisors in case they switched accounts
            if (nP) {
                nP.style.display = 'flex';
                if (nP.previousElementSibling && nP.previousElementSibling.classList.contains('crm-nav-title')) {
                    nP.previousElementSibling.style.display = 'block';
                }
            }
            const nR = document.getElementById('navResultados');
            if (nR) nR.style.display = 'flex';
            
            const nU = document.getElementById('navUsuariosMain');
            if (nU) nU.style.display = 'flex';
            
            const hArrow = document.getElementById('horarioArrow');
            if (hArrow) hArrow.style.display = 'inline-block';
        }
    };
    
    applyRestrictions();

    // Override default view to peticiones instead of resultados
    if (role === 'user' || role === 'nuevo_ingreso' || role === 'vendedor') {
        let savedViewLive = localStorage.getItem('powerline_last_view_live');
        if (!savedViewLive || savedViewLive === 'resultados' || savedViewLive === 'podio' || savedViewLive === 'usuarios' || savedViewLive === 'horario') {
            localStorage.setItem('powerline_last_view_live', 'peticiones');
        }
        let savedViewHist = localStorage.getItem('powerline_last_view_admin');
        if (!savedViewHist || savedViewHist === 'resultados' || savedViewHist === 'podio' || savedViewHist === 'usuarios' || savedViewHist === 'horario') {
            localStorage.setItem('powerline_last_view_admin', 'peticiones');
            localStorage.setItem('powerline_last_view_vend', 'peticiones');
        }
        
        // If app is already running and we are on a hidden view, switch to peticiones
        if (typeof currentDashboardView !== 'undefined' && (currentDashboardView === 'resultados' || currentDashboardView === 'podio' || currentDashboardView === 'usuarios' || currentDashboardView === 'horario')) {
            if (typeof showView === 'function') showView('peticiones');
        }
    }
}

// ---- State ----
var currentUserData = null;
try {
    currentUserData = JSON.parse(localStorage.getItem('powerline_current_user')) || null;
} catch(e) { currentUserData = null; }

// ---- Element refs ----
var authModal    = document.getElementById('authModal');
var authWelcome  = document.getElementById('welcomeModal');   // lobby picker
var tabLogin     = document.getElementById('tabLogin');
var tabRegister  = document.getElementById('tabRegister');
var formLogin    = document.getElementById('formLogin');
var formRegister = document.getElementById('formRegister');
var loginError   = document.getElementById('loginError');
var regError     = document.getElementById('regError');

// ---- Gate logic: hide everything until auth is resolved ----
// Both modals start hidden in HTML; we show the right one on load.
window.addEventListener('DOMContentLoaded', () => {
    // Hide page loading overlay now that auth state is known
    if (typeof window._hidePageLoader === 'function') window._hidePageLoader();

    if (!currentUserData) {
        // Not logged in → show login modal
        if (authModal)   authModal.style.display   = 'flex';
        if (authWelcome) authWelcome.style.display  = 'none';
    } else {
        // Logged in → hide login, check lobby
        if (authModal)   authModal.style.display   = 'none';
        
        // Show admin buttons if applicable
        const r = currentUserData.role;
        updateSidebarProfile();
              const btnSelectSupervisores = document.getElementById('btnSelectSupervisores');
        const btnSupervisorBell = document.getElementById('btnSupervisorBell');

        if (r === 'supervisor' || r === 'admin' || r === 'gerente') {
            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'flex';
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
                                    loginError.textContent = 'Contraseña incorrecta para rol de administrador.';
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
                            if (btnSelectSupervisores) btnSelectSupervisores.style.display = 'flex';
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
                            loginError.textContent = 'Número de empleado no registrado.';
                            loginError.style.display = 'block';
                        }
                    }
                } else {
                    if (loginError) {
                        loginError.textContent = 'Número de empleado no registrado.';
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
                        confirmButtonColor: '#f8fafc'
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
var _lobbyBtns = document.querySelectorAll('.btn-lobby-select');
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
var _btnCancelLobby = document.getElementById('btnCancelLobby');
if (_btnCancelLobby) {
    _btnCancelLobby.addEventListener('click', () => {
        if (authWelcome) authWelcome.style.display = 'none';
    });
}

// ---- Admin panel from welcome screen ----
var _btnAdminPanelWelcome = document.getElementById('btnAdminPanelWelcome');
if (_btnAdminPanelWelcome) {
    _btnAdminPanelWelcome.addEventListener('click', () => {
        document.getElementById('panelSelectionModal').style.display = 'flex';
    });
}

// ---- Change lobby badge (top bar) ----
var _lobbyBadge = document.getElementById('lobbyBadge');
if (_lobbyBadge && authWelcome) {
    _lobbyBadge.addEventListener('click', () => {
        
if (_btnCancelLobby) _btnCancelLobby.style.display = 'block';
        authWelcome.style.display = 'flex';
    });
}

// ---- Logout ----
var _btnLogout = document.getElementById('btnLogout');
if (_btnLogout) {
    _btnLogout.addEventListener('click', () => {
        Swal.fire({
            title: '¿Cerrar sesión?',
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
    let html = '<option value="">-</option>';

    if (window.allActiveUsers && window.allActiveUsers.length > 0) {
        window.allActiveUsers.forEach(name => {
            html += `<option value="${name}" ${selectedValue === name ? 'selected' : ''}>${name}</option>`;
        });
        
        // Ensure selected value exists even if it's inactive/missing
        if (selectedValue && selectedValue !== '' && !window.allActiveUsers.includes(selectedValue)) {
            html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;
        }
    } else {
        const myName = (currentUserData.firstName || '').toUpperCase();
        html += `<option value="${myName}" ${selectedValue === myName ? 'selected' : ''}>${myName}</option>`;
        if (selectedValue && selectedValue !== '' && selectedValue !== myName) {
            html += `<option value="${selectedValue}" selected>${selectedValue}</option>`;
        }
    }
    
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

var _btnSettings = document.getElementById('btnSettings');
if (_btnSettings) {
    _btnSettings.addEventListener('click', openManageNamesModal);
}

var _btnCloseManageNames = document.getElementById('btnCloseManageNames');
if (_btnCloseManageNames) {
    _btnCloseManageNames.addEventListener('click', () => {
        const modal = document.getElementById('manageNamesModal');
        if (modal) modal.classList.add('hidden');
    });
}

var _btnSaveMyName = document.getElementById('btnSaveMyName');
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
window.allActiveUsers = [];

function _appStart() {
    // Fetch all active users
    if (typeof firebase !== 'undefined' && firebase.database) {
        firebase.database().ref('users').once('value').then(snap => {
            const users = snap.val();
            if (users) {
                Object.values(users).forEach(u => {
                    if (u.isActive !== false && u.firstName) {
                        const n = u.firstName.toUpperCase().trim();
                        if (!window.allActiveUsers.includes(n)) {
                            window.allActiveUsers.push(n);
                        }
                    }
                });
                window.allActiveUsers.sort((a,b) => a.localeCompare(b));
            }
        }).catch(err => console.error("Error fetching users:", err)).finally(() => {
            _continueAppStart();
        });
    } else {
        _continueAppStart();
    }
}

function _continueAppStart() {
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




