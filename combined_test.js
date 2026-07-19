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



    storageBucket: "powerline-mvg.firebasestáorage.app",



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



            icon: 'questáion',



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



            pill.style.borderColor = '#f8fafc'; pill.style.color = '#f8fafc'; pill.style.boxShadow = '0 0 10px rgba(56,189,248,0.2)';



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



var MAIN_ROWS = 100; // Capacidad inicial, puede crecer dinámicamente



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



var themeToggleBtn = document.getElementById('themeToggleBtn');



var currentTheme = localStorage.getItem('powerline_theme') || 'light';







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



        dbRef = db.ref('sessions/' + GLOBAL_LOBBY + '/rows');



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



            if (typeof jQuery !== 'undefined') {



                jQuery(selAgency).trigger('change.select2');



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



                        updateRoomData(idx, e.target.closestá('.room-inputs-container'));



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



            const td = tr.querySelector('.btn-lock')?.closestá('td');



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



            if (bl) bl.textContent = _canSeeEditRequestá ? '⏳' : '✏️';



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







    // ── Render the table immediately (fast) then fill with Firebase data ───────



    initTables();



    windowIsApplyingRemote = true;



    calculateAll();



    windowIsApplyingRemote = false;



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



            windowIsApplyingRemote = true;



            calculateAll();



            windowIsApplyingRemote = false;



        });



        



        db.ref('sessions/' + GLOBAL_LOBBY + '/links').on('value', (snap) => {



            // Normalize: Firebase can return object or array, always flatten to array



            let arr = snap.val() || [];



            if (!Array.isArray(arr)) arr = Object.values(arr);



            linksData = arr.filter(l => l !== null && l !== undefined);



            windowIsApplyingRemote = true;



            calculateAll();



            windowIsApplyingRemote = false;



            if (typeof renderLinkList === 'function') renderLinkList();



        });



        



        db.ref('sessions/' + GLOBAL_LOBBY + '/reports').on('value', (snap) => {



            // Normalize: Firebase can return object or array, always flatten to array



            let arr = snap.val() || [];



            if (!Array.isArray(arr)) arr = Object.values(arr);



            reportsData = arr.filter(r => r !== null && r !== undefined);



            renderReports();



            windowIsApplyingRemote = true;



            calculateAll();



            windowIsApplyingRemote = false;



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



                data[i].arponVentas = data[i].arponVentas || 0;



                data[i].ventas      = data[i].ventas      !== undefined ? data[i].ventas : '';



                data[i].exp         = data[i].exp    || false;



                data[i].locked      = data[i].locked || false;



                data[i].autoLocked  = data[i].autoLocked || false;



                data[i].bb          = data[i].bb     || false;



                data[i].editRequested = data[i].editRequested || false;



                data[i].editRequestedBy = data[i].editRequestedBy || '';



                data[i].editRequestedLobby = data[i].editRequestedLobby || '';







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



















var saveTimeouts = {};











function askTeApunto(repName, callback) {



    if (!repName || repName.trim() === '') {



        if (callback) callback();



        return;



    }



    Swal.fire({



        title: 'ATE APUNTO?',



        text: 'ADeseas volver a anotarte en la lista?',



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



                saveRowToFirebase(mainData.length - 1);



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



                btnLock.textContent = row.editRequested ? '⏳' : '✏️';



                btnLock.title = row.editRequested ? 'Edición Solicitada' : 'Editar';



                const tr = btnLock.closestá('tr');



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



                title: 'AFUE EXP. C.?',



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







var noContables = 0;



var parejasAfectasManual = 0;



var linksData = [];



var reportsData = [];



var diamantesData = [];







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



            let authorName = 'Administrador';



            if (typeof window.currentUser !== 'undefined' && window.currentUser) {



                authorName = window.currentUser;



            } else if (typeof currentUserData !== 'undefined' && currentUserData && currentUserData.firstName) {



                authorName = currentUserData.firstName;



            }



            db.ref('sessions/' + GLOBAL_LOBBY + '/quote').set({



                text: e.target.value,



                author: authorName



            });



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



                <td><button class="btn-delete" onclick="deleteDiamante(${originalIndex})" style="background:transparent;border:none;cursor:pointer;font-size:0.85rem;padding:0.2rem 0.4rem;color:#fb7185;">&#x2715;</button></td>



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



            list.innerHTML = '<p style="color: var(--text-muted);text-align:center;">No hay usuarios registrados aún.</p>';



            return;



        }







        Object.values(users)



            .sort((a, b) => (a.firstName || '').localeCompare(b.firstName || ''))



            .forEach(u => {



                if (u.active === false) return;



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



        const rowName = (mainData[i].name || '').toUpperCase();



        const _cRole = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.role || '').toLowerCase() : '';



        const _cName = (typeof currentUserData !== 'undefined' && currentUserData) ? (currentUserData.firstName || '').toUpperCase() : '';



        const isPrivileged = (_cRole === 'admin' || _cRole === 'gerente' || _cRole === 'supervisor' || _cRole === 'mod');



        const isNameLocked = false; // (!isPrivileged && rowName !== '' && rowName !== _cName);



        const disabledNameAttr = isNameLocked ? `disabled title="Solo ${rowName} o un moderador puede modificar este campo" style="opacity:0.8; cursor:not-allowed;"` : '';







        const tr = document.createElement('tr');



        tr.innerHTML = `



            <td>



                <input type="checkbox" class="input-exp" data-index="${i}" ${mainData[i].exp ? 'checked' : ''}>



            </td>



            <td><input type="checkbox" class="input-bb" data-index="${i}" ${mainData[i].bb ? 'checked' : ''}></td>



            <td class="row-index">${i + 1}</td>



            <td>



                <select class="input-name" data-index="${i}" ${disabledNameAttr}>${typeof buildNameOptions === 'function' ? buildNameOptions(mainData[i].name) : '<option value="">-</option>'}</select>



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



                        



                        <div class="entered-by-label-arpon" style="font-size:0.6rem; color: var(--text-muted); text-align:center; height:10px; width:100%;">



                            ${mainData[i].arponEnteredBy ? `(por ${mainData[i].arponEnteredBy})` : ''}



                        </div>



                    </div>



                </div>



            </td>



            <td>



                <button class="btn-lock" data-index="${i}">${mainData[i].locked ? '✏️' : '\uD83D\uDCBE'}</button>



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



            



            const cell = e.target.closestá('td');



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



            const container = e.target.closestá('.room-inputs-container');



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



            const cell = e.target.closestá('.room-cell');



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



            const cell = e.target.closestá('.room-cell');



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



                const cell = e.target.closestá('.arpon-cell');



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







    document.querySelectorAll('.input-exp-radio').forEach(radio => {



        radio.addEventListener('change', (e) => {



            const idx = e.target.getAttribute('data-index');



            mainData[idx].exp = (e.target.value === 'yes');



            const td = e.target.closestá('td');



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



            const cell = e.target.closestá('.arpon-cell');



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



            const idx = e.target.closestá('.arpon-inputs').getAttribute('data-index');



            const val = e.target.value;



            



            if (val === '__OTHER__') {



                e.target.value = previousValue;



                openUserPickerModal(idx, 'arpon');



                return;



            } else if (val === "") {



                const cell = e.target.closestá('.arpon-cell');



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



            



            const inputsContainer = e.target.closestá('.arpon-inputs');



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



                



                const tr = e.target.closestá('tr');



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



                    const tr = e.target.closestá('tr');



                    if (tr) tr.style.backgroundColor = '';



                    const td = e.target.closestá('td');



                    if (td) {



                        const badge = td.querySelector('.edit-requested-badge');



                        if (badge) badge.remove();



                    }



                    



                    const rowInputs = e.target.closestá('tr').querySelectorAll('input, select, button:not(.btn-lock)');



                    rowInputs.forEach(input => {



                        input.disabled = false;



                        input.style.opacity = '1';



                    });



                    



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



                    const tr = e.target.closestá('tr');



                    tr.style.backgroundColor = 'rgba(245, 158, 11, 0.15)';



                    const td = e.target.closestá('td');



                    if (!td.querySelector('.edit-requested-badge')) {



                        td.insertAdjacentHTML('beforeend', '<div class="edit-requested-badge" style="color:#ef4444; font-size:0.6rem; font-weight:bold; margin-top:2px;">Edición Solicitada</div>');



                    }



                } else {



                    // Cancel the edit requestá



                    mainData[idx].editRequested = false;



                    mainData[idx].editRequestedBy = '';



                    mainData[idx].editRequestedLobby = '';



                    saveRowToFirebase(idx);







                    e.target.textContent = '✏️';



                    e.target.title = 'Editar';



                    const tr = e.target.closestá('tr');



                    tr.style.backgroundColor = '';



                    const td = e.target.closestá('td');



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







                const isLocked = mainData[idx].locked;



                



                const rowInputs = e.target.closestá('tr').querySelectorAll('input, select, button:not(.btn-lock)');



                rowInputs.forEach(input => {



                    input.disabled = isLocked;



                    input.style.opacity = isLocked ? '0.8' : '1';



                });



                



                e.target.textContent = isLocked ? (mainData[idx].editRequested ? '⏳' : '✏️') : '\uD83D\uDCBE';



                e.target.title = isLocked ? (mainData[idx].editRequested ? 'Edición Solicitada' : 'Editar') : 'Guardar';



                



                saveRowToFirebase(idx);



            };







            if (!mainData[idx].exp && mainData[idx].agency !== 'SALTO') {



                Swal.fire({



                    title: 'AFUE EXP. C.?',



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



                askTeApunto(mainData[idx].name, finalizeLock);



            }



        });



    });







    if (typeof jQuery !== 'undefined') {



        jQuery('.input-agency').select2({



            width: '100%',



            dropdownAutoWidth: true,



            minimumResultsForSearch: 0



        });



        



        // Listen to Select2 change event and trigger native change



        // However, we already have a native change listener on .input-agency. 



        // We just need to make sure Select2 triggers it. Select2 does this automatically!



    }



}







// Variables Globales de Exportación



var GLOBAL_REP_MAP = {};



var GLOBAL_AGENCY_MAP = {};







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



                    enteredBy: row.nameEnteredBy || ''



                });



            }



        }







        if (hasRoom && isArpon && row.arponVentas > 0) {



            totalVentas += row.arponVentas;



            const arponName = row.arpon || "PENDIENTE...";







            if (!lobbyMap[arponName]) {



                lobbyMap[arponName] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, exp: 0, isArpon: true };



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



                    arponeado: name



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



                exp: null,



                isLink: true



            });



        }



    });







    // AUTO-CALCULATE noContables = count of reports with reason that are NOT COLGADOS, EARLIES, or LATE CHECKOUT



    const contables = ['COLGADOS', 'EARLIES DE MAÑANA', 'CHECKED OUT', 'LATE CHECKOUT', 'SALIDA DE MAÑANA'];



    noContables = reportsData.filter(r => r && r.reason && !contables.includes(r.reason)).length;



    if (statNoContables) statNoContables.textContent = noContables || '0';







    renderTopRightTable(topRRows);



    renderLobbyTable(lobbyMap);



    renderStats(totalContactadas, totalVentas);



    saveBottomStatsToFirebase();



    



    if (typeof updateSupervisorBell === 'function') {



        updateSupervisorBell();



    }



    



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



            



            let displayName = row.name;



            if (row.isArpon && row.arponeado) {



                displayName = `${row.name} <span style="font-size:0.45rem; font-weight:400; color: var(--text-muted); margin-left:4px;">(${row.arponeado})</span>`;



            }







            tr.innerHTML = `



                <td class="row-index">${i + 1}</td>



                <td style="font-weight:600; color:var(--primary); line-height:1.2;">${displayName}</td>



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



    const getCierre = (d) => d.shots > 0 ? ((d.ventas) / d.shots) * 100 : ((d.ventas > 0) ? 100 : 0);



    const sellers = Object.keys(lobbyMap).sort((a, b) => {



        const dataA = lobbyMap[a];



        const dataB = lobbyMap[b];



        if (dataB.ventas !== dataA.ventas) return dataB.ventas - dataA.ventas;



        return getCierre(dataB) - getCierre(dataA);



    });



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







var reportModal = document.getElementById('reportModal');



var inputReportRoom = document.getElementById('inputReportRoom');



var selectReportReason = document.getElementById('selectReportReason');







var inputReportId = document.getElementById('inputReportId');







document.getElementById('btnOpenReportModal').addEventListener('click', () => {



    inputReportRoom.value = '';



    if (inputReportId) inputReportId.value = '';



    selectReportReason.value = '';



    reportModal.classList.remove('hidden');



    inputReportRoom.focus();



});







document.getElementById('btnCancelReport').addEventListener('click', () => reportModal.classList.add('hidden'));







document.getElementById('btnSaveReport').addEventListener('click', () => {



    let roomStr = inputReportRoom.value.trim().toUpperCase();



    let repId = inputReportId ? inputReportId.value.trim() : '';



    let reason = selectReportReason.value;



    



    if ((roomStr || repId) && reason) {



        let rooms = roomStr.split(',').map(r => r.trim()).filter(r => r !== '');



        



        if (rooms.length === 0 && repId) {



            reportsData.push({ room: '', id: repId, reason: reason });



        } else {



            rooms.forEach(room => {



                reportsData.push({ room: room, id: repId, reason: reason });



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



            const headerTr = document.createElement('tr');



            headerTr.innerHTML = `<td colspan="4" style="background:rgba(59,130,246,0.12); color:var(--primary); font-weight:bold; font-size:0.75rem; letter-spacing:1px; padding:0.3rem 0.5rem; border-top:1px solid rgba(59,130,246,0.3);">${reason} (${items.length})</td>`;



            tbody.appendChild(headerTr);







            items.forEach(rep => {



                const tr = document.createElement('tr');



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







                    actionCell = `



                        <div style="display:flex; flex-direction:column; gap:4px; align-items:center;">



                            <div style="display:flex; align-items:center; gap:6px;">



                                ${contactInfo}



                                ${editBtn}



                                ${delBtn}



                            </div>



                            <select onchange="updateReportField(${rep.originalIdx}, 'respuesta', this.value)" style="background:transparent;border:1px solid rgba(59,130,246,0.3);border-radius:4px;color:var(--primary);font-size:0.75rem;padding:2px;">



                                <option value="">- Contestá? -</option>



                                <option value="SI" ${rep.respuesta === 'SI' ? 'selected' : ''}>Sí contestá</option>



                                <option value="NO" ${rep.respuesta === 'NO' ? 'selected' : ''}>No contestá</option>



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



                                    <label style="font-size: 0.85rem; display:flex; align-items:center; gap:2px; color: var(--text-muted); cursor:pointer;" title="Bajaron y fueron Pitchadas">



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



                    actionCell = `<div style="display:flex;align-items:center;gap:4px;justify-content:center;">${editBtn}${delBtn}</div>`;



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



        });



    };







    renderTable(LEFT_ORDER, tbodyLeft);



    renderTable(RIGHT_ORDER, tbodyRight);



}







window.deleteReport = function(idx) {



    Swal.fire({



        title: 'AEliminar este reporte?',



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



var connectionStatus = document.getElementById('connectionStatus');



var connectionText = connectionStatus.querySelector('.status-text');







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



        MAIN_ROWS++;



        mainData.push({



            name: '',



            rooms: [''],



            agency: '',



            arpon: '',



            arponVentas: 0,



            ventas: "",



            exp: null,



            locked: false,



            bb: false



        });



        initTables(); // Renderizar y re-adjuntar listeners



        calculateAll(); // Refrescar stats



        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); // Scroll automático hacia abajo



    });



}







﻿if (btnNewDay) {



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



                                <th style="padding: 0.5rem;">Comentario</th>



                            </tr>



                        </thead>



                        <tbody>



                `;



                const ncReasons = ['BENEFICIARIO', 'EXTENSIONS', 'NEW MEMBER', 'REPETIDA', 'SOCIO'];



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



                                <td style="padding: 0.5rem; color: #94a3b8;">${rep.comment || '-'}</td>



                            </tr>



                            `;



                        });



                    }



                }



                if (!foundNC) {



                    htmlNC += `<tr><td colspan="3" style="padding: 1rem; text-align: center; color: #94a3b8;">No hay habitaciones no contables registradas</td></tr>`;



                }



                htmlNC += `</tbody></table></div>`;



                const expRep = document.getElementById('export-reportadas');



                if(expRep) expRep.innerHTML = htmlNC;







                html2canvas(document.querySelector("#export-container"), {



                    scale: 2,



                    backgroundColor: "#0f172a"



                }).then(canvas => {



                    document.getElementById('loadingCapture').style.display = 'none';



                    const img = document.getElementById('whatsappPreviewImg');



                    img.src = canvas.toDataURL("image/png");



                    img.style.display = 'block';



                    if (btnDownload) btnDownload.style.display = 'flex';



                    if (btnDownload) {



                        btnDownload.onclick = () => {



                            let a = document.createElement('a');



                            a.href = canvas.toDataURL("image/png");



                            a.download = `Reporte_${GLOBAL_LOBBY}_${todayStr}.png`;



                            a.click();



                        };



                    }



                });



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



                        confirmButtonColor: '#f8fafc',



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



                            



                            Promise.resolve()



                                .then(() => {



                                    // 2) Limpiamos la sesión en vivo



                                    const liveRef = db.ref('sessions/' + currentLobby);



                                    return liveRef.remove();



                                })



                                .then(() => {



                                    // Limpiamos afectas tambiAún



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



              const isComplete = (row.name !== '' && row.rooms[0] !== '' && row.agency !== '' && row.ventas !== '');



              if (isComplete && !row.locked) {



                  if (row.exp == null && row.agency !== 'SALTO') {



                      const td = document.querySelector('input[name="exp_' + i + '"]')?.closestá('td');



                      if (td) { td.style.border = "2px solid #ef4444"; td.style.animation = "pulseRed 1.5s infinite"; }



                      Swal.fire({



                          icon: 'warning',



                          title: '¡Falta Express Checkout!',



                          text: 'Debes indicar si es Express Checkout (Sí/No) en la fila ' + (i+1) + ' antes de guardar.',



                          confirmButtonColor: '#f8fafc'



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







                saveRowToFirebase(i);



                



                const tr = document.querySelector("#mainTableBody tr:nth-child(" + (i + 1) + ")");



                if (tr) {



                    tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {



                        el.disabled = true;



                        el.style.opacity = '0.8';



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



// SUPERVISOR SOFT LOCK LOGIC — CROSS-LOBBY



// ============================================================







var ALL_LOBBIES = ['THE GRAND', 'SUNRISE', 'NIZUC'];







// Stores pending edit requestás from ALL lobbies: { lobby, rowIdx, rowData }



var allPendingEdits = [];



var allPendingPeticiones = [];







// Firebase listeners per lobby (to avoid duplicates on re-init)



var _bellLobbyListeners = {};







﻿function _isPrivilegedUser() {



    if (typeof currentUserData === 'undefined' || !currentUserData) return false;



    const r = currentUserData.role;



    return r === 'supervisor' || r === 'admin' || r === 'mod' || r === 'gerente';



}







function initSupervisorBellListeners() {



    if (!_isPrivilegedUser()) return;



    if (typeof db === 'undefined' || !db) return;







    ALL_LOBBIES.forEach(lobbyName => {



        if (_bellLobbyListeners[lobbyName]) return; // already listening



        const ref = db.ref('sessions/' + lobbyName + '/rows');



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



                const ref = db.ref('sessions/' + lobby + '/rows/' + rowIdx);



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



                const ref = db.ref('sessions/' + lobby + '/rows/' + rowIdx);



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











/**



 * peticiones.js



 * Unified Requestás (Peticiones) System



 * Replaces old Vacaciones and Estancias logic.



 */



var db = firebase.database();







// CALENDAR LOGIC (For Vendedores)



var petCurrentDate = new Date();



var currentMonth = petCurrentDate.getMonth();



var currentYear = petCurrentDate.getFullYear();



var selectedDatesSet = new Set();



var peticionesList = [];



var currentTabVendedor = 'activas';



var currentTabSupervisor = 'activas';



var editingPeticionId = null;







function formatDates(dates) {



    if (!dates) return '';



    if (dates.length === 0) return '';



    



    const formatted = dates.map(d => {



        const parts = d.split('-');



        if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;



        return d;



    });



    



    if (formatted.length === 1) return formatted[0];



    return `${formatted[0]} al ${formatted[formatted.length - 1]}`;



}







var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];







function renderCalendar() {



    const calendarDays = document.getElementById('calendarDays');



    const monthYearText = document.getElementById('currentMonthYear');



    if (!calendarDays || !monthYearText) return;







    calendarDays.innerHTML = '';



    monthYearText.textContent = `${monthNames[currentMonth]} ${currentYear}`;







    const firstDay = new Date(currentYear, currentMonth, 1).getDay();



    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();







    for (let i = 0; i < firstDay; i++) {



        const emptyDiv = document.createElement('div');



        emptyDiv.className = 'calendar-day empty';



        emptyDiv.style.visibility = 'hidden';



        calendarDays.appendChild(emptyDiv);



    }







    const today = new Date();



    today.setHours(0,0,0,0);







    for (let day = 1; day <= daysInMonth; day++) {



        const dayDiv = document.createElement('div');



        dayDiv.className = 'calendar-day';



        dayDiv.textContent = day;







        const loopDate = new Date(currentYear, currentMonth, day);



        loopDate.setHours(0,0,0,0);



        



        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;







        if (loopDate < today) {



            dayDiv.classList.add('disabled');



        } else {



            dayDiv.onclick = () => toggleDate(dayDiv, dateStr);



        }







        if (selectedDatesSet.has(dateStr)) {



            dayDiv.classList.add('selected');



        }







        calendarDays.appendChild(dayDiv);



    }



}







window.prevMonth = function() {



    currentMonth--;



    if (currentMonth < 0) {



        currentMonth = 11;



        currentYear--;



    }



    renderCalendar();



};







window.nextMonth = function() {



    currentMonth++;



    if (currentMonth > 11) {



        currentMonth = 0;



        currentYear++;



    }



    renderCalendar();



};







window.toggleDate = function(el, dateStr) {



    if (el.classList.contains('disabled')) return;



    



    if (selectedDatesSet.has(dateStr)) {



        selectedDatesSet.delete(dateStr);



        el.classList.remove('selected');



    } else {



        selectedDatesSet.add(dateStr);



        el.classList.add('selected');



    }



    updateDatesInput();



};







function updateDatesInput() {



    const input = document.getElementById('selectedDates');



    if (!input) return;



    if (selectedDatesSet.size === 0) {



        input.value = '';



        input.placeholder = 'Selecciona en el calendario...';



    } else {



        const sorted = Array.from(selectedDatesSet).sort();



        input.value = `${sorted.length} día(s): ${sorted[0]} ...`;



    }



}







// SUBMIT REQUEST (Vendedor)



window.submitReq = function() {



    if (!window.currentUser || !window.currentUserUid) {



        alert("Error: Usuario no identificado.");



        return;



    }



    



    const type = document.getElementById('reqType').value;



    const comment = document.getElementById('reqComment').value;



    const dateStart = document.getElementById('reqDateStart').value;



    const dateEnd = document.getElementById('reqDateEnd').value;



    



    if (!dateStart) {



        alert('Por favor selecciona la fecha de inicio.');



        return;



    }







    let datesArr = [];



    if (dateStart && dateEnd && dateEnd >= dateStart) {



        let currD = new Date(dateStart + 'T00:00:00');



        let endD = new Date(dateEnd + 'T00:00:00');



        while (currD <= endD) {



            let yyyy = currD.getFullYear();



            let mm = String(currD.getMonth() + 1).padStart(2, '0');



            let dd = String(currD.getDate()).padStart(2, '0');



            datesArr.push(yyyy + '-' + mm + '-' + dd);



            currD.setDate(currD.getDate() + 1);



        }



    } else {



        datesArr.push(dateStart);



    }



    



    const payload = {



        type: type,



        dates: datesArr,



        comment: comment,



        timestamp: Date.now(),



        name: window.currentUser,



        uid: window.currentUserUid,



        status: (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'PENDIENTE' : 'APROBADA'



    };







    if (window.loadingOverlay) window.loadingOverlay.style.display = 'flex';



    



    if (editingPeticionId) {



        const req = peticionesList.find(r => r.id === editingPeticionId);



        if(req) {



            payload.timestamp = req.timestamp;



            payload.status = req.status;



            payload.name = req.name;



            payload.uid = req.uid;



            payload.reason = req.reason || null;



        }







        db.ref('peticiones/' + editingPeticionId).update(payload).then(() => {



            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';



            document.getElementById('reqComment').value = '';



            document.getElementById('reqDateStart').value = '';



            document.getElementById('reqDateEnd').value = '';



            editingPeticionId = null;



            const btnSpan = document.querySelector('.glass-panel .btn-primary span');



            if (btnSpan) btnSpan.textContent = 'Enviar Petición';



        }).catch(err => {



            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';



            alert('Error: ' + err.message);



        });



    } else {



        const isAdminPanel = !(typeof isVendedoresPage !== 'undefined' && isVendedoresPage);



        db.ref('peticiones').push(payload).then((ref) => {



            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';



            document.getElementById('reqComment').value = '';



            document.getElementById('reqDateStart').value = '';



            document.getElementById('reqDateEnd').value = '';



            // Auto-approve for supervisor / mod / gerente (admin panel)



            if (isAdminPanel) {



                datesArr.forEach(dateStr => {



                    db.ref('horario_settings/excepciones').push().set({



                        vendorName: window.currentUser,



                        type: `Aprobado: ${type === 'dia_libre' ? 'Día Libre' : 'Vacaciones'}`,



                        rule: 'BLOQUEAR_DIA',



                        duration: 'temporal',



                        date: dateStr,



                        isActive: true



                    });



                });



                alert('✅ Petición guardada y aprobada automáticamente.');



            } else {



                alert('Petición enviada correctamente.');



            }



        }).catch(err => {



            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';



            alert('Error: ' + err.message);



        });



    }



};







window.editPeticion = function(id) {



    const req = peticionesList.find(r => r.id === id);



    if (!req) return;



    



    editingPeticionId = id;







    if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



        document.getElementById('reqType').value = req.type || 'dia_libre';



        if (req.dates && req.dates.length > 0) {



            document.getElementById('reqDateStart').value = req.dates[0];



            if (req.dates.length > 1) {



                document.getElementById('reqDateEnd').value = req.dates[req.dates.length - 1];



            } else {



                document.getElementById('reqDateEnd').value = '';



            }



        }



        document.getElementById('reqComment').value = req.comment || req.reason || '';



        



        const btnSpan = document.querySelector('.glass-panel .btn-primary span');



        if (btnSpan) btnSpan.textContent = 'Actualizar Petici\u00f3n';







        document.getElementById('reqType').scrollIntoView({behavior: 'smooth'});



        return;



    }







    const title = document.getElementById('manualModalTitle');



    if (title) title.innerHTML = '&#x1F4DD; Editar Petici\u00f3n';







    const sel = document.getElementById('manVendedor');



    if (sel) sel.innerHTML = '<option value="">Cargando vendedores...</option>';



    



    const mod = document.getElementById('manualModal');



    if (mod) mod.style.display = 'flex';



    



    const manType = document.getElementById('manType');



    if (manType) manType.value = req.type || 'dia_libre';



    const manDateStart = document.getElementById('manDateStart');



    const manDateEnd = document.getElementById('manDateEnd');



    if (manDateStart) manDateStart.value = req.dates && req.dates.length > 0 ? req.dates[0] : (req.dateStart || '');



    if (manDateEnd) manDateEnd.value = req.dates && req.dates.length > 1 ? req.dates[req.dates.length - 1] : (req.dateEnd || '');



    const manReason = document.getElementById('manReason');



    if (manReason) manReason.value = req.reason || req.comment || '';







    db.ref('users').once('value').then(snap => {



        if (sel) sel.innerHTML = '<option value="">Selecciona un vendedor...</option>';



        if (snap.exists()) {



            const usersObj = snap.val();



            let usersArr = Object.entries(usersObj).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');



            usersArr.sort((a, b) => {



                const nameA = (a[1].firstName + ' ' + (a[1].lastName || '')).trim().toUpperCase();



                const nameB = (b[1].firstName + ' ' + (b[1].lastName || '')).trim().toUpperCase();



                if (nameA < nameB) return -1;



                if (nameA > nameB) return 1;



                return 0;



            });



            usersArr.forEach(([uid, u]) => {



                if (u.firstName && u.firstName.trim() !== '') {



                    const opt = document.createElement('option');



                    opt.value = u.firstName; 



                    opt.textContent = u.firstName + (u.lastName ? ' ' + u.lastName : '');



                    if (sel) sel.appendChild(opt);



                }



            });



        }



        if (sel) sel.value = req.name;



    }).catch(err => {



        console.error(err);



        if (sel) sel.innerHTML = '<option value="">Error al cargar vendedores</option>';



    });



};







// FIREBASE LISTENER



db.ref('peticiones').on('value', snap => {



    peticionesList = [];



    if (snap.exists()) {



        snap.forEach(child => {



            peticionesList.push({ id: child.key, ...child.val() });



        });



    }



    // Sort by most recently requested by default



    peticionesList.sort((a, b) => b.timestamp - a.timestamp);



    



    if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



        renderVendedorPeticiones();



    } else {



        renderSupervisorPeticiones();



    }



});







// VENDEDOR RENDERING



window.switchTabVendedor = function(tab) {



    currentTabVendedor = tab;



    const tabs = document.querySelectorAll('.pet-tab');



    tabs.forEach(t => t.classList.remove('active'));



    event.target.classList.add('active');



    renderVendedorPeticiones();



};







function renderVendedorPeticiones() {



    const tbody = document.getElementById('vendedorPeticionesBody');



    if (!tbody) return;



    tbody.innerHTML = '';



    



    if (!window.currentUser) return;



    



    const todayStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());



    



    // Filter for current user



    let myReqs = peticionesList.filter(r => {



        if (r.uid && window.currentUserUid) return r.uid === window.currentUserUid;



        if (r.name && window.currentUser) {



            const rName = r.name.toUpperCase();



            const cName = window.currentUser.toUpperCase();



            return rName === cName || rName.startsWith(cName + ' ');



        }



        return false;



    });



    



    function parsePetDate(d) {



        if (!d) return "";



        if (d.includes('-') && d.split('-')[0].length === 4) return d;



        if (d.includes('/')) {



            const p = d.split('/');



            if (p.length === 3) return `${p[2]}-${p[1].padStart(2,'0')}-${p[0].padStart(2,'0')}`;



        }



        const engMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];



        const espMonths = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];



        const parts = d.split(' ');



        if (parts.length === 3) {



            const mStr = parts[1].toLowerCase();



            let monthIdx = engMonths.indexOf(mStr);



            if (monthIdx === -1) monthIdx = espMonths.indexOf(mStr);



            if (monthIdx !== -1) return `${parts[2]}-${String(monthIdx + 1).padStart(2,'0')}-${parts[0].padStart(2,'0')}`;



        }



        return d;



    }



    



    // Filter active/archived



    myReqs = myReqs.filter(r => {



        const allDatesPast = r.dates.every(d => parsePetDate(d) < todayStr);



        return currentTabVendedor === 'activas' ? !allDatesPast : allDatesPast;



    });







    if (myReqs.length === 0) {



        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #9ca3af; padding: 2rem;">No hay peticiones ' + currentTabVendedor + '</td></tr>';



        return;



    }







    myReqs.forEach(req => {



        const isVac = req.type === 'vacaciones';



        const typeHtml = isVac 



            ? '<span style="background:rgba(139, 92, 246, 0.15); color:#a78bfa; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;"><i class="fa-solid fa-plane"></i> Vacaciones</span>'



            : '<span style="background:rgba(59, 130, 246, 0.15); color:#60a5fa; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;"><i class="fa-solid fa-umbrella-beach"></i> Día Libre</span>';



            



        let statusHtml = '';



        if (req.status === 'APROBADA') {



            statusHtml = '<span style="background:rgba(16, 185, 129, 0.1); color:#10b981; border:1px solid rgba(16, 185, 129, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;">APROBADA</span>';



        } else if (req.status === 'RECHAZADA') {



            statusHtml = '<span style="background:rgba(239, 68, 68, 0.1); color:#ef4444; border:1px solid rgba(239, 68, 68, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;">RECHAZADA</span>';



        } else {



            statusHtml = '<span style="background:rgba(245, 158, 11, 0.1); color:#f59e0b; border:1px solid rgba(245, 158, 11, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;">PENDIENTE</span>';



        }



        



        let datesStr = '';



        if (req.dates.length === 1) {



            datesStr = req.dates[0];



        } else if (req.dates.length > 1) {



            datesStr = req.dates[0] + ' al ' + req.dates[req.dates.length - 1];



        }



        



        const tr = document.createElement('tr');



        tr.style = "border-bottom:1px solid #252525; transition: background 0.2s;";



        



        let actionsHtml = '<span style="color:#475569; font-size:0.8rem; font-style:italic;">Inmodificable</span>';



        if (req.status === 'PENDIENTE') {



            actionsHtml = '<button style="background: transparent; color: #f8fafc; border: 1px solid #f8fafc; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; margin-right: 5px; transition: 0.2s" onmouseover="this.style.background=\'#2563eb\'" onmouseout="this.style.background=\'#f8fafc\'" title="Editar" onclick="editPeticion(\'' + req.id + '\')">&#x270F;&#xFE0F;</button>' +



                          '<button style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 0.9rem; transition: 0.2s" onmouseover="this.style.background=\'#dc2626\'" onmouseout="this.style.background=\'#ef4444\'" title="Eliminar" onclick="deleteReq(\'' + req.id + '\')">&#x274C;</button>';



        }



        



        tr.innerHTML = '<td style="padding:1rem 0.5rem;">' + typeHtml + '</td>' +



                       '<td style="padding:1rem 0.5rem; font-weight:600; color:#e2e8f0;">' + datesStr + '</td>' +



                       '<td style="padding:1rem 0.5rem; color:#94a3b8;">' + (req.reason || req.comment || '-') + '</td>' +



                       '<td style="padding:1rem 0.5rem; text-align:center;">' + statusHtml + '</td>' +



                       '<td style="padding:1rem 0.5rem; text-align:right;">' + actionsHtml + '</td>';



        tbody.appendChild(tr);



    });



}







window.deleteReq = function(id) {



    Swal.fire({title: '¿Estás seguro de cancelar esta petición?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('peticiones/' + id).remove(); } });



};







// SUPERVISOR RENDERING



window.switchTabSupervisor = function(tab) {



    currentTabSupervisor = tab;



    const tabs = document.querySelectorAll('.pet-tab');



    tabs.forEach(t => t.classList.remove('active'));



    event.target.classList.add('active');



    renderSupervisorPeticiones();



};







function renderSupervisorPeticiones() {



    const tbody = document.getElementById('supervisorPeticionesBody'); // Matches the ID in historico.html Supervisor view



    if (!tbody) return;



    tbody.innerHTML = '';







    let pendientes = 0;



    let aprobadasDL = 0;



    let aprobadasVac = 0;



    



    peticionesList.forEach(r => {



        if (r.status === 'PENDIENTE') pendientes++;



        if (r.status === 'APROBADA') {



            if (r.type === 'dia_libre') aprobadasDL++;



            if (r.type === 'vacaciones') aprobadasVac++;



        }



    });



    



    if (document.getElementById('statSupPendientes')) document.getElementById('statSupPendientes').textContent = pendientes;



    if (document.getElementById('statSupDias')) document.getElementById('statSupDias').textContent = aprobadasDL;



    if (document.getElementById('statSupVac')) document.getElementById('statSupVac').textContent = aprobadasVac;



    



    const todayStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(new Date());



    



    function parsePetDate(d) {



        if (!d) return "";



        if (d.includes('-') && d.split('-')[0].length === 4) return d;



        if (d.includes('/')) {



            const p = d.split('/');



            if (p.length === 3) return `${p[2]}-${p[1].padStart(2,'0')}-${p[0].padStart(2,'0')}`;



        }



        const engMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];



        const espMonths = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];



        const parts = d.split(' ');



        if (parts.length === 3) {



            const mStr = parts[1].toLowerCase();



            let monthIdx = engMonths.indexOf(mStr);



            if (monthIdx === -1) monthIdx = espMonths.indexOf(mStr);



            if (monthIdx !== -1) return `${parts[2]}-${String(monthIdx + 1).padStart(2,'0')}-${parts[0].padStart(2,'0')}`;



        }



        return d;



    }



    



    let reqs = peticionesList.filter(r => {



        const allDatesPast = r.dates.every(d => parsePetDate(d) < todayStr);



        if (currentTabSupervisor === 'activas') {



            return !allDatesPast;



        } else {



            return allDatesPast;



        }



    });







    if (reqs.length === 0) {



        tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state-premium"><div class="empty-state-icon-wrapper"><i class="fa-solid fa-inbox"></i></div><h3>No hay peticiones ${currentTabVendedor}</h3><p>Todo al día.</p></div></td></tr>`;



        return;



    }







    reqs.forEach(req => {



        const typeStr = req.type === 'dia_libre' ? 'Día Libre' : 'Vacaciones';



        const typeBadge = "type-pill";



        const typeIcon = req.type === 'dia_libre' ? 'fa-mug-hot' : 'fa-umbrella-beach';



        



        let statusBadge = 'status-pill pendiente';



        let statusIcon = 'fa-hourglass-half';



        if (req.status === 'APROBADA') { statusBadge = 'status-pill aprobada'; statusIcon = 'fa-check'; }



        if (req.status === 'RECHAZADA') { statusBadge = 'status-pill rechazada'; statusIcon = 'fa-xmark'; }



        



        const reqDate = new Date(req.timestamp).toLocaleDateString('es-MX', {day: '2-digit', month: 'short', year: 'numeric'});



        



        const isResolved = req.status !== 'PENDIENTE';



        const opacity = isResolved ? 'opacity: 0.6;' : '';



        



        const reqName = req.name || 'Desconocido';



        const init = reqName.substring(0, 2).toUpperCase();



        



        const tr = document.createElement('tr');



        tr.style = opacity;



        



        tr.innerHTML = `



            <td style="text-align: center;">



                ${!isResolved ? `<input type="checkbox" class="pet-check" value="${req.id}">` : ''}



            </td>



            <td>



                <div class="vendor-name-cell">



                    <div class="avatar-bubble">${init}</div>



                    <strong>${reqName}</strong>



                </div>



            </td>



            <td><span class="${typeBadge}">${typeStr}</span></td>



            <td><strong>${formatDates(req.dates)}</strong></td>



            <td>${req.reason || req.comment || '-'}</td>



            <td><span style="color:var(--text-muted); font-size: 0.85rem;">${reqDate}</span></td>



            <td><span class="${statusBadge}">${req.status}</span></td>



            <td>



                ${!isResolved ? `



                    <div style="display: flex; gap: 0.4rem; justify-content: flex-end; flex-wrap: wrap;">



                        <button class="action-btn-sm edit" onclick="editPeticion('${req.id}')" title="Editar"><i class="fa-solid fa-pen"></i> Editar</button>



                        <button class="action-btn-sm approve" onclick="aproveReq('${req.id}')" title="Aprobar"><i class="fa-solid fa-check"></i> Aprobar</button>



                        <button class="action-btn-sm delete" onclick="rejectReq('${req.id}')" title="Rechazar"><i class="fa-solid fa-xmark"></i> Rechazar</button>



                        <button class="action-btn-sm delete" onclick="deleteReq('${req.id}')" title="Borrar"><i class="fa-solid fa-trash"></i> Borrar</button>



                    </div>



                ` : `



                    <div style="display: flex; gap: 0.4rem; justify-content: flex-end; flex-wrap: wrap;">



                        <button class="action-btn-sm revert" onclick="revertReq('${req.id}')"><i class="fa-solid fa-rotate-left"></i> Revertir</button>



                        <button class="action-btn-sm edit" onclick="editPeticion('${req.id}')" title="Editar"><i class="fa-solid fa-pen"></i> Editar</button>



                        <button class="action-btn-sm delete" onclick="deleteReq('${req.id}')" title="Borrar"><i class="fa-solid fa-trash"></i> Borrar</button>



                    </div>



                `}



            </td>



        `;



        tbody.appendChild(tr);



    });



}







window.aproveReq = function(id, skipConfirm = false) {



    const doApprove = () => {



        db.ref('peticiones/' + id).update({ status: 'APROBADA' }).then(() => {



            // Regla de Horario: Bloquear fechas (Excepciones)



            const req = peticionesList.find(r => r.id === id);



            if (req) {



                req.dates.forEach(dateStr => {



                    const excRef = db.ref('horario_settings/excepciones').push();



                    excRef.set({



                        vendorName: req.name,



                        type: `Aprobado: ${req.type === 'dia_libre' ? 'Día Libre' : 'Vacaciones'}`,



                        rule: 'BLOQUEAR_DIA',



                        duration: 'temporal', // Treated as temporary exception for the date



                        date: dateStr,



                        isActive: true



                    });



                });



            }



        });



    };







    if (skipConfirm) {



        doApprove();



    } else {



        Swal.fire({



            title: '¿Estás seguro de aprobar esta petición? Se registrarán las fechas como excepciones en el horario de este vendedor.',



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



                doApprove();



            }



        });



    }



};







window.rejectReq = function(id) {



    Swal.fire({title: '¿Estás seguro de rechazar esta petición?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('peticiones/' + id).update({ status: 'RECHAZADA' }); } });



};







window.revertReq = function(id) {



    Swal.fire({title: '¿Revertir a estado PENDIENTE?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('peticiones/' + id).update({ status: 'PENDIENTE' }); } });



};







window.toggleAllSupervisorChecks = function(source) {



    const checkboxes = document.querySelectorAll('.pet-check');



    checkboxes.forEach(cb => cb.checked = source.checked);



};







window.approveSelectedRequestás = function() {



    const checked = document.querySelectorAll('.pet-check:checked');



    if (checked.length === 0) {



        alert('Selecciona al menos una petición.');



        return;



    }



    Swal.fire({title: `¿Aprobar ${checked.length} peticiones seleccionadas?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        checked.forEach(cb => {



            window.aproveReq(cb.value, true);



        });



    } });



};







window.rejectSelectedRequestás = function() {



    const checked = document.querySelectorAll('.pet-check:checked');



    if (checked.length === 0) {



        alert('Selecciona al menos una petición.');



        return;



    }



    Swal.fire({title: `¿Rechazar ${checked.length} peticiones seleccionadas?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        checked.forEach(cb => {



            db.ref('peticiones/' + cb.value).update({ status: 'RECHAZADA' });



        });



    } });



};







// INITIALIZE CALENDAR



document.addEventListener('DOMContentLoaded', () => {



    setTimeout(() => {



        renderCalendar();



        



        // Show correct view based on role



        if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



            const vView = document.getElementById('peticionesVendedorView');



            if (vView) vView.style.display = 'block';



        } else {



            const sView = document.getElementById('peticionesSupervisorView');



            if (sView) sView.style.display = 'block';



        }



    }, 1000);



});







window.populateManualModal = function() {



    editingPeticionId = null;



    const title = document.getElementById('manualModalTitle');



    if (title) title.innerHTML = '&#x1F4DD; Crear Petición Manual';







    const manType = document.getElementById('manType');



    if (manType) manType.value = 'dia_libre';



    const manDateStart = document.getElementById('manDateStart');



    if (manDateStart) manDateStart.value = '';



    const manDateEnd = document.getElementById('manDateEnd');



    if (manDateEnd) manDateEnd.value = '';



    const manReason = document.getElementById('manReason');



    if (manReason) manReason.value = '';







    const sel = document.getElementById('manVendedor');



    if (sel) {



        sel.value = '';



        sel.innerHTML = '<option value="">Cargando vendedores...</option>';



    }



    



    const mod = document.getElementById('manualModal');



    if (mod) mod.style.display = 'flex';



    



    db.ref('users').once('value').then(snap => {



        if (sel) sel.innerHTML = '<option value="">Selecciona un vendedor...</option>';



        if (snap.exists()) {



            const usersObj = snap.val();



            let usersArr = Object.entries(usersObj).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');



            usersArr.sort((a, b) => {



                const nameA = `${a[1].firstName} ${a[1].lastName || ''}`.trim().toUpperCase();



                const nameB = `${b[1].firstName} ${b[1].lastName || ''}`.trim().toUpperCase();



                if (nameA < nameB) return -1;



                if (nameA > nameB) return 1;



                return 0;



            });



            usersArr.forEach(([uid, u]) => {



                if (u.firstName && u.firstName.trim() !== '') {



                    const opt = document.createElement('option');



                    opt.value = u.firstName; 



                    opt.textContent = u.firstName + (u.lastName ? ' ' + u.lastName : '');



                    if (sel) sel.appendChild(opt);



                }



            });



        }



    }).catch(err => {



        console.error(err);



        if (sel) sel.innerHTML = '<option value="">Error al cargar vendedores</option>';



    });



};



window.submitManualReq = function() {



    const name = document.getElementById('manVendedor').value;



    const type = document.getElementById('manType').value;



    const start = document.getElementById('manDateStart').value;



    const end = document.getElementById('manDateEnd').value;



    const reason = document.getElementById('manReason').value;







    if (!name || !start) {



        alert('Por favor selecciona un vendedor y al menos la Fecha Inicial.');



        return;



    }







    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];



    function formatDate(dateStr) {



        if (!dateStr) return null;



        const d = new Date(dateStr + 'T12:00:00');



        if (isNaN(d.getTime())) return null;



        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;



    }







    const datesArr = [];



    if (!end || end === start) {



        const f = formatDate(start);



        if (f) datesArr.push(f);



    } else {



        const d1 = new Date(start + 'T12:00:00');



        const d2 = new Date(end + 'T12:00:00');



        if (d1 > d2) {



            alert('La Fecha Inicial no puede ser posterior a la Fecha Final.');



            return;



        }



        let current = new Date(d1);



        while (current <= d2) {



            datesArr.push(`${current.getDate()} ${months[current.getMonth()]} ${current.getFullYear()}`);



            current.setDate(current.getDate() + 1);



        }



    }







    if (datesArr.length === 0) {



        alert('Fechas invlidas.');



        return;



    }







    const payload = {



        name: name,



        type: type,



        dates: datesArr,



        reason: reason



    };







    if (editingPeticionId) {



        db.ref('peticiones/' + editingPeticionId).update(payload).then(() => {



            alert('Petición actualizada con ?xito.');



            document.getElementById('manualModal').style.display = 'none';



        }).catch(err => {



            console.error(err);



            alert('Error al actualizar la petici?n.');



        });



    } else {



        payload.status = 'PENDIENTE';



        payload.timestamp = firebase.database.ServerValue.TIMESTAMP;



        payload.isManual = true;



        



        db.ref('peticiones').push().set(payload).then(() => {



            alert('Petición manual creada con ?xito.');



            document.getElementById('manualModal').style.display = 'none';



        }).catch(err => {



            console.error(err);



            alert('Error al crear la petici?n.');



        });



    }



};







// Identificar si estamos en Vendedores o Supervisores



var isVendedoresPage = window.location.pathname.toLowerCase().includes('vendedores');







// Theme Logic



var btnToggleTheme = (document.getElementById('themeToggleBtn') || document.getElementById('btnToggleTheme'));



var themeText = document.getElementById('themeText');



var currentTheme = localStorage.getItem('powerline_theme') || 'dark';







function applyTheme(theme) {



    if (theme === 'dark') {



        document.documentElement.setAttribute('data-theme', 'dark');



        document.body.classList.add('dark-mode');



        if(themeText) themeText.textContent = 'Modo Claro';



        if(btnToggleTheme) btnToggleTheme.querySelector('span').textContent = '☀️';



    } else {



        document.documentElement.removeAttribute('data-theme');



        document.body.classList.remove('dark-mode');



        if(themeText) themeText.textContent = 'Modo Oscuro';



        if(btnToggleTheme) btnToggleTheme.querySelector('span').textContent = '🌙';



    }



}



applyTheme(currentTheme);







if (btnToggleTheme) {



    btnToggleTheme.addEventListener('click', () => {



        currentTheme = currentTheme === 'light' ? 'dark' : 'light';



        localStorage.setItem('powerline_theme', currentTheme);



        applyTheme(currentTheme);



    });



}







// Sidebar Navigation Logic



var currentDashboardView = 'resultados';







function showView(viewId) {



    const _rStr = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_view_' + _rStr, viewId);



    if (document.getElementById('viewPodio')) document.getElementById('viewPodio').classList.add('hidden');



    if (document.getElementById('viewResultados')) document.getElementById('viewResultados').classList.add('hidden');



    if (document.getElementById('viewVacaciones')) document.getElementById('viewVacaciones').classList.add('hidden');



    if (document.getElementById('viewPeticiones')) document.getElementById('viewPeticiones').classList.add('hidden');



    if (document.getElementById('viewEstancias')) document.getElementById('viewEstancias').classList.add('hidden');



    if (document.getElementById('viewHorario')) document.getElementById('viewHorario').classList.add('hidden');



    if (document.getElementById('viewUsuarios')) document.getElementById('viewUsuarios').classList.add('hidden');



    if (document.getElementById('viewPremios')) document.getElementById('viewPremios').classList.add('hidden');



    if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.add('hidden');



    // Deactivate all main nav links



    if (document.getElementById('navPodio')) document.getElementById('navPodio').classList.remove('active');



    if (document.getElementById('navResultados')) document.getElementById('navResultados').classList.remove('active');



    if (document.getElementById('navVacacionesMain')) document.getElementById('navVacacionesMain').classList.remove('active');



    



    if (viewId === 'podio') {



        currentDashboardView = 'podio';



        if (document.getElementById('viewPodio')) document.getElementById('viewPodio').classList.remove('hidden');



        if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.remove('hidden');



        if (document.getElementById('navPodio')) document.getElementById('navPodio').classList.add('active');



    } else if (viewId === 'resultados') {



        currentDashboardView = 'resultados';



        if (document.getElementById('viewResultados')) document.getElementById('viewResultados').classList.remove('hidden');



        if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.remove('hidden');



        if (document.getElementById('navResultados')) document.getElementById('navResultados').classList.add('active');



    } else if (viewId === 'vacaciones') {



        if (document.getElementById('viewVacaciones')) document.getElementById('viewVacaciones').classList.remove('hidden');



        if (document.getElementById('navVacacionesGroup')) document.getElementById('navVacacionesGroup').classList.add('active');



        // Clear sublinks for dashboard



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'peticiones') {



        if (document.getElementById('viewPeticiones')) document.getElementById('viewPeticiones').classList.remove('hidden');



        if (document.getElementById('navPeticionesMain')) document.getElementById('navPeticionesMain').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



        



        // Ensure the correct sub-view is visible



        if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



            if (document.getElementById('peticionesVendedorView')) document.getElementById('peticionesVendedorView').style.display = 'block';



        } else {



            if (document.getElementById('peticionesSupervisorView')) document.getElementById('peticionesSupervisorView').style.display = 'block';



        }



    } else if (viewId === 'estancias') {



        if (document.getElementById('viewEstancias')) document.getElementById('viewEstancias').classList.remove('hidden');



        if (document.getElementById('navEstanciaGroup')) document.getElementById('navEstanciaGroup').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'horario') {



        if (document.getElementById('viewHorario')) document.getElementById('viewHorario').classList.remove('hidden');



        if (document.getElementById('navHorarioGroup')) document.getElementById('navHorarioGroup').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'usuarios') {



        if (document.getElementById('viewUsuarios')) document.getElementById('viewUsuarios').classList.remove('hidden');



        if (document.getElementById('navUsuariosMain')) document.getElementById('navUsuariosMain').classList.add('active');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    } else if (viewId === 'premios') {



        if (document.getElementById('viewPremios')) document.getElementById('viewPremios').classList.remove('hidden');



        document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    }



}







window.togglePodioMenu = function() {



    const menu = document.getElementById('podioSubMenu');



    const arrow = document.getElementById('podioArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







window.toggleHorarioMenu = function() {



    const menu = document.getElementById('horarioSubMenu');



    const arrow = document.getElementById('horarioArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







window.showHorario = function(type, element) {



    showView('horario');



    const _rStr2 = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_view_' + _rStr2, 'horario');



    localStorage.setItem('powerline_last_hor_tab_' + _rStr2, type);



    



    // Highlight active sublink



    document.querySelectorAll('#horarioSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) {



        element.classList.add('active');



    }







    const titleEl = document.getElementById('horarioTitle');



    const subEl = document.getElementById('horarioSubtitle');



    const contentEl = document.getElementById('horarioContent');



    const btnGen = document.getElementById('btnGenerarHorario');



    const btnPub = document.getElementById('btnPublicarHorario');



    const btnDesc = document.getElementById('btnDescargarHorario');







    if (type === 'Generador') {



        if(titleEl) titleEl.innerHTML = '<span onclick="if(window.triggerNinjaMode) window.triggerNinjaMode(this)" style="cursor: pointer; user-select: none; display: inline-block;">&#x1F4C5;</span> Generador Semanal';



        if(subEl) subEl.innerHTML = 'Crea y publica el horario de la pr\u00f3xima semana.';



        if(btnGen) btnGen.style.display = 'block';



        if(btnPub) btnPub.style.display = 'block';



        if(btnDesc) btnDesc.style.display = 'block';



        if(contentEl) {



            contentEl.innerHTML = `



                <div style="background: var(--bg-main); padding: 1.5rem; border-radius: 12px; border: 1px solid #2D2D2D; margin-bottom: 2rem;">



                    <h3 style="color: var(--text-main); margin-top: 0; margin-bottom: 1rem;">&#x1F4C5; Selecciona la Semana a Generar</h3>



                    <input type="week" id="horarioWeekPicker" class="stat-input" style="width: 100%; max-width: 300px; padding: 0.8rem; border-radius: 8px; background: #0A0A0A; color: var(--text-main); border: 1px solid #4b5563;">



                </div>



                <div id="horarioContentArea">



                    <h3 style="color: #9ca3af; text-align: center; margin-top: 3rem;">Grilla del Horario (Próximamente)</h3>



                </div>



            `;



        }



    } else if (type === 'Variables') {



        if(titleEl) titleEl.innerHTML = '&#x2699;&#xFE0F; Reglas y Variables';



        if(subEl) subEl.innerHTML = 'Ingresa las proyecciones de Afectos (Salidas) para la pr\u00f3xima semana.';



        if(btnGen) btnGen.style.display = 'none';



        if(btnPub) btnPub.style.display = 'none';



        if(btnDesc) btnDesc.style.display = 'none';



        if(contentEl) {



            contentEl.innerHTML = `



                <div style="background: var(--bg-main); padding: 1.5rem; border-radius: 12px; border: 1px solid #2D2D2D;">



                    <h3 style="color: var(--text-main); margin-top: 0; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">



                        &#x1F4CA; Proyecci\u00f3n de Afectos (Salidas)



                    </h3>



                    <p style="color: #9ca3af; font-size: 0.9rem; margin-bottom: 1.5rem;">Ingresa la cantidad de afectos proyectados por día para cada lobby. Esto dictará cuántos vendedores se asignarán a cada hotel.</p>



                    



                    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.2rem; padding: 0.8rem 1rem; background: #0A0A0A; border-radius: 8px; border: 1px solid #f8fafc; flex-wrap: wrap;">



                        <label style="color: #60a5fa; font-weight: bold; font-size: 0.9rem; white-space: nowrap;">&#x1F4C5; Semana a configurar:</label>



                        <input type="week" id="horarioVariablesWeek" style="background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 0.5rem 0.8rem; border-radius: 6px; flex: 1; min-width: 160px;" onchange="onVariablesWeekChange()">



                        <span id="horarioVariablesDateRange" style="color: #10b981; font-weight: bold; font-size: 0.95rem;"></span>



                        <span style="color: #64748b; font-size: 0.8rem; margin-left: auto;">Los afectos y los días de descanso se guardan por semana</span>



                    </div>







                    <div style="display: flex; justify-content: flex-end; align-items: center; margin-bottom: 1rem; gap: 1rem; flex-wrap: wrap;">



                        <span style="color: var(--text-muted); font-size: 0.85rem; font-weight: bold;">Buffer (Cantidad a Restar):</span>



                        <div style="display: flex; align-items: center; gap: 0.5rem;">



                            <label style="color: #9ca3af; font-size: 0.8rem;">Nizuc:</label>



                            <input type="number" id="bufferNizuc" value="15" min="0" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                        </div>



                        <div style="display: flex; align-items: center; gap: 0.5rem;">



                            <label style="color: #9ca3af; font-size: 0.8rem;">Sunrise:</label>



                            <input type="number" id="bufferSunrise" value="15" min="0" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                        </div>



                        <div style="display: flex; align-items: center; gap: 0.5rem;">



                            <label style="color: #9ca3af; font-size: 0.8rem;">The Grand:</label>



                            <input type="number" id="bufferGrand" value="15" min="0" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                        </div>



                    </div>



                    



                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;" id="afectosFormsContainer">



                        <!-- Generado por JS -->



                    </div>







                    <div style="margin-top: 2rem; display: flex; justify-content: flex-end;">



                        <button onclick="saveAll()" class="btn btn-primary" style="background: transparent; padding: 0.8rem 2rem; font-size: 1.1rem; border-radius: 8px; border: 1px solid #f8fafc; color: #f8fafc">



                            &#x1F4BE; Guardar Proyecciones y Reglas



                        </button>



                    </div>



                </div>







                <div style="background: var(--bg-main); padding: 1.5rem; border-radius: 12px; border: 1px solid #2D2D2D; margin-top: 2rem;">



                    <h3 style="color: var(--text-main); margin-top: 0; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">



                        &#x2699;&#xFE0F; Reglas del Algoritmo



                    </h3>



                    



                    <div id="reglasAlgoritmoGrid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">



                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418; position: relative;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Jerarquía de Lobbies</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 0.5rem;">De mayor a menor prioridad para asignación.</p>



                            <ol style="color: var(--text-main); padding-left: 1.2rem; font-size: 0.95rem; margin: 0; margin-bottom: 1rem;">



                                <li>The Grand / Sunrise (Equivalentes)</li>



                                <li>Nizuc</li>



                            </ol>



                            <div style="border-top: 1px solid #2D2D2D; padding-top: 0.8rem; margin-top: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem; display: block; margin-bottom: 0.3rem;">Umbral para Invertir Prioridad</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitUmbralSalidas" value="40" min="0" style="width: 60px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">diferencia de salidas</span>



                                </div>



                            </div>



                        </div>



                        



                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418;">



                            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); padding: 0.8rem; border-radius: 6px; margin-bottom: 0.5rem;">



                                <p style="color: #10b981; font-size: 0.85rem; font-weight: bold; margin-bottom: 0.3rem;">✅ Top Sellers Desactivado</p>



                                <p style="color: #94a3b8; font-size: 0.8rem; margin: 0;">La asignación prioritaria de lobbies por volumen de ventas está deshabilitada temporalmente porque no hay estadísticas. Todos los vendedores compiten equitativamente por los lobbies bajo las reglas de máximo de días.</p>



                            </div>



                        </div>







                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418;">



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">



                                <h4 style="color: var(--text-muted); margin: 0;">Política de Días de Descanso</h4>



                                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">



                                    <input type="checkbox" id="policyDaysOffEnabled" checked style="accent-color: #10b981; width: 16px; height: 16px;">



                                    <span style="color: #9ca3af; font-size: 0.85rem;">Habilitar</span>



                                </label>



                            </div>



                            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); padding: 0.8rem; border-radius: 6px; margin-bottom: 0.5rem;">



                                <p style="color: #10b981; font-size: 0.85rem; font-weight: bold; margin-bottom: 0.3rem;">✅ Sistema por Descanso dinámico</p>



                                <p style="color: #94a3b8; font-size: 0.8rem; margin: 0;">Los descansos se asignan dinámicamente con base en las necesidades de la operación:<br><br>



                                • <b>Base Obligatoria:</b> Todos tienen mínimo 1 descanso garantizado.<br>



                                • <b>Descansos Adicionales (2do y 3ero):</b> Se otorgan extra si el volumen de la operación es bajo (plantilla sobrante).<br>



                                • <b>Prioridad:</b> En la asignacin de descansos extra, la preferencia se basa en el <b>Tier</b> del usuario.</p>



                            </div>



                        </div>







                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">&#x2696;&#xFE0F; Equilibrio por Aúntigüedad</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 0.8rem;">El sistema distribuye turnos equitativamente basándose en las asignaciones semanales.</p>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 0;">En caso de empate (mismo número de turnos), el sistema utiliza la <strong style="color: #f8fafc;">Aúntigüedad</strong> (meses) registrada en el perfil del usuario para priorizar a los más veteranos.</p>



                        </div>







                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">L\u00edmites por Vendedor</h4>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos The Grand</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitMaxGrand" value="3" min="1" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos Sunrise</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitMaxSunrise" value="3" min="1" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Turnos 6:00 a.m.</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limit6amMin" value="0" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limit6am" value="2" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <span style="color: #64748b; font-size: 0.8rem; padding-left: 1rem;">↳ Excluir al Top N:</span>



                                <input type="number" id="limit6amExcluirTop" value="0" min="0" max="10" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Roles Cierre (*)</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limitCierreMin" value="0" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitCierre" value="2" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Roles Encargado (E)</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limitEMin" value="0" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitE" value="2" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                            <div style="display: flex; justify-content: space-between; align-items: center;">



                                <label style="color: var(--text-main); font-size: 0.9rem; flex: 1;">Roles Earlys (EA)</label>



                                <div style="display: flex; gap: 0.5rem; align-items: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Min</span>



                                    <input type="number" id="limitEAMin" value="0" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #64748b; font-size: 0.8rem;">Max</span>



                                    <input type="number" id="limitEA" value="2" min="0" max="7" style="width: 45px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                </div>



                            </div>



                        </div>







                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418; margin-top: 1.5rem;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Regla: Turnos 6:00 a.m. por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">¿Cuántos turnos de 6:00 a.m. se necesitan según las salidas que tenga el hotel?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol6am_1" value="15" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol6am_1_reps" value="1" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 6am</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol6am_2" value="30" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol6am_2_reps" value="2" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 6am</span>



                                </div>



                            </div>







                            <div style="display: flex; justify-content: space-between; align-items: center;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol6am_3" value="50" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol6am_3_reps" value="3" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 6am</span>



                                </div>



                            </div>



                        </div>







                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418; margin-top: 1.5rem;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Regla: Turnos 7:00 a.m. por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">¿Cuántos turnos de 7:00 a.m. se necesitan según las salidas que tenga el hotel?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol7am_1" value="15" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol7am_1_reps" value="1" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 7am</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol7am_2" value="30" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol7am_2_reps" value="2" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 7am</span>



                                </div>



                            </div>







                            <div style="display: flex; justify-content: space-between; align-items: center;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVol7am_3" value="50" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVol7am_3_reps" value="3" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps a las 7am</span>



                                </div>



                            </div>



                        </div>







                        <div style="background: #0A0A0A; padding: 1rem; border-radius: 8px; border: 1px solid #141418; margin-top: 1.5rem;">



                            <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem;">Regla: Turnos de Cierre (*) por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">¿Cuántos turnos de cierre se necesitan según las salidas que tenga el hotel?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVolCierre_1" value="50" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVolCierre_1_reps" value="1" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps de cierre</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVolCierre_2" value="120" style="width: 50px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">&rarr;</span>



                                    <input type="number" id="limitVolCierre_2_reps" value="2" style="width: 40px; background: #141418; border: 1px solid #2D2D2D; color: var(--text-main); padding: 4px; border-radius: 4px; text-align: center;">



                                    <span style="color: #9ca3af; font-size: 0.8rem;">reps de cierre</span>



                                </div>



                            </div>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">



                                <label style="color: var(--text-muted); font-size: 0.85rem;">Si las salidas superan los:</label>



                                <div style="display: flex; align-items: center; gap: 0.5rem;">



                                    <input type="number" id="limitVolCierre_3" value="135" class="js-input" style="width: 50px; text-align: center;">



                                    <span class="js-label-muted">&rarr;</span>



                                    <input type="number" id="limitVolCierre_3_reps" value="3" class="js-input" style="width: 40px; text-align: center;">



                                    <span class="js-label-muted">reps de cierre</span>



                                </div>



                            </div>



                        </div>







                        <div class="js-rules-card-alt">



                            <h4 class="js-label" style="margin-top: 0; margin-bottom: 1rem;">Regla: Ratio de Vendedores por Volumen</h4>



                            <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">ACuél es la proporción deseada de vendedores regulares por cantidad de salidas?</p>



                            



                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; flex-wrap: wrap; gap: 0.5rem;">



                                <label class="js-label" style="font-size: 0.85rem;">Por cada:</label>



                                <div style="display: flex; align-items: center; gap: 0.3rem; flex-wrap: wrap;">



                                    <input type="number" id="limitRatioSalidasMin" value="13" step="0.1" class="js-input" style="width: 48px; text-align: center;">



                                    <span class="js-label-muted">a</span>



                                    <input type="number" id="limitRatioSalidasMax" value="15" step="0.1" class="js-input" style="width: 48px; text-align: center;">



                                    <span class="js-label-muted">salidas &rarr;</span>



                                    <input type="number" id="limitRatioVendedores" value="1" class="js-input" style="width: 40px; text-align: center;">



                                </div>



                            </div>



                            



                            <hr style="border-color: #2D2D2D; margin: 1.5rem 0;">



                            



                            <div style="display: flex; flex-direction: column; gap: 0.5rem;">



                                <label style="display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); font-weight: bold; cursor: pointer;">



                                    <input type="checkbox" id="limitElasticEnabled" style="accent-color: #f8fafc; width: 16px; height: 16px;">



                                    Activar Algoritmo Elástico para Descansos Extras



                                </label>



                                <p style="color: #94a3b8; font-size: 0.75rem; margin-top: 0; line-height: 1.4;">



                                    Si está activo, el sistema dará más descansos extras en días lentos y menos descansos en días pesados. 



                                    Usa el ratio <strong>Máximo</strong> (holgado) cuando las salidas totales del día sean menores al umbral, 



                                    y el ratio <strong>Mínimo</strong> (estáricto) cuando superen el umbral.



                                </p>



                                <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">



                                    <label class="js-label" style="font-size: 0.85rem;">Umbral Global de Alta Ocupación:</label>



                                    <input type="number" id="limitElasticThreshold" value="250" class="js-input" style="width: 60px; text-align: center;">



                                    <span class="js-label-muted">salidas en total</span>



                                </div>



                            </div>



                        </div>



                    </div>



                    



                    <div class="js-rules-card" style="border: 1px solid var(--primary);">



                        <h4 style="color: #60a5fa; margin-top: 0; margin-bottom: 0.3rem; display: flex; align-items: center; gap: 0.5rem;">



                            &#x1F46E; D\u00edas de Descanso de Supervisores



                        </h4>



                        <p style="color: #64748b; font-size: 0.8rem; margin-bottom: 1rem;">El día que descanse el supervisor, el algoritmo asignar\u00e1 +1 vendedor a ese lobby. El supervisor <strong style="color: var(--text-muted);">nunca aparece</strong> en el horario pero s\u00ed cuenta como cuerpo en piso los días que trabaja.</p>



                        



                        <div id="supDescansoContainer" style="display: flex; flex-direction: column; gap: 0.7rem;">



                            <div style="color: #64748b; font-size: 0.85rem; text-align: center;">Cargando...</div>



                        </div>



                    </div>



                    



                    <div style="margin-top: 1.5rem; display: flex; justify-content: flex-end;">



                        <button onclick="saveAll()" class="btn btn-primary" style="background: transparent; color: #10b981; padding: 0.8rem 2rem; font-size: 1rem; border-radius: 8px; font-weight: bold; display: flex; align-items: center; gap: 0.5rem; cursor: pointer; border: 1px solid #10b981">



                            &#x1F4BE; Aplicar Cambios al Algoritmo



                        </button>



                    </div>







                    <div class="js-rules-card">



                        <h4 style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">



                            &#x1F6A7; Excepciones (Casos Especiales)



                        </h4>



                        



                        <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1rem; flex-wrap: wrap;">



                            <select id="excVendor" class="js-select-wide" style="flex: 1; min-width: 200px;">



                                <option value="">Selecciona un vendedor...</option>



                            </select>



                            <select id="excRuleType" onchange="window.onExcRuleChange()" class="js-select-wide" style="flex: 1; min-width: 180px;">



                                <option value="BLOQUEAR_TURNO">Bloquear un Turno (Por Días)</option>



                                  <option value="FORZAR_TRABAJO">Forzar Día de Trabajo</option>



                                <option value="SEPARAR">No juntar con...</option>



                                <option value="CANTIDAD_DESCANSOS">Fijar Cantidad de Descansos</option>



                                </select>



                            <select id="excTargetVendor" class="js-select-wide" style="display: none; flex: 1; min-width: 180px;">



                                <option value="">Seleccionar persona...</option>



                            </select>



                            <select id="excDaysAmount" class="js-select-wide" style="display: none; flex: 1; min-width: 180px;">



                                <option value="1">1 Día de Descanso</option>



                                <option value="2">2 Días de Descanso</option>



                            </select>



                            <select id="excRankType" class="js-select-wide" style="display: none; flex: 1; min-width: 180px;">



                                <option value="VETERANO">Fuerte / Veterano</option>



                                <option value="NOVATO">Novato / Menos Fuerte</option>



                            </select>



                            



                            <div id="excShiftOptions" class="js-shift-container" style="display: flex; gap: 0.8rem; align-items: center; flex-wrap: wrap; flex: 2; min-width: 350px;">



                                <select id="excShift" class="js-select" style="border-color: var(--primary);">



                                    <option value="6am">6am</option>



                                    <option value="7am">7am</option>



                                </select>



                                <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; font-size: 0.8rem; color: var(--text-main);">



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Lunes" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Lu</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Martes" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Ma</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Miércoles" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Mi</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Jueves" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Ju</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Viernes" checked style="accent-color: var(--primary); width: 16px; height: 16px;"> Vi</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Sábado" style="accent-color: var(--primary); width: 16px; height: 16px;"> Sa</label>



                                    <label style="cursor:pointer; display: flex; align-items: center; gap: 0.2rem;"><input type="checkbox" class="excDayChk" value="Domingo" style="accent-color: var(--primary); width: 16px; height: 16px;"> Do</label>



                                </div>



                            </div>



                            <button onclick="addExcepcion()" class="btn btn-primary" style="background: transparent; padding: 0.6rem 1.5rem; border-radius: 6px; border: 1px solid #10b981; color: #10b981">&#x2795; Agregar</button>



                        </div>



                        



                        <div id="excepcionesList" style="display: flex; flex-direction: column; gap: 0.5rem;">



                            <div style="color: #64748b; font-size: 0.9rem;">Cargando excepciones...</div>



                        </div>



                        </div>



                    </div>



                </div>



            `;



            



            // Auto-select week: If Sunday, jump to next week



            const weekInput = document.getElementById('horarioVariablesWeek');



            if (weekInput) {



                let d = new Date();



                if (d.getDay() === 0) d.setDate(d.getDate() + 1); // jump to Monday



                d.setHours(0, 0, 0, 0);



                d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);



                const week1 = new Date(d.getFullYear(), 0, 4);



                const weekNum = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);



                weekInput.value = `${d.getFullYear()}-W${weekNum.toString().padStart(2, '0')}`;



                



                const rangeSpan = document.getElementById('horarioVariablesDateRange');



                if (rangeSpan) rangeSpan.innerText = window.getWeekDateRangeStr(weekInput.value);



            }







            renderAfectosForm();



            loadLimites();



            setTimeout(window.initLocks, 100);



            loadExcepciones();



            renderSupDescanso();



        }



    } else if (type === 'Semanal') {



        if(titleEl) titleEl.innerHTML = '&#x1F4C5; Horario Semanal';



        if(subEl) subEl.innerHTML = 'Consulta el horario grupal publicado.';



        if(btnGen) btnGen.style.display = 'none';



        if(btnPub) btnPub.style.display = 'none';



        if(btnDesc) btnDesc.style.display = 'block';



        if (typeof window.loadPublishedHorario === 'function') {



            window.loadPublishedHorario();



        } else {



            if(contentEl) contentEl.innerHTML = '<h3 style="color: #9ca3af; text-align: center; margin-top: 3rem;">Aún no hay un horario publicado para esta semana.</h3>';



        }



    }



};







window.toggleResultadosMenu = function() {



    const menu = document.getElementById('resultadosSubMenu');



    const arrow = document.getElementById('resultadosArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







// Variables para Horario



var diasSemana = ['Lunes', 'Martes', 'Mi\u00e9rcoles', 'Jueves', 'Viernes', 'S\u00e1bado', 'Domingo'];



var lobbiesConfig = [



    { id: 'grand', name: 'The Grand', color: '#10b981', sup: 'Pancho' },



    { id: 'sunrise', name: 'Sunrise', color: '#8b5cf6', sup: 'Jos' },



    { id: 'nizuc', name: 'Nizuc', color: '#f59e0b', sup: 'Montse' }



];







window.getWeekDateRangeStr = function(weekInput) {



    if (!weekInput) return '';



    const year = parseInt(weekInput.substring(0, 4));



    const week = parseInt(weekInput.substring(6));



    var simple = new Date(year, 0, 1 + (week - 1) * 7);



    var dow = simple.getDay();



    var ISOweekStart = simple;



    if (dow <= 4)



        ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



    else



        ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



    



    const monday = ISOweekStart;



    const sunday = new Date(monday);



    sunday.setDate(sunday.getDate() + 6);



    



    return `(Lunes ${monday.toLocaleDateString('es-ES', {day: '2-digit', month:'short'})} - Domingo ${sunday.toLocaleDateString('es-ES', {day:'2-digit', month:'short', year:'numeric'})})`;



};







// Cuando cambia la semana, recargar afectos y supervisores



window.onVariablesWeekChange = function() {



    const wInput = document.getElementById('horarioVariablesWeek');



    const rangeSpan = document.getElementById('horarioVariablesDateRange');



    if (wInput && rangeSpan) rangeSpan.innerText = getWeekDateRangeStr(wInput.value);



    



    renderAfectosForm();



    renderSupDescanso();



    loadLimites();



};







window.renderSupDescanso = function() {



    const container = document.getElementById('supDescansoContainer');



    if (!container) return;







    const weekInput = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    const weekId = weekInput ? `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}` : 'global';







    // Cargar supervisores desde Firebase y datos guardados en paralelo



    Promise.all([



        db.ref('users').once('value'),



        db.ref(`horario_settings/sup_descanso/${weekId}`).once('value')



    ]).then(([snapUsers, snapSaved]) => {



        const usersData = snapUsers.val() || {};



        const savedData = snapSaved.val() || {};







        // Filtrar solo supervisores



        const sups = [];



        Object.keys(usersData).forEach(uid => {



            const u = usersData[uid];



            if ((u.role === 'supervisor' || u.role === 'gerente' || u.role === 'admin') && u.isActive !== false) {



                const name = (u.firstName || u.name || u.fullName || '').toUpperCase();



                if (name) sups.push({ uid, name });



            }



        });



        sups.sort((a,b) => a.name.localeCompare(b.name));







        let html = '';



        lobbiesConfig.forEach(lobby => {



            const savedLobby = savedData[lobby.id] || {};



            const savedSupUid = savedLobby.sup || '';



            const savedDays = savedLobby.days || [];







            // Dropdown de supervisores



            let supOptions = `<option value="">Sin supervisor</option>`;



            sups.forEach(s => {



                supOptions += `<option value="${s.uid}" ${savedSupUid === s.uid ? 'selected' : ''}>${s.name}</option>`;



            });







            // Checkboxes de días



            let dayCheckboxes = '';



            diasSemana.forEach(dia => {



                const checked = savedDays.includes(dia) ? 'checked' : '';



                dayCheckboxes += `



                    <label style="display: flex; align-items: center; gap: 0.3rem; color: var(--text-muted); font-size: 0.8rem; cursor: pointer; white-space: nowrap;">



                        <input type="checkbox" class="supDayChk_${lobby.id}" value="${dia}" ${checked} style="accent-color: ${lobby.color};">



                        ${dia.substring(0,3)}



                    </label>`;



            });







            html += `



                <div class="js-horario-lobby-card" style="border-left: 3px solid ${lobby.color};">



                    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">



                        <span style="color: ${lobby.color}; font-weight: bold; font-size: 0.9rem;">${lobby.name}</span>



                        <select id="supDescansoSup_${lobby.id}" class="js-select" style="flex: 1; min-width: 150px; max-width: 220px;">



                            ${supOptions}



                        </select>



                    </div>



                    <div>



                        <span class="js-label-muted">Días de descanso esta semana:</span>



                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem 0.8rem;">



                            ${dayCheckboxes}



                        </div>



                    </div>



                </div>



            `;



        });







        container.innerHTML = html || '<div style="color: #64748b; font-size: 0.85rem;">No hay supervisores en la base de datos aún.</div>';



    }).catch(err => {



        console.error(err);



        container.innerHTML = '<div style="color: #ef4444; font-size: 0.85rem;">Error al cargar supervisores.</div>';



    });



};







window.saveSupDescanso = function() {



    const weekInput = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    if (!weekInput) return; // silently skip if no week selected



    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;







    const payload = {};



    lobbiesConfig.forEach(lobby => {



        const supSel = document.getElementById(`supDescansoSup_${lobby.id}`);



        const dayChks = document.querySelectorAll(`.supDayChk_${lobby.id}:checked`);



        const days = Array.from(dayChks).map(c => c.value);



        payload[lobby.id] = {



            sup: supSel ? (supSel.value || null) : null,



            days: days



        };



    });







    return db.ref(`horario_settings/sup_descanso/${weekId}`).set(payload)



        .then(() => console.log('Días de descanso de supervisores guardados.'))



        .catch(err => console.error(err));



};







window.renderAfectosForm = function() {



    const container = document.getElementById('afectosFormsContainer');



    if (!container) return;



    



    let html = '';



    lobbiesConfig.forEach(lobby => {



        html += `



            <div class="js-vars-card" style="border-left: 4px solid ${lobby.color};">



                <h4 style="color: ${lobby.color}; margin-top: 0; margin-bottom: 1rem; font-size: 1.1rem;">${lobby.name}</h4>



                <div style="display: flex; flex-direction: column; gap: 0.5rem;">



        `;



        



        diasSemana.forEach(dia => {



            const inputId = `afecto_${lobby.id}_${dia}`;



            html += `



                <div style="display: flex; justify-content: space-between; align-items: center;">



                    <label class="js-label" style="font-size: 0.9rem;">${dia}</label>



                    <input type="number" id="${inputId}" placeholder="0" min="0" class="js-input" style="width: 80px; text-align: center;">



                </div>



            `;



        });



        



        html += `</div></div>`;



    });



    



    container.innerHTML = html;







    // Load existing data if any - using weekId so it matches what the generator reads



    const weekInputLoad = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    const weekIdLoad = weekInputLoad ? `sem_${weekInputLoad.substring(6)}_${weekInputLoad.substring(0,4)}` : null;



    const refPath = weekIdLoad ? `horario_settings/afectos_semana/${weekIdLoad}` : 'horario_settings/afectos_semana';







    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    db.ref(refPath).once('value').then(snap => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        if (snap.exists()) {



            const data = snap.val();



            lobbiesConfig.forEach(lobby => {



                diasSemana.forEach(dia => {



                    const val = data[lobby.id] && data[lobby.id][dia];



                    if (val !== undefined) {



                        const input = document.getElementById(`afecto_${lobby.id}_${dia}`);



                        if (input) input.value = val;



                    }



                });



            });



        }



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        console.error(err);



    });



};







window.saveAfectos = function() {



    const weekInputSave = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    if (!weekInputSave) return Promise.resolve(); // skip silently



    const weekIdSave = `sem_${weekInputSave.substring(6)}_${weekInputSave.substring(0,4)}`;







    const payload = {};



    lobbiesConfig.forEach(lobby => {



        payload[lobby.id] = {};



        diasSemana.forEach(dia => {



            const input = document.getElementById(`afecto_${lobby.id}_${dia}`);



            payload[lobby.id][dia] = input && input.value ? parseInt(input.value) : 0;



        });



    });







    return db.ref(`horario_settings/afectos_semana/${weekIdSave}`).set(payload);



};







window.loadLimites = function() {



    db.ref('horario_settings/limites').once('value').then(snap => {



        if (snap.exists()) {



            const data = snap.val();



            



            if (data.maxGrand !== undefined && document.getElementById('limitMaxGrand')) document.getElementById('limitMaxGrand').value = data.maxGrand;



            if (data.maxSunrise !== undefined && document.getElementById('limitMaxSunrise')) document.getElementById('limitMaxSunrise').value = data.maxSunrise;







if (data.max6am !== undefined && document.getElementById('limit6am')) document.getElementById('limit6am').value = data.max6am;



            if (data.min6am !== undefined && document.getElementById('limit6amMin')) document.getElementById('limit6amMin').value = data.min6am;



            if (data.maxCierre !== undefined && document.getElementById('limitCierre')) document.getElementById('limitCierre').value = data.maxCierre;



            if (data.minCierre !== undefined && document.getElementById('limitCierreMin')) document.getElementById('limitCierreMin').value = data.minCierre;



            if (data.maxE !== undefined && document.getElementById('limitE')) document.getElementById('limitE').value = data.maxE;



            if (data.minE !== undefined && document.getElementById('limitEMin')) document.getElementById('limitEMin').value = data.minE;



            if (data.maxEA !== undefined && document.getElementById('limitEA')) document.getElementById('limitEA').value = data.maxEA;



            if (data.minEA !== undefined && document.getElementById('limitEAMin')) document.getElementById('limitEAMin').value = data.minEAMin;



            if (data.vol6am_1 !== undefined && document.getElementById('limitVol6am_1')) document.getElementById('limitVol6am_1').value = data.vol6am_1;



            if (data.vol6am_1_reps !== undefined && document.getElementById('limitVol6am_1_reps')) document.getElementById('limitVol6am_1_reps').value = data.vol6am_1_reps;



            if (data.vol6am_2 !== undefined && document.getElementById('limitVol6am_2')) document.getElementById('limitVol6am_2').value = data.vol6am_2;



            if (data.vol6am_2_reps !== undefined && document.getElementById('limitVol6am_2_reps')) document.getElementById('limitVol6am_2_reps').value = data.vol6am_2_reps;



            if (data.vol6am_3 !== undefined && document.getElementById('limitVol6am_3')) document.getElementById('limitVol6am_3').value = data.vol6am_3;



            if (data.vol6am_3_reps !== undefined && document.getElementById('limitVol6am_3_reps')) document.getElementById('limitVol6am_3_reps').value = data.vol6am_3_reps;



            



            if (data.vol7am_1 !== undefined && document.getElementById('limitVol7am_1')) document.getElementById('limitVol7am_1').value = data.vol7am_1;



            if (data.vol7am_1_reps !== undefined && document.getElementById('limitVol7am_1_reps')) document.getElementById('limitVol7am_1_reps').value = data.vol7am_1_reps;



            if (data.vol7am_2 !== undefined && document.getElementById('limitVol7am_2')) document.getElementById('limitVol7am_2').value = data.vol7am_2;



            if (data.vol7am_2_reps !== undefined && document.getElementById('limitVol7am_2_reps')) document.getElementById('limitVol7am_2_reps').value = data.vol7am_2_reps;



            if (data.vol7am_3 !== undefined && document.getElementById('limitVol7am_3')) document.getElementById('limitVol7am_3').value = data.vol7am_3;



            if (data.vol7am_3_reps !== undefined && document.getElementById('limitVol7am_3_reps')) document.getElementById('limitVol7am_3_reps').value = data.vol7am_3_reps;



            



            if (data.volCierre_1 !== undefined && document.getElementById('limitVolCierre_1')) document.getElementById('limitVolCierre_1').value = data.volCierre_1;



            if (data.volCierre_1_reps !== undefined && document.getElementById('limitVolCierre_1_reps')) document.getElementById('limitVolCierre_1_reps').value = data.volCierre_1_reps;



            if (data.volCierre_2 !== undefined && document.getElementById('limitVolCierre_2')) document.getElementById('limitVolCierre_2').value = data.volCierre_2;



            if (data.volCierre_2_reps !== undefined && document.getElementById('limitVolCierre_2_reps')) document.getElementById('limitVolCierre_2_reps').value = data.volCierre_2_reps;



            if (data.volCierre_3 !== undefined && document.getElementById('limitVolCierre_3')) document.getElementById('limitVolCierre_3').value = data.volCierre_3;



            if (data.volCierre_3_reps !== undefined && document.getElementById('limitVolCierre_3_reps')) document.getElementById('limitVolCierre_3_reps').value = data.volCierre_3_reps;



            



            if (data.ratioSalidasMin !== undefined && document.getElementById('limitRatioSalidasMin')) document.getElementById('limitRatioSalidasMin').value = data.ratioSalidasMin;



            if (data.ratioSalidasMax !== undefined && document.getElementById('limitRatioSalidasMax')) document.getElementById('limitRatioSalidasMax').value = data.ratioSalidasMax;



            if (data.ratioVendedores !== undefined && document.getElementById('limitRatioVendedores')) document.getElementById('limitRatioVendedores').value = data.ratioVendedores;







            if (data.elasticEnabled !== undefined && document.getElementById('limitElasticEnabled')) document.getElementById('limitElasticEnabled').checked = (data.elasticEnabled === true || data.elasticEnabled === 'true');



            if (data.elasticThreshold !== undefined && document.getElementById('limitElasticThreshold')) document.getElementById('limitElasticThreshold').value = data.elasticThreshold;







            if (data.topN !== undefined && document.getElementById('limitTopN')) document.getElementById('limitTopN').value = data.topN;



            if (data.topGrand !== undefined && document.getElementById('limitTopGrand')) document.getElementById('limitTopGrand').value = data.topGrand;



            if (data.topSunrise !== undefined && document.getElementById('limitTopSunrise')) document.getElementById('limitTopSunrise').value = data.topSunrise;



            if (data.topNizuc !== undefined && document.getElementById('limitTopNizuc')) document.getElementById('limitTopNizuc').value = data.topNizuc;



            if (data.umbralSalidas !== undefined && document.getElementById('limitUmbralSalidas')) document.getElementById('limitUmbralSalidas').value = data.umbralSalidas;







            if (data.offTop !== undefined && document.getElementById('limitOffTop')) document.getElementById('limitOffTop').value = data.offTop;



            if (data.offRegular !== undefined && document.getElementById('limitOffRegular')) document.getElementById('limitOffRegular').value = data.offRegular;



            if (data.bottomN !== undefined && document.getElementById('limitBottomN')) document.getElementById('limitBottomN').value = data.bottomN;



            if (data.offBottom !== undefined && document.getElementById('limitOffBottom')) document.getElementById('limitOffBottom').value = data.offBottom;



            



            if (data.bufferNizuc !== undefined && document.getElementById('bufferNizuc')) document.getElementById('bufferNizuc').value = data.bufferNizuc;



            if (data.bufferSunrise !== undefined && document.getElementById('bufferSunrise')) document.getElementById('bufferSunrise').value = data.bufferSunrise;



            if (data.bufferGrand !== undefined && document.getElementById('bufferGrand')) document.getElementById('bufferGrand').value = data.bufferGrand;



            if (data.policyDaysOffEnabled !== undefined && document.getElementById('policyDaysOffEnabled')) document.getElementById('policyDaysOffEnabled').checked = data.policyDaysOffEnabled;



            if (data.bottomWeeks !== undefined && document.getElementById('limitBottomWeeks')) document.getElementById('limitBottomWeeks').value = data.bottomWeeks;



            if (data.excluirTop6am !== undefined && document.getElementById('limit6amExcluirTop')) document.getElementById('limit6amExcluirTop').value = data.excluirTop6am;



        }



    });



};







window.initLocks = function() {



    const grid = document.getElementById('reglasAlgoritmoGrid');



    if (!grid) return;



    const cards = grid.querySelectorAll(':scope > div');



    cards.forEach((card) => {



        const h4 = card.querySelector('h4');



        if (!h4) return;



        



        if (h4.querySelector('.lock-btn')) return; // Already initialized







        const inputs = card.querySelectorAll('input, select');



        inputs.forEach(inp => inp.disabled = true);



        



        const lockBtn = document.createElement('button');



        lockBtn.className = 'lock-btn';



        lockBtn.innerHTML = '&#x1F512;'; 



        lockBtn.style = "background: none; border: none; cursor: pointer; margin-left: auto; font-size: 1.2rem; filter: grayscale(1); transition: 0.2s;";



        lockBtn.title = "Click para editar esta secci\u00f3n";



        



        lockBtn.onclick = function(e) {



            e.preventDefault();



            const isLocked = lockBtn.innerHTML.includes('1F512') || lockBtn.innerHTML.includes('🔒');



            if (isLocked) {



                lockBtn.innerHTML = '&#x1F513;'; 



                lockBtn.style.filter = "none";



                inputs.forEach(inp => inp.disabled = false);



            } else {



                lockBtn.innerHTML = '&#x1F512;';



                lockBtn.style.filter = "grayscale(1)";



                inputs.forEach(inp => inp.disabled = true);



            }



        };



        



        h4.style.display = 'flex';



        h4.style.justifyContent = 'space-between';



        h4.style.alignItems = 'center';



        h4.appendChild(lockBtn);



    });



};







window.saveLimites = function() {



    const getVal = (id, def) => {



        const el = document.getElementById(id);



        return el ? el.value : def;



    };







    const payload = {



        



        maxGrand:        parseInt(getVal('limitMaxGrand', 3)) || 3,



        maxSunrise:      parseInt(getVal('limitMaxSunrise', 3)) || 3,







max6am:          parseInt(getVal('limit6am', 0))     || 0,



        min6am:          parseInt(getVal('limit6amMin', 0))  || 0,



        maxCierre:       parseInt(getVal('limitCierre', 0))  || 0,



        minCierre:       parseInt(getVal('limitCierreMin', 0)) || 0,



        maxE:            parseInt(getVal('limitE', 0))        || 0,



        minE:            parseInt(getVal('limitEMin', 0))     || 0,



        maxEA:           parseInt(getVal('limitEA', 0))       || 0,



        minEA:           parseInt(getVal('limitEAMin', 0))    || 0,



        vol6am_1:        parseInt(getVal('limitVol6am_1', 15))  || 15,



        vol6am_1_reps:   parseInt(getVal('limitVol6am_1_reps', 1)) || 1,



        vol6am_2:        parseInt(getVal('limitVol6am_2', 30))  || 30,



        vol6am_2_reps:   parseInt(getVal('limitVol6am_2_reps', 2)) || 2,



        vol6am_3:        parseInt(getVal('limitVol6am_3', 50))  || 50,



        vol6am_3_reps:   parseInt(getVal('limitVol6am_3_reps', 3)) || 3,



        vol7am_1:        parseInt(getVal('limitVol7am_1', 15))  || 15,



        vol7am_1_reps:   parseInt(getVal('limitVol7am_1_reps', 1)) || 1,



        vol7am_2:        parseInt(getVal('limitVol7am_2', 30))  || 30,



        vol7am_2_reps:   parseInt(getVal('limitVol7am_2_reps', 2)) || 2,



        vol7am_3:        parseInt(getVal('limitVol7am_3', 50))  || 50,



        vol7am_3_reps:   parseInt(getVal('limitVol7am_3_reps', 3)) || 3,



        volCierre_1:     parseInt(getVal('limitVolCierre_1', 50))  || 50,



        volCierre_1_reps:parseInt(getVal('limitVolCierre_1_reps', 1)) || 1,



        volCierre_2:     parseInt(getVal('limitVolCierre_2', 120)) || 120,



        volCierre_2_reps:parseInt(getVal('limitVolCierre_2_reps', 2)) || 2,



        volCierre_3:     parseInt(getVal('limitVolCierre_3', 135)) || 135,



        volCierre_3_reps:parseInt(getVal('limitVolCierre_3_reps', 3)) || 3,



        ratioSalidasMin: parseFloat(getVal('limitRatioSalidasMin', 13)) || 13,



        ratioSalidasMax: parseFloat(getVal('limitRatioSalidasMax', 15)) || 15,



        ratioVendedores: parseInt(getVal('limitRatioVendedores', 1)) || 1,



        elasticEnabled:  document.getElementById('limitElasticEnabled') ? document.getElementById('limitElasticEnabled').checked : false,



        elasticThreshold:parseInt(getVal('limitElasticThreshold', 250)) || 250,



        topN:            parseInt(getVal('limitTopN', 5))      || 5,



        topGrand:        parseInt(getVal('limitTopGrand', 0))  || 0,



        topSunrise:      parseInt(getVal('limitTopSunrise', 0))|| 0,



        topNizuc:        parseInt(getVal('limitTopNizuc', 0))  || 0,



        umbralSalidas:   parseInt(getVal('limitUmbralSalidas', 40)) || 40,



        offTop:          parseInt(getVal('limitOffTop', 1))    || 0,



        offRegular:      parseInt(getVal('limitOffRegular', 2))|| 0,



        bottomN:         parseInt(getVal('limitBottomN', 5))   || 0,



        offBottom:       parseInt(getVal('limitOffBottom', 3)) || 0,



        bufferNizuc:     parseInt(getVal('bufferNizuc', 0))    || 0,



        bufferSunrise:   parseInt(getVal('bufferSunrise', 0))  || 0,



        bufferGrand:     parseInt(getVal('bufferGrand', 0))    || 0,



        policyDaysOffEnabled: document.getElementById('policyDaysOffEnabled') ? document.getElementById('policyDaysOffEnabled').checked : true,



        bottomWeeks:     parseInt(getVal('limitBottomWeeks', 4))|| 4,



        excluirTop6am:   getVal('limit6amExcluirTop', '0') !== '' ? parseInt(getVal('limit6amExcluirTop', '0')) : 0



    };







    return db.ref('horario_settings/limites').set(payload);



};







// Función maestára: guarda TODO de una sola vez con un solo mensaje



window.saveAll = function() {



    if (loadingOverlay) loadingOverlay.style.display = 'flex';







    const weekInput = document.getElementById('horarioVariablesWeek') ? document.getElementById('horarioVariablesWeek').value : '';



    if (!weekInput) {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        alert('⚠️ Selecciona una semana en el panel superior antes de guardar.');



        return;



    }







    Promise.all([



        saveAfectos(),



        saveLimites(),



        saveSupDescanso()



    ]).then(() => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        // Toast en lugar de alert bloqueante



        const toast = document.createElement('div');



        toast.textContent = '✅ Todo guardado correctamente';



        toast.style.cssText = 'position:fixed;bottom:2rem;right:2rem;background:#10b981;color: var(--text-main);padding:1rem 1.5rem;border-radius:8px;font-weight:bold;font-size:1rem;z-index:9999;box-shadow:0 4px 20px rgba(16,185,129,0.4);transition:opacity 0.5s;';



        document.body.appendChild(toast);



        setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 500); }, 3000);



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        console.error('Error al guardar:', err);



        alert('❌ Error al guardar: ' + err.message);



    });



};







// Excepciones



window.loadExcepciones = function() {



    // Fill select with users



    const select = document.getElementById('excVendor');



    const targetSelect = document.getElementById('excTargetVendor');



    if (select && targetSelect) {



        select.innerHTML = '<option value="">Selecciona un vendedor...</option>';



        targetSelect.innerHTML = '<option value="">Selecciona persona...</option>';



        db.ref('users').once('value').then(snap => {



            if (snap.exists()) {



                const users = snap.val();



                const names = [];



                Object.values(users).forEach(u => {



                    if (u.firstName && u.firstName.trim() !== '') {



                        names.push(u.firstName.trim().toUpperCase());



                    }



                });



                names.sort().forEach(name => {



                    const opt1 = document.createElement('option');



                    opt1.value = name;



                    opt1.textContent = name;



                    select.appendChild(opt1);



                    



                    const opt2 = document.createElement('option');



                    opt2.value = name;



                    opt2.textContent = name;



                    targetSelect.appendChild(opt2);



                });



            }



        });



    }







    db.ref('horario_settings/excepciones').on('value', snap => {



        const container = document.getElementById('excepcionesList');



        if (!container) return;



        if (!snap.exists()) {



            container.innerHTML = '<div style="color: #64748b; font-size: 0.9rem;">No hay excepciones registradas.</div>';



            return;



        }







        const data = snap.val();



        



        const groups = {



            'BLOQUEAR_TURNO': { title: '&#x1F6AB; Bloquear un Turno (Por Días)', items: [] },



            'FORZAR_TRABAJO': { title: '&#x1F4C5; Forzar Día de Trabajo', items: [] },



            'SEPARAR': { title: '&#x1F465; No juntar en el mismo lobby', items: [] },



            'CANTIDAD_DESCANSOS': { title: '&#x1F6CC; Fijar Cantidad de Descansos', items: [] },



            'NO_6AM_LV': { title: '&#x23F0; Bloqueos (Legacy)', items: [] },



            'OTHER': { title: '&#x2753; Otras Excepciones', items: [] }



        };







        Object.keys(data).forEach(key => {



            const exc = data[key];







            // Ocultar excepciones automáticas de vacaciones/dia libre del panel visual



            if (exc && exc.type && exc.type.startsWith('Aprobado:')) return;



            



            // Format legacy and new rules



            let lbl = exc.type || 'Sin descripci\u00f3n'; // legacy free-text fallback



            let groupKey = 'OTHER';



            



            if (exc.rule === 'NO_6AM_LV') {



                lbl = `Bloquear apertura 6am (Lunes - Viernes)`;



                groupKey = 'NO_6AM_LV';



            } else if (exc.rule === 'BLOQUEAR_TURNO') {



                const dias = exc.days ? exc.days.map(d => d.substring(0,2)).join(', ') : '';



                lbl = `No puede entrar a las <strong style="color: var(--text-main);">${exc.shift}</strong> los días: <span style="color: #9ca3af;">${dias}</span>`;



                groupKey = 'BLOQUEAR_TURNO';



            } else if (exc.rule === 'SEPARAR') {



                lbl = `No juntar en el mismo lobby con: <strong style="color: var(--text-main);">${exc.targetVendor}</strong>`;



                groupKey = 'SEPARAR';



            } else if (exc.rule === 'CANTIDAD_DESCANSOS') {



                lbl = `Fijado a <strong style="color: var(--text-main);">${exc.daysAmount || 1} días</strong> de descanso`;



                groupKey = 'CANTIDAD_DESCANSOS';



            } else if (exc.rule === 'FORZAR_TRABAJO') {



                const dias = exc.days ? exc.days.map(d => d.substring(0,2)).join(', ') : '';



                lbl = `Forzar asistencia los días: <strong style="color: #10b981;">${dias}</strong>`;



                groupKey = 'FORZAR_TRABAJO';



            } else if (exc.rule === 'FORZAR_RANGO') {



                lbl = `Rango Forzado a: <strong style="color: var(--text-main);">${exc.rankType === 'VETERANO' ? 'Fuerte / Veterano' : 'Novato'}</strong>`;



                groupKey = 'FORZAR_RANGO';



            } else if (exc.rule) {



                groupKey = 'OTHER';



            }



            



            const isActive = exc.isActive !== false;



            



            const activeBadge = isActive 



                ? '<span style="background: #10b981; color: var(--text-main); padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; margin-left: 0.5rem;">Activo</span>'



                : '<span style="background: #ef4444; color: var(--text-main); padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; margin-left: 0.5rem;">Inactivo</span>';







            const toggleBtnText = isActive ? 'Desactivar' : 'Activar';



            const toggleBtnStyle = isActive ? 'background: var(--btn-cancel-bg); color: white;' : 'background: #10b981; color: white;';



            const rowOpacity = isActive ? '' : 'opacity: 0.5;';



            const borderLeft = isActive ? 'border-left: 3px solid #f59e0b;' : 'border-left: 3px solid #64748b;';



            



            const rowHtml = `



                <div class="js-horario-lobby-card" style="${borderLeft} flex-direction: row; justify-content: space-between; align-items: center; ${rowOpacity}">



                    <div>



                        <div style="color: var(--text-main); font-weight: bold; font-size: 0.95rem;">${exc.vendorName} ${activeBadge}</div>



                        <div style="color: #9ca3af; font-size: 0.85rem; margin-top: 0.2rem;">${lbl}</div>



                    </div>



                    <div style="display: flex; gap: 0.5rem;">



                        <button onclick="toggleExcepcion('${key}', ${isActive})" class="btn" style="${toggleBtnStyle} padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.8rem; border: none; cursor: pointer;">${toggleBtnText}</button>



                        <button onclick="deleteExcepcion('${key}')" class="btn btn-danger" style="padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.8rem;">Eliminar</button>



                    </div>



                </div>



            `;



            groups[groupKey].items.push({ name: (exc.vendorName || '').toUpperCase(), html: rowHtml });



        });







        let finalHtml = '';



        Object.keys(groups).forEach(gk => {



            if (groups[gk].items.length > 0) {



                // Ordenar los items alfabeticamente



                groups[gk].items.sort((a, b) => a.name.localeCompare(b.name));



                



                let groupHtmlStr = '';



                groups[gk].items.forEach(item => {



                    groupHtmlStr += item.html;



                });







                finalHtml += `



                    <div style="margin-top: 1rem;">



                        <h4 style="color: var(--primary); font-size: 0.95rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.3rem; margin-bottom: 0.8rem;">${groups[gk].title}</h4>



                        <div style="display: flex; flex-direction: column; gap: 0.5rem;">



                            ${groupHtmlStr}



                        </div>



                    </div>



                `;



            }



        });



        



        container.innerHTML = finalHtml || '<div style="color: #64748b; font-size: 0.9rem;">No hay excepciones activas para visualizar.</div>';



    });



};







window.toggleExcepcion = function(key, currentStatus) {



    db.ref('horario_settings/excepciones/' + key).update({



        isActive: !currentStatus



    });



};







window.onExcRuleChange = function() {



    const rule = document.getElementById('excRuleType').value;



    const targetEl = document.getElementById('excTargetVendor');



    const shiftOpts = document.getElementById('excShiftOptions');



    const daysAmt = document.getElementById('excDaysAmount');



    const rankEl = document.getElementById('excRankType');



    



    if (targetEl) targetEl.style.display = 'none';



    if (shiftOpts) shiftOpts.style.display = 'none';



    if (daysAmt) daysAmt.style.display = 'none';



    if (rankEl) rankEl.style.display = 'none';







    if (rule === 'SEPARAR') {



        if (targetEl) targetEl.style.display = 'block';



    } else if (rule === 'BLOQUEAR_TURNO') {



        if (shiftOpts) {



            shiftOpts.style.display = 'flex';



            if (document.getElementById('excShift')) document.getElementById('excShift').style.display = 'block';



        }



    } else if (rule === 'FORZAR_TRABAJO') {



        if (shiftOpts) {



            shiftOpts.style.display = 'flex';



            if (document.getElementById('excShift')) document.getElementById('excShift').style.display = 'none';



        }



    } else if (rule === 'CANTIDAD_DESCANSOS') {



        if (daysAmt) daysAmt.style.display = 'block';



    } else if (rule === 'FORZAR_RANGO') {



        if (rankEl) rankEl.style.display = 'block';



    }



};







window.addExcepcion = function() {



    const vendor = document.getElementById('excVendor').value.trim();



    const rule = document.getElementById('excRuleType').value;



    const targetVendor = document.getElementById('excTargetVendor') ? document.getElementById('excTargetVendor').value.trim() : '';



    const daysAmount = document.getElementById('excDaysAmount') ? document.getElementById('excDaysAmount').value : '1';



    const rankType = document.getElementById('excRankType') ? document.getElementById('excRankType').value : 'VETERANO';



    



    // For BLOQUEAR_TURNO



    const shift = document.getElementById('excShift') ? document.getElementById('excShift').value : '';



    let selectedDays = [];



    document.querySelectorAll('.excDayChk:checked').forEach(chk => {



        selectedDays.push(chk.value);



    });



    



    if (!vendor) {



        return alert('Por favor selecciona el nombre del vendedor principal.');



    }



    if (rule === 'SEPARAR' && !targetVendor) {



        return alert('Por favor selecciona a la persona con la que NO se debe juntar.');



    }



    if (rule === 'SEPARAR' && vendor === targetVendor) {



        return alert('No puedes separar a la misma persona de sí misma.');



    }



    if ((rule === 'BLOQUEAR_TURNO' || rule === 'FORZAR_TRABAJO') && selectedDays.length === 0) {



        return alert('Selecciona al menos un día para bloquear el turno.');



    }







    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    const ref = db.ref('horario_settings/excepciones').push();



    ref.set({



        vendorName: vendor,



        rule: rule,



        targetVendor: rule === 'SEPARAR' ? targetVendor : '',



        shift: rule === 'BLOQUEAR_TURNO' ? shift : '',



        days: (rule === 'BLOQUEAR_TURNO' || rule === 'FORZAR_TRABAJO') ? selectedDays : [],



        daysAmount: rule === 'CANTIDAD_DESCANSOS' ? parseInt(daysAmount) : null,



        rankType: rule === 'FORZAR_RANGO' ? rankType : null,



        timestamp: Date.now()



    }).then(() => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        document.getElementById('excVendor').value = '';



        document.getElementById('excTargetVendor').value = '';



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        console.error(err);



        alert('Error: ' + err.message);



    });



};







window.deleteExcepcion = function(key) {



    Swal.fire({title: '¿Est\u00e1s seguro de eliminar esta excepci\u00f3n?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('horario_settings/excepciones/' + key).remove(); } });



};







// Gestión de Usuarios



var currentUsersManagementData = {};







window.showPremios = function(element) {



    showView('premios');



    document.querySelectorAll('.crm-nav-link, .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if(element) element.classList.add('active');



    



    if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



        loadMyPremios();



    } else {



        loadPremiosManagement();



    }



};







window.showUsuarios = function(element) {



    showView('usuarios');



    document.querySelectorAll('.crm-nav-link, .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if(element) element.classList.add('active');



    loadUsersManagement();



};







window.loadUsersManagement = function() {



    db.ref('users').on('value', snap => {



        const tbody = document.getElementById('usersTableBody');



        if (!tbody) return;



        



        if (!snap.exists()) {



            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">No hay usuarios.</td></tr>';



            return;



        }







        currentUsersManagementData = snap.val();



        let html = '';



        try {



        const sortedKeys = Object.keys(currentUsersManagementData).sort((a, b) => {



            const userA = currentUsersManagementData[a];



            const userB = currentUsersManagementData[b];



            



            const activeA = userA.isActive === false ? 0 : 1;



            const activeB = userB.isActive === false ? 0 : 1;



            



            if (activeA !== activeB) {



                return activeB - activeA; // Activos primero (1 > 0)



            }



            



            const rolePriority = { 'gerente': 1, 'supervisor': 2, 'admin': 3, 'mod': 4, 'user': 5, 'nuevo_ingreso': 6 };



            const pA = rolePriority[userA.role] || 4;



            const pB = rolePriority[userB.role] || 4;



            if (pA !== pB) {



                return pA - pB;



            }



            



            const nameA = (userA.fullName || userA.firstName || '').toUpperCase();



            const nameB = (userB.fullName || userB.firstName || '').toUpperCase();



            return nameA.localeCompare(nameB);



        });







        let vendorCount = 1;



        let renderedHeaders = { 'gerente': false, 'supervisor': false, 'admin': false, 'mod': false, 'user': false, 'nuevo_ingreso': false, 'inactivo': false };



        



        sortedKeys.forEach(uid => {



            const u = currentUsersManagementData[uid];



            const roleKey = u.role || 'user';



            



            if (u.isActive === false) {



                if (!renderedHeaders['inactivo']) {



                    html += `<tr class="js-group-header-row"><td colspan="7" style="color: #94a3b8; font-weight: bold; text-align: center; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; padding: 1rem;">Inactivos</td></tr>`;



                    renderedHeaders['inactivo'] = true;



                }



            } else {



                if (!renderedHeaders[roleKey]) {



                    const headerLabels = {



                        'gerente': { label: 'Gerencia', color: '#f59e0b' },



                        'supervisor': { label: 'Supervisión', color: '#f8fafc' },



                        'admin': { label: 'Administradores', color: '#a855f7' },



                        'mod': { label: 'Moderadores (Ediciones)', color: '#8b5cf6' },



                        'user': { label: 'Vendedores', color: '#10b981' },



                        'nuevo_ingreso': { label: 'Nuevo Ingreso', color: '#f8fafc' }



                    };



                    const hl = headerLabels[roleKey] || headerLabels['user'];



                    html += `<tr class="js-group-header-row"><td colspan="7" style="color: ${hl.color}; font-weight: bold; text-align: center; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; padding: 1rem;">${hl.label}</td></tr>`;



                    renderedHeaders[roleKey] = true;



                }



            }



            



            let numPrefix = '';



            if ((roleKey === 'admin' || roleKey === 'mod' || roleKey === 'user' || roleKey === 'nuevo_ingreso') && u.isActive !== false) {



                numPrefix = `#${vendorCount}`;



                vendorCount++;



            }



            



            // Si no tiene fullName, mostramos una etiqueta de "Pendiente" o su viejo firstName



            let fullName = u.fullName || `<span style="color: #ef4444; font-size: 0.85rem; font-style: italic;">(Actualizar) ${u.firstName || u.name || ''}</span>`;



            



            if (u.isActive === false) {



                fullName += ` <span style="color: #ef4444; font-size: 0.7rem; font-weight: bold; background: #fee2e2; padding: 2px 6px; border-radius: 4px; margin-left: 8px;">[INACTIVO]</span>`;



            }







            // El 'Usuario' (corto) lo habíamos guardado en firstName o name históricamente



            let username = u.firstName || u.name || '<span style="color: #9ca3af; font-style: italic;">Sin usuario</span>';



            



            let roleBadge = '';



            if (u.role === 'gerente') roleBadge = '<span style="background: #f59e0b; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Gerente</span>';



            else if (u.role === 'supervisor') roleBadge = '<span style="background: #f8fafc; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Supervisor</span>';



            else if (u.role === 'admin') roleBadge = '<span style="background: #a855f7; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Administrador</span>';



            else if (u.role === 'mod') roleBadge = '<span style="background: #8b5cf6; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Mod. Ediciones</span>';



            else if (u.role === 'nuevo_ingreso') roleBadge = '<span style="background: #f8fafc; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Nuevo Ingreso</span>';



            else roleBadge = '<span style="background: #10b981; color: var(--text-main); padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; white-space: nowrap;">Vendedor</span>';



            



            let currentAntiguedad = u.antiguedad !== undefined ? parseInt(u.antiguedad, 10) : 0;



            // Eliminada la lógica de antiguedadDate que sumaba meses erróneamente



            



            u.realAntiguedad = currentAntiguedad;



            



            let years = Math.floor(currentAntiguedad / 12);



            let months = currentAntiguedad % 12;



            let antiguedadText = '';



            if (years > 0) antiguedadText += `${years} año${years > 1 ? 's' : ''}`;



            if (years > 0 && months > 0) antiguedadText += ', ';



            if (months > 0 || years === 0) antiguedadText += `${months} mes${months !== 1 ? 'es' : ''}`;



            



            const rowOpacity = u.isActive === false ? 'opacity: 0.5;' : '';



            



            html += `



                <tr class="js-user-row" style="${rowOpacity}">



                    <td style="padding: 0.8rem; font-weight: bold; text-align: center;" class="td-muted">${numPrefix}</td>



                    <td style="padding: 0.8rem;">${fullName}</td>



                    <td style="padding: 0.8rem;" class="td-muted">${username}</td>



                    <td style="padding: 0.8rem;" class="td-muted">${uid}</td>



                    <td style="padding: 0.8rem;">${roleBadge}</td>



                    <td style="padding: 0.8rem;" class="td-antiguedad">${antiguedadText}</td>



                    <td style="padding: 0.8rem; text-align: right;">



                        <button onclick="editUser('${uid}')" style="background: transparent; border: none; color: #f8fafc; cursor: pointer; padding: 0.2rem 0.5rem;">&#x270F;&#xFE0F; Editar</button>



                    </td>



                </tr>



            `;



        });



        tbody.innerHTML = html;



        } catch(e) {



            console.error(e);



            tbody.innerHTML = '<tr><td colspan="7" style="color:red; text-align:center;">Error: ' + e.message + '<br>' + e.stack + '</td></tr>';



        }



    });



};







window.openUserModal = function() {



    document.getElementById('userModalTitle').innerText = 'Agregar Usuario';



    document.getElementById('userModalFullName').value = '';



    document.getElementById('userModalName').value = '';



    document.getElementById('userModalEmp').value = '';



    document.getElementById('userModalEmp').disabled = false;



    document.getElementById('userModalRole').value = 'user';



    document.getElementById('userModalStatus').value = 'true';



    document.getElementById('userModalAntiguedad').value = '';



    document.getElementById('userModalPassword').value = '';



    const delSec = document.getElementById('userModalDeleteSection');



    if(delSec) delSec.style.display = 'none';



    if(window.updateAntiguedadText) window.updateAntiguedadText('');



    document.getElementById('userModal').style.display = 'flex';



};







window.updateAntiguedadText = function(val) {



    const span = document.getElementById('userModalAntiguedadText');



    if (!span) return;



    const total = parseInt(val) || 0;



    let years = Math.floor(total / 12);



    let months = total % 12;



    let text = '';



    if (years > 0) text += `${years} año${years > 1 ? 's' : ''}`;



    if (years > 0 && months > 0) text += ', ';



    if (months > 0 || years === 0) text += `${months} mes${months !== 1 ? 'es' : ''}`;



    span.innerText = text;



};







window.toggleDeleteUserLock = function() {



    const btnDel = document.getElementById('btnDeleteUser');



    const btnLock = document.getElementById('btnUnlockDeleteUser');



    if (btnDel.disabled) {



        btnDel.disabled = false;



        btnDel.style.cursor = 'pointer';



        btnDel.style.background = '#ef4444';



        btnDel.style.color = 'white';



        btnLock.innerHTML = '&#x1F513;';



        btnLock.style.color = '#ef4444';



        btnLock.style.borderColor = '#ef4444';



        btnLock.title = 'Bloquear Borrado';



    } else {



        btnDel.disabled = true;



        btnDel.style.cursor = 'not-allowed';



        btnDel.style.background = '#64748b';



        btnDel.style.color = '#94a3b8';



        btnLock.innerHTML = '&#x1F512;';



        btnLock.style.color = '#cbd5e1';



        btnLock.style.borderColor = '#475569';



        btnLock.title = 'Desbloquear Borrado';



    }



};







window.deleteUserFromModal = function() {



    const uid = document.getElementById('userModalEmp').value;



    if (!uid) return;



    deleteUser(uid);



};







window.closeUserModal = function() {



    document.getElementById('userModal').style.display = 'none';



};







window.editUser = function(uid) {



    const u = currentUsersManagementData[uid];



    if (!u) return;



    



    document.getElementById('userModalTitle').innerText = 'Editar Usuario';



    document.getElementById('userModalFullName').value = u.fullName || '';



    document.getElementById('userModalName').value = u.firstName || u.name || '';



    document.getElementById('userModalEmp').value = uid;



    document.getElementById('userModalEmp').disabled = true; // Key no se edita



    document.getElementById('userModalRole').value = u.role || 'user';



    document.getElementById('userModalStatus').value = (u.isActive === false) ? 'false' : 'true';



    const antVal = u.realAntiguedad !== undefined ? u.realAntiguedad : (u.antiguedad || 0);



    document.getElementById('userModalAntiguedad').value = antVal;



    document.getElementById('userModalPassword').value = ''; // Se limpia para no mostrar la actual



    



    const delSec = document.getElementById('userModalDeleteSection');



    if(delSec) {



        delSec.style.display = 'flex';



        const btnLock = document.getElementById('btnUnlockDeleteUser');



        const btnDel = document.getElementById('btnDeleteUser');



        btnDel.disabled = true;



        btnDel.style.cursor = 'not-allowed';



        btnDel.style.background = '#64748b';



        btnDel.style.color = '#94a3b8';



        btnLock.innerHTML = '&#x1F512;';



        btnLock.style.color = '#cbd5e1';



        btnLock.style.borderColor = '#475569';



    }



    if(window.updateAntiguedadText) window.updateAntiguedadText(antVal);



    



    document.getElementById('userModal').style.display = 'flex';



};







window.saveUserModal = function() {



    const emp = document.getElementById('userModalEmp').value.trim();



    const fullName = document.getElementById('userModalFullName').value.trim().toUpperCase();



    const name = document.getElementById('userModalName').value.trim().toUpperCase();



    const role = document.getElementById('userModalRole').value;



    const isActive = document.getElementById('userModalStatus').value === 'true';



    const antiguedad = parseInt(document.getElementById('userModalAntiguedad').value, 10) || 0;



    const pwd = document.getElementById('userModalPassword').value.trim();



    const nowISO = new Date().toISOString();



    



    if (!emp || !fullName || !name) { 



        alert('Todos los campos son obligatorios.'); 



        return; 



    }



    



    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    



    // Tanto en crear como en actualizar, simplemente hacemos .update() en el ID



    let updateData = {



        fullName: fullName,



        firstName: name, // Aquí mapeamos el Usuario (ej. NANCY) a firstName para ser compatible con auth.js



        name: name,



        role: role,



        isActive: isActive,



        antiguedad: antiguedad,



        antiguedadDate: nowISO



    };



    



    if (pwd !== '') {



        updateData.password = pwd;



    }



    



    db.ref('users/' + emp).update(updateData).then(() => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        closeUserModal();



    }).catch(err => {



        if (loadingOverlay) loadingOverlay.style.display = 'none';



        alert('Error: ' + err.message);



    });



};







window.deleteUser = function(uid) {



    Swal.fire({title: 'Confirmar: ¿Estás seguro de que quieres borrar a ' + uid + ' permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('users/' + uid).remove(); } });



};







window.setCombinedFilter = function(view, time, element) {



    const _rStrF = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_filter_' + view + '_' + _rStrF, time);



    showView(view);



    



    document.querySelectorAll('#podioSubMenu .crm-nav-sublink, #resultadosSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) element.classList.add('active');



    



    timeFilter = time;



    if (timeFilter === 'monthly') {



        datePicker.type = 'month';



        datePicker.value = currentDate.substring(0, 7);



    } else {



        datePicker.type = 'date';



        datePicker.value = currentDate;



    }



    



    renderDashboard();



};







// Firebase Config







var db = firebase.database();







// State - Dashboard



var fullHistoryData = {}; 



var timeFilter = 'daily'; 



var lobbyFilter = 'ALL';  



var viewFilter = 'vendedores'; 



var _now = new Date(); let currentDate = _now.getFullYear() + '-' + String(_now.getMonth()+1).padStart(2,'0') + '-' + String(_now.getDate()).padStart(2,'0');



var searchQuery = '';







var currentUserData = null;



try {



    const savedUser = localStorage.getItem('powerline_current_user');



    if (savedUser) {



        currentUserData = JSON.parse(savedUser);



    }



} catch(e) {}



var currentUser = currentUserData && currentUserData.firstName ? currentUserData.firstName.toUpperCase() : '';



window.currentUser = currentUser;



var currentUserUid = currentUserData && currentUserData.employeeId ? currentUserData.employeeId : null;



window.currentUserUid = currentUserUid;







// Adjust Sidebar Profile based on page and logged-in user



if (isVendedoresPage) {



    let displayName = 'Panel P\u00fablico';



    let initial = 'V';



    if (currentUserData) {



        // Prefer fullName if available, otherwise fallback to firstName



        displayName = currentUserData.fullName || currentUserData.firstName || displayName;



        initial = displayName.charAt(0).toUpperCase();



    }



    



    const avatarEl = document.getElementById('sidebarAvatar');



    const nameEl = document.getElementById('sidebarUserName');



    const roleEl = document.getElementById('sidebarUserRole');



    



    if (avatarEl) avatarEl.textContent = initial;



    if (nameEl) nameEl.textContent = displayName;



    if (roleEl) roleEl.textContent = 'VENDEDORES';



}



var currentVacationTab = 'Días de descanso';







window.toggleVacacionesMenu = function() {



    const menu = document.getElementById('vacacionesSubMenu');



    const arrow = document.getElementById('vacArrow');



    if (menu) {



        if (menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



        }



    }



};







window.toggleEstanciaMenu = function() {



    const menu = document.getElementById('estanciaSubMenu');



    const arrow = document.getElementById('estanciaArrow');



    if (menu) {



        if (menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







window.showVacaciones = function(type, element) {



    const _rStrV = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_vac_tab_' + _rStrV, type);



    currentVacationTab = type;



    showView('vacaciones');



    



    // Highlight active sublink



    document.querySelectorAll('#vacacionesSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) {



        element.classList.add('active');



    }



    



    // Update titles to reflect current tab



    const viewTitle = document.querySelector('#viewVacaciones h2');



    if (viewTitle) {



        viewTitle.innerHTML = type === 'Días de descanso' ? '&#x1F3D6;&#xFE0F; Días de Descanso' : '&#x2708;&#xFE0F; Días de Vacaciones';



    }



    



    renderVacaciones();



};







// State - Vacaciones & Estancias



var peticionesData = {};



var estanciasData = {};



var currentEstanciaTab = 'Noches';



var showArchivedEstancias = false;



var usersData = {}; // To store all registered users for dropdowns



var peticionesTabVendedor = 'activas';



var peticionesTabSupervisor = 'activas';



var selectedDatesArray = [];



var currentCalendarDate = new Date();







// DOM Elements



var datePicker = document.getElementById('datePicker');



var searchInput = document.getElementById('searchInput');



var resultsTitle = document.getElementById('resultsTitle');



var dashTbody = document.getElementById('dashTbody');



var colNameHeader = document.getElementById('colNameHeader');



var loadingOverlay = document.getElementById('loadingOverlay');







var podiumVentasList = document.getElementById('podiumVentasList');



var podiumCierreList = document.getElementById('podiumCierreList');



var btnEditDailySheet = document.getElementById('btnEditDailySheet');







// Initialization



datePicker.value = currentDate;







var promises = [];



if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {



    promises = [



        Promise.resolve({ exists: () => false }), // mock historico



        db.ref('peticiones').once('value'),



        db.ref('estancias').once('value'),



        Promise.resolve({ exists: () => false })  // mock users



    ];



} else {



    promises = [



        db.ref('historico').once('value'),



        db.ref('peticiones').once('value'),



        db.ref('estancias').once('value'),



        db.ref('users').once('value')



    ];



}







Promise.all(promises).then(([histSnap, petSnap, estáSnap, usersSnap]) => {



    try {



        if (histSnap.exists()) fullHistoryData = histSnap.val();



        if (petSnap.exists()) peticionesData = petSnap.val();



        if (estáSnap.exists()) estanciasData = estáSnap.val();



        if (usersSnap.exists()) {



            usersData = usersSnap.val();



            populateNameDropdown();



        }



        



        loadingOverlay.style.display = 'none';



        if (typeof renderDashboard === 'function') renderDashboard();



        if (typeof renderPeticiones === 'function') renderPeticiones();



        if (typeof renderEstancias === 'function') renderEstancias();



    } catch (e) {



        document.getElementById("loadingOverlay").innerHTML += "<div style=\"color:red; font-size: 14px; background: white; padding: 10px; margin: 10px; z-index: 10000; position: relative;\">Error in Promise.all then: " + e.message + " at " + e.stack + "</div>";



    }



}).catch(err => {



    console.error(err);



    document.getElementById("loadingOverlay").innerHTML += "<div style=\"color:red; font-size: 14px; background: white; padding: 10px; margin: 10px; z-index: 10000; position: relative;\">Firebase Error: " + err.message + "</div>";



    loadingOverlay.style.display = 'none'; // Ensure overlay is removed even on error



});







function populateNameDropdown() {



    const nameSelect = document.getElementById('vacName');



    if (nameSelect && nameSelect.tagName === 'SELECT') {



        // Clear existing options except placeholder if we want



        nameSelect.innerHTML = '<option value="">Selecciona un vendedor...</option>';



        const names = [];



        Object.values(usersData).forEach(u => {



            if (u.firstName && u.firstName.trim() !== '') {



                names.push(u.firstName.trim().toUpperCase());



            }



        });



        names.sort().forEach(n => {



            const opt = document.createElement('option');



            opt.value = n;



            opt.textContent = n;



            nameSelect.appendChild(opt);



        });



    }



}







// Sidebar Filters Logic



window.setTimeFilter = function(time, element) {



    if (document.getElementById('viewVacaciones') && !document.getElementById('viewVacaciones').classList.contains('hidden')) {



        showView(currentDashboardView);



    }



    



    document.querySelectorAll('.crm-nav-sublink[data-time]').forEach(b => b.classList.remove('active'));



    element.classList.add('active');



    timeFilter = time;



    



    if (timeFilter === 'monthly') {



        datePicker.type = 'month';



        datePicker.value = currentDate.substring(0, 7);



    } else {



        datePicker.type = 'date';



        datePicker.value = currentDate;



    }



    



    renderDashboard();



};







// Event Listeners Dashboard



document.querySelectorAll('#lobbyFilters .filter-btn').forEach(btn => {



    btn.addEventListener('click', (e) => {



        document.querySelectorAll('#lobbyFilters .filter-btn').forEach(b => b.classList.remove('active'));



        e.target.classList.add('active');



        lobbyFilter = e.target.getAttribute('data-lobby');



        renderDashboard();



    });



});







document.querySelectorAll('#viewFilters .filter-btn').forEach(btn => {



    btn.addEventListener('click', (e) => {



        document.querySelectorAll('#viewFilters .filter-btn').forEach(b => b.classList.remove('active'));



        e.target.classList.add('active');



        viewFilter = e.target.getAttribute('data-view');



        if (viewFilter === 'vendedores') colNameHeader.textContent = '🧑‍💼 VENDEDOR';



        else if (viewFilter === 'agencias') colNameHeader.textContent = '🏢 AGENCIA';



        else if (viewFilter === 'lobbies') colNameHeader.textContent = '📍 LOBBY';



        renderDashboard();



    });



});







datePicker.addEventListener('change', (e) => {



    if (!e.target.value) return;



    if (timeFilter === 'monthly') {



        currentDate = e.target.value + '-01';



    } else {



        currentDate = e.target.value;



    }



    renderDashboard();



});







searchInput.addEventListener('input', (e) => {



    searchQuery = e.target.value.toLowerCase().trim();



    renderDashboard(); 



});







if (btnEditDailySheet) {



    btnEditDailySheet.addEventListener('click', () => {



        if (lobbyFilter === 'ALL' || timeFilter !== 'daily') return;



        localStorage.setItem('powerline_current_lobby', lobbyFilter);



        const readOnlyParam = isVendedoresPage ? '&readonly=true' : '';



        const cb = '&cb=' + Date.now();



        window.location.href = `index.html?date=${currentDate}${readOnlyParam}${cb}`;



    });



}







// Utilities Dashboard



function getDatesInRange() {



    if (timeFilter === 'daily') {



        return [currentDate];



    } 



    else if (timeFilter === 'monthly') {



        const prefix = currentDate.substring(0, 7); 



        const dates = [];



        Object.keys(fullHistoryData).forEach(lobby => {



            Object.keys(fullHistoryData[lobby]).forEach(dateStr => {



                if (dateStr.startsWith(prefix) && !dates.includes(dateStr)) {



                    dates.push(dateStr);



                }



            });



        });



        return dates;



    } 



    else if (timeFilter === 'weekly') {



        const d = new Date(currentDate + "T00:00:00"); 



        const day = d.getDay() || 7; 



        d.setDate(d.getDate() - day + 1); 



        



        const dates = [];



        for (let i = 0; i < 7; i++) {



            const tempD = new Date(d);



            tempD.setDate(d.getDate() + i);



            const yyyy = tempD.getFullYear();



            const mm = String(tempD.getMonth() + 1).padStart(2, '0');



            const dd = String(tempD.getDate()).padStart(2, '0');



            dates.push(`${yyyy}-${mm}-${dd}`);



        }



        return dates;



    }



    return [];



}







window.currentExportData = [];







function renderDashboard() {



    const validDates = getDatesInRange();



    const lobbiesToSearch = lobbyFilter === 'ALL' ? Object.keys(fullHistoryData) : [lobbyFilter];



    



    const aggregatedData = {}; 







    lobbiesToSearch.forEach(lobby => {



        if (!fullHistoryData[lobby]) return;



        



        validDates.forEach(date => {



            if (!fullHistoryData[lobby][date]) return;



            const rows = fullHistoryData[lobby][date];



            if (!Array.isArray(rows)) return;







            rows.forEach(row => {



                if (!row) return;







                if (row.name && row.name.trim() !== '') {



                    let key;



                    if (viewFilter === 'vendedores') key = row.name.trim().toUpperCase();



                    else if (viewFilter === 'agencias') key = (row.agency || 'S/A').trim().toUpperCase();



                    else if (viewFilter === 'lobbies') key = lobby.toUpperCase();



                    if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };



                    



                    // Express Checkout is added during ventas calculation



                    const isFreeShot = (row.agency === 'FREE SHOT' || row.agency === 'BENEFICIARIO' || row.agency === 'TO EU' || row.agency === 'USO CASA');



                    const isSalto = (row.agency === 'SALTO');



                    const isSdmPitchada = (row.agency === 'SDM (PITCHADA)');



                    const hasSale = (row.ventas > 0 || row.arponVentas > 0);



                    const hasRoom = (row.rooms && row.rooms.length > 0 && String(row.rooms[0]).trim() !== '');



                    const countsAsShot = ((!isFreeShot && !isSalto && !isSdmPitchada) || (isFreeShot && hasSale)) && hasRoom;







                    if (countsAsShot) {



                        let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;



                        if (row.rooms && row.rooms.length === 1 && row.rooms[0].trim() === '') multiplier = 1;



                        aggregatedData[key].shots += multiplier;



                    }







                    if (row.ventas > 0) {



                        aggregatedData[key].ventas += row.ventas;



                        if (row.exp === true) aggregatedData[key].exp += row.ventas;



                        if (row.ventas > 1) aggregatedData[key].ads += (row.ventas - 1);



                    }



                }







                if (row.arpon && row.arpon.trim() !== '') {



                    let arponKey;



                    if (viewFilter === 'vendedores') arponKey = row.arpon.trim().toUpperCase();



                    else if (viewFilter === 'agencias') arponKey = (row.agency || 'S/A').trim().toUpperCase();



                    else if (viewFilter === 'lobbies') arponKey = lobby.toUpperCase();



                    if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0, exp: 0 };



                    



                    if (row.arponVentas > 0) {



                        aggregatedData[arponKey].arpon += row.arponVentas;



                        aggregatedData[arponKey].ventas += row.arponVentas;



                        if (row.exp === true) aggregatedData[arponKey].exp += row.arponVentas;



                        if (row.arponVentas > 1) aggregatedData[arponKey].ads += (row.arponVentas - 1);



                    }



                }



            });



        });



    });







    let displayTitle = '';



    if (timeFilter === 'daily') displayTitle = `Resultados del ${currentDate}`;



    else if (timeFilter === 'monthly') displayTitle = `Resultados de ${currentDate.substring(0,7)}`;



    else if (timeFilter === 'weekly') displayTitle = `Semana del ${validDates[0]} al ${validDates[6]}`;



    



    displayTitle += ` (${lobbyFilter})`;



    resultsTitle.textContent = displayTitle;



    



    const podioTitleDisplay = document.getElementById('podioTitleDisplay');



    if (podioTitleDisplay) podioTitleDisplay.textContent = `🏆 EL PODIO - ${lobbyFilter} (${timeFilter})`;







    let resultsArray = Object.keys(aggregatedData).map(k => {



        const d = aggregatedData[k];



        let cierre = 0;



        if (d.shots > 0) cierre = ((d.ventas) / d.shots) * 100;



        else if ((d.ventas) > 0) cierre = 100;



        return { name: k, ...d, cierre: cierre };



    });







    if (searchQuery) resultsArray = resultsArray.filter(r => r.name.toLowerCase().includes(searchQuery));







    resultsArray.sort((a, b) => {



        if (b.ventas !== a.ventas) return b.ventas - a.ventas;



        return b.cierre - a.cierre;



    });







    // btnEditDailySheet visibility



    if (btnEditDailySheet) {



        if (timeFilter === 'daily' && lobbyFilter !== 'ALL') {



            btnEditDailySheet.style.display = 'block';



            if (isVendedoresPage) {



                btnEditDailySheet.innerHTML = '&#x1F441;&#xFE0F; Ver Hoja Diaria';



            }



        } else {



            btnEditDailySheet.style.display = 'none';



        }



    }







    // Export buttons visibility (Supervisors only, Weekly/Monthly only, Resultados Generales only)



    const btnPdf = document.getElementById('btnExportPDF');



    const btnExcel = document.getElementById('btnExportExcel');



    if (btnPdf && btnExcel) {



        if (!isVendedoresPage && (timeFilter === 'weekly' || timeFilter === 'monthly')) {



            btnPdf.style.display = 'block';



            btnExcel.style.display = 'block';



        } else {



            btnPdf.style.display = 'none';



            btnExcel.style.display = 'none';



        }



    }







    window.currentExportData = resultsArray;











    if (podiumVentasList) {



        let sortedArray = [...resultsArray].sort((a, b) => {



            if (b.ventas !== a.ventas) return b.ventas - a.ventas;



            return b.cierre - a.cierre; // Empate: mejor % de cierre



        });



        let topVentas = sortedArray.filter(r => (r.ventas) > 0).slice(0, 3);



        renderPodium(podiumVentasList, topVentas, false);



    }







    dashTbody.innerHTML = '';



    



    if (resultsArray.length === 0) {



        dashTbody.innerHTML = `<tr><td colspan="6" style="padding: 3rem; color: #9ca3af; text-align: center;">No se encontraron resultados para los filtros seleccionados.</td></tr>`;



        return;



    }







    let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0, tExp = 0;



    resultsArray.forEach(r => { tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; tExp += (r.exp || 0); });



    let tCierre = tShots > 0 ? (((tVentas) / tShots) * 100).toFixed(1) : (tVentas > 0 ? 100 : 0).toFixed(1);







    const totalsTr = document.createElement('tr');



    totalsTr.style.background = 'rgba(59, 130, 246, 0.1)';



    totalsTr.style.borderBottom = '2px solid var(--primary)';



    totalsTr.innerHTML = `



        <td class="col-name" style="color: var(--text-main); font-weight: 800; text-align: left; padding-left: 1.5rem;">&#x1F4CA; TOTALES</td>



        <td style="color: var(--text-main); font-weight: 800;">${tShots}</td>



        <td style="color: var(--text-main); font-weight: 800;">${tVentas}</td>



        <td style="color: #10b981; font-weight: 800;">${tCierre}%</td>



        <td style="color: #f59e0b; font-weight: 800;">${tAds}</td>



        <td style="color: #a78bfa; font-weight: 800;">${tExp > 0 ? tExp : '-'}</td>



        <td style="color: #fb7185; font-weight: 800;">${tArpon}</td>



    `;







    resultsArray.forEach((r, index) => {



        const tr = document.createElement('tr');



        tr.innerHTML = `



            <td class="col-name" style="text-align: left; padding-left: 1.5rem;"><span style="color: #64748b; font-size: 0.85em; font-weight: bold; margin-right: 0.5rem;">${index + 1}.</span>${r.name}</td>



              <td>${r.shots}</td>



              <td>${r.ventas}</td>



              <td style="color: #10b981;">${r.cierre.toFixed(1)}%</td>



              <td style="color: #f59e0b;">${r.ads > 0 ? r.ads : '-'}</td>



              <td style="color: #a78bfa;">${(r.exp || 0) > 0 ? r.exp : '-'}</td>



              <td style="color: #fb7185;">${r.arpon > 0 ? r.arpon : '-'}</td>



        `;



        dashTbody.appendChild(tr);



    });







    totalsTr.style.borderTop = '2px solid var(--primary)';



    totalsTr.style.borderBottom = 'none';



    dashTbody.appendChild(totalsTr);



}







// ==========================================



// VACATION MODULE LOGIC



// ==========================================







var editingVacationId = null;



var btnSolicitarVacaciones = document.getElementById('btnSolicitarVacaciones');



var vacationModal = document.getElementById('vacationModal');



var btnSaveVacation = document.getElementById('btnSaveVacation');







window.editVacation = function(id) {



    const req = vacacionesData[id];



    if (!req) return;



    editingVacationId = id;



    document.getElementById('vacName').value = req.name;



    document.getElementById('vacStart').value = req.start;



    document.getElementById('vacEnd').value = req.end;



    document.getElementById('vacReason').value = req.reason || '';



    if (document.getElementById('vacType')) {



        document.getElementById('vacType').value = req.type || 'Días de descanso';



    }



    vacationModal.style.display = 'flex';



};







if (btnSolicitarVacaciones) {



    btnSolicitarVacaciones.addEventListener('click', () => {



        editingVacationId = null;



        document.getElementById('vacName').value = '';



        document.getElementById('vacStart').value = '';



        document.getElementById('vacEnd').value = '';



        document.getElementById('vacReason').value = '';



        



        // Auto-select based on current tab and disable changing it if we are using tabs



        const vacTypeEl = document.getElementById('vacType');



        if (vacTypeEl) {



            vacTypeEl.value = currentVacationTab;



        }



        



        if (isVendedoresPage && currentUser) {



            const vacNameInput = document.getElementById('vacName');



            if(vacNameInput) {



                vacNameInput.value = currentUser;



                vacNameInput.readOnly = true;



            }



        }



        vacationModal.style.display = 'flex';



    });



}







if (btnSaveVacation) {



    btnSaveVacation.addEventListener('click', () => {



        const name = document.getElementById('vacName').value.trim();



        const start = document.getElementById('vacStart').value;



        const end = document.getElementById('vacEnd').value;



        const reason = document.getElementById('vacReason').value.trim();



        const reqType = document.getElementById('vacType') ? document.getElementById('vacType').value : 'Dias de descanso';







        if (!name || !start || !end) {



            alert('Por favor completa tu Nombre, Fecha de Inicio y Fecha de Fin.');



            return;



        }







        if (new Date(start) > new Date(end)) {



            alert('La Fecha de Fin no puede ser anterior a la Fecha de Inicio.');



            return;



        }







        const payload = {



            name: name,



            start: start,



            end: end,



            reason: reason,



            type: reqType,



            status: 'PENDIENTE',



            timestamp: Date.now()



        };







        db.ref('vacaciones').push(payload).then(() => {



            alert('✅ Solicitud enviada correctamente.');



            vacationModal.style.display = 'none';



            // Reset form



            document.getElementById('vacName').value = '';



            document.getElementById('vacStart').value = '';



            document.getElementById('vacEnd').value = '';



            document.getElementById('vacReason').value = '';



            // Refresh



            db.ref('vacaciones').once('value').then(snap => {



                if(snap.exists()) vacacionesData = snap.val();



                renderVacaciones();



            });



        });



    });



}







function renderVacaciones() {



    const yearGrid = document.getElementById('yearGrid');



    if (!yearGrid) return;



    yearGrid.innerHTML = '';







    const currentYear = new Date().getFullYear();



    document.getElementById('vacationYearDisplay').textContent = currentYear;







    const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];



    



    // Aggregate data by month based on start date



    const monthlyReqs = Array(12).fill().map(() => []);







    let totalReqs = 0;



    let pendingReqs = 0;







    Object.keys(vacacionesData).forEach(key => {



        const req = vacacionesData[key];



        req.id = key; // Attach ID for actions



        



        // Si estamos en Vendedores, ocultar las peticiones de los demás



        if (isVendedoresPage) {



            if (req.employeeId && window.currentUserUid) {



                if (req.employeeId !== window.currentUserUid) return;



            } else if (currentUser && req.name.trim().toUpperCase() !== currentUser) {



                return;



            }



        }







        // Filtro por tab (Días de descanso vs Vacaciones)



        const dbType = req.type || 'Días de descanso';



        if (dbType !== currentVacationTab) {



            return;



        }







        const startDate = new Date(req.start + "T00:00:00");



        if (startDate.getFullYear() === currentYear) {



            const monthIndex = startDate.getMonth();



            monthlyReqs[monthIndex].push(req);



            totalReqs++;



            if (req.status === 'PENDIENTE') pendingReqs++;



        }



    });







    // Find busy month



    let maxLen = 0;



    let busyMonthIdx = -1;



    monthlyReqs.forEach((arr, idx) => {



        if(arr.length > maxLen) { maxLen = arr.length; busyMonthIdx = idx; }



    });







    document.getElementById('statTotalReq').textContent = totalReqs;



    document.getElementById('statConflicts').textContent = pendingReqs;



    document.getElementById('statBusyMonth').textContent = busyMonthIdx > -1 ? months[busyMonthIdx] : '---';







    // Render Grid



    months.forEach((monthName, idx) => {



        const reqs = monthlyReqs[idx];



        



        let bodyHtml = '';



        if (reqs.length === 0) {



            bodyHtml = `<div style="flex:1; display:flex; align-items:center; justify-content:center; color: #4b5563; font-size: 0.9rem;">Sin registros</div>`;



        } else {



            // Sort requestás by start date



            reqs.sort((a,b) => new Date(a.start) - new Date(b.start));



            



            reqs.forEach(r => {



                const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];



                const formatWithDay = (dStr) => {



                    if(!dStr) return '';



                    const parts = dStr.split('-');



                    if(parts.length === 3) {



                        const d = new Date(parts[0], parts[1]-1, parts[2]);



                        return `${dias[d.getDay()]} ${parts[2]}/${parts[1]}`;



                    }



                    return dStr;



                };



                const startStr = formatWithDay(r.start);



                const endStr = formatWithDay(r.end) || startStr;



                const statusClass = r.status.toLowerCase(); // 'pendiente', 'aprobada', 'rechazada'



                



                let actionBtns = '';



                if (!isVendedoresPage && r.status === 'PENDIENTE') {



                    actionBtns = `



                        <div style="margin-top: 10px; display: flex; gap: 5px;">



                            <button onclick="updateVacationStatus('${r.id}', 'APROBADA')" style="background: transparent; color: #10b981; border: 1px solid #10b981; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Aprobar</button>



                            <button onclick="updateVacationStatus('${r.id}', 'RECHAZADA')" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Rechazar</button>



                            <button onclick="editVacation('${r.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Editar</button>



                            <button onclick="deleteVacation('${r.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Borrar</button>



                        </div>



                    `;



                } else if (!isVendedoresPage) {



                    actionBtns = `



                        <div style="margin-top: 10px; display: flex; gap: 5px;">



                            <button onclick="editVacation('${r.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Editar</button>



                            <button onclick="deleteVacation('${r.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Borrar</button>



                        </div>



                    `;



                } else {



                    actionBtns = `



                        <div style="margin-top: 10px; display: flex; gap: 5px;">



                            <button onclick="editVacation('${r.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Editar</button>



                            <button onclick="deleteVacation('${r.id}')" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Borrar</button>



                        </div>



                    `;



                }



                



                bodyHtml += `



                    <div class="vacation-requestá ${statusClass}">



                        <div class="vr-header">



                            <div>



                                <span class="vr-name">${r.name}</span>



                                <div style="font-size: 0.75rem; color: #9ca3af; margin-top: 2px;">${r.type || 'Dias de descanso'}</div>



                                ${r.fromEstanciaId ? `<div style="font-size: 0.7rem; color: #f59e0b; margin-top: 3px; display: flex; align-items: center; gap: 3px;">&#x2705; Generado por estancia autorizada</div>` : ''}



                            </div>



                            <span class="vr-status ${statusClass}">${r.status}</span>



                        </div>



                        <div class="vr-dates">



                            &#x1F4C5; ${startStr} - ${endStr}



                        </div>



                        ${actionBtns}



                    </div>



                `;



            });



        }







        const card = document.createElement('div');



        card.className = 'month-card';



        card.innerHTML = `



            <div class="month-card-header" style="cursor: pointer;" onclick="const b = this.nextElementSibling; b.style.display = b.style.display === 'none' ? 'flex' : 'none';">



                <h3 class="month-card-title" style="display: flex; align-items: center; gap: 0.5rem;">



                    <span style="font-size: 0.8rem; color: #9ca3af;">&#x25BC;</span> ${monthName}



                </h3>



                <div class="month-badge" style="${reqs.length > 0 ? 'background: #f8fafc;' : 'background: #4b5563;'}">${reqs.length}</div>



            </div>



            <div class="month-card-body" style="display: ${reqs.length > 0 ? 'flex' : 'none'};">



                ${bodyHtml}



            </div>



        `;



        yearGrid.appendChild(card);



    });



}







window.deleteVacation = function(id) {



    Swal.fire({title: '¿Estás seguro de que deseas eliminar esta solicitud permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        const loadingOverlay = document.getElementById('loadingOverlay');



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        



        db.ref('vacaciones/' + id).remove().then(() => {



            delete vacacionesData[id];



            renderVacaciones();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(err => {



            console.error(err);



            alert('Error al eliminar: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







// Function to update vacation status



window.updateVacationStatus = function(id, newStatus) {



    Swal.fire({title: `¿Estás seguro de marcar esta solicitud como ${newStatus}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        const loadingOverlay = document.getElementById('loadingOverlay');



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        



        db.ref('vacaciones/' + id).update({ status: newStatus }).then(() => {



            vacacionesData[id].status = newStatus;



            renderVacaciones();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(err => {



            console.error(err);



            alert('Error al actualizar el estado: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







// Helper para dibujar el podio dinamico



function renderPodium(container, topArray, isCierre) {



    if (!container) return;



    if (!topArray || topArray.length === 0) {



        container.innerHTML = `<div style="text-align: center; color: #9ca3af; padding: 2rem 0; font-style: italic;">Sin datos para mostrar</div>`;



        return;



    }    



    const p1 = topArray[0] || null;



    const p2 = topArray[1] || null;



    const p3 = topArray[2] || null;







    const renderBar = (place, data, height, bg, color, textcolor, emoji) => {



        if (!data) return `<div style="width: 30%;"></div>`;



        const scoreVentas = (data.ventas) + ' Vts';



        const scoreCierre = data.cierre.toFixed(1) + '%';



        return `



            <div style="display: flex; flex-direction: column; align-items: center; width: 32%; animation: slideUp 0.6s ease-out; position: relative;">



                ${emoji ? `<div style="font-size: 1.5rem; margin-bottom: -5px; animation: bounce 2s infinite;">${emoji}</div>` : ''}



                <span style="font-size: ${place===1?'1.1rem':'0.9rem'}; font-weight: 800; margin-bottom: 5px; text-align: center; color: ${textcolor}; text-shadow: 0 2px 4px rgba(0,0,0,0.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 100%;">${data.name}</span>



                <div style="background: ${bg}; width: 100%; height: ${height}px; border-radius: 8px 8px 0 0; display: flex; justify-content: center; align-items: flex-start; padding-top: 10px; font-size: ${place===1?'2rem':'1.5rem'}; font-weight: 900; color: ${color}; box-shadow: 0 -4px 15px rgba(0,0,0,0.3); position: relative; overflow: hidden;">



                    ${place}



                    <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 100%);"></div>



                </div>



                <div style="margin-top: 8px; display: flex; flex-direction: column; align-items: center; gap: 3px;">



                    <span style="font-weight: 900; color: ${textcolor}; background: rgba(0,0,0,0.4); padding: 4px 10px; border-radius: 12px; font-size: 0.95rem; border: 1px solid rgba(255,255,255,0.1);">${scoreVentas}</span>



                    <span style="font-weight: bold; color: var(--text-muted); font-size: 0.8rem; background: rgba(0,0,0,0.2); padding: 2px 6px; border-radius: 8px;">Cierre: ${scoreCierre}</span>



                </div>



            </div>



        `;



    };







    const c1 = 'linear-gradient(to top, #b45309, #fbbf24)';



    const c2 = 'linear-gradient(to top, #252525, #94a3b8)';



    const c3 = 'linear-gradient(to top, #78350f, #b45309)';



    



    const tc1 = '#fcd34d';



    const tc2 = '#cbd5e1';



    const tc3 = '#d97706';







    container.innerHTML = `



        <div style="display: flex; justify-content: center; align-items: flex-end; min-height: 260px; gap: 0.5rem; margin-top: 2.5rem; padding-bottom: 0.5rem;">



            ${renderBar(2, p2, 80, c2, '#141418', tc2, '')}



            ${renderBar(1, p1, 130, c1, '#fff', tc1, '&#x1F451;')}



            ${renderBar(3, p3, 50, c3, '#fff', tc3, '')}



        </div>



    `;



}







// ============================================================



// EXPORT LOGIC — PDF (jsPDF + AutoTable) & EXCEL (SheetJS)



// ============================================================







function getColorByCierre(pct) {



    if (pct >= 25) return { bg: '#166534', fg: '#bbf7d0' }; // green



    if (pct >= 15) return { bg: '#713f12', fg: '#fef08a' }; // yellow



    return { bg: '#7f1d1d', fg: '#fecaca' };                 // red



}







function hexToRgb(hex) {



    const r = parseInt(hex.slice(1,3),16);



    const g = parseInt(hex.slice(3,5),16);



    const b = parseInt(hex.slice(5,7),16);



    return [r, g, b];



}







var btnExportPDF = document.getElementById('btnExportPDF');



if (btnExportPDF) {



    btnExportPDF.addEventListener('click', () => {



        if (typeof window.jspdf === 'undefined') {



            alert('jsPDF no cargó todavía, intenta en unos segundos.');



            return;



        }







        const { jsPDF } = window.jspdf;







        const rows = window.currentExportData || [];



        if (rows.length === 0) {



            alert('No hay datos para exportar.');



            return;



        }



        



        const requiredHeight = Math.max(210, 60 + (rows.length * 10));



        const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [297, requiredHeight] });







        let displayTitle = document.getElementById('resultsTitle').textContent;



        const today = new Date();



        const exportDateStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(today);







        // Header



        doc.setFillColor(15, 23, 42); // dark bg



        doc.rect(0, 0, 297, requiredHeight, 'F');







        doc.setFont('helvetica', 'bold');



        doc.setFontSize(18);



        doc.setTextColor(255, 255, 255);



        doc.text('POWERLINE MVG - RESULTADOS GENERALES', 148.5, 16, { align: 'center' });







        doc.setFontSize(10);



        doc.setTextColor(156, 163, 175);



        doc.text(displayTitle, 148.5, 23, { align: 'center' });







        // Stats summary bar



        let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0, tExp = 0;



        rows.forEach(r => { tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; tExp += (r.exp || 0); });



        let tCierre = tShots > 0 ? (((tVentas) / tShots) * 100).toFixed(1) : (tVentas > 0 ? 100 : 0).toFixed(1);







        const summaryY = 28;



        doc.setFillColor(30, 41, 59);



        doc.roundedRect(14, summaryY, 269, 12, 3, 3, 'F');



        doc.setFontSize(9);



        doc.setTextColor(148, 163, 184);



        doc.text(`SHOTS: ${tShots}    VENTAS: ${tVentas}    % CIERRE: ${tCierre}%    PERSONAS: ${rows.length}`, 148.5, summaryY + 8, { align: 'center' });







        // Table



        const tableRows = rows.map((r, i) => [



            i + 1,



            r.name.toUpperCase(),



            r.shots,



            r.ventas,



            r.cierre.toFixed(1) + '%',



            r.ads || '-',



            r.exp || '-',



            r.arpon || '-'



        ]);







        // Totals row



        tableRows.push([



            '—',



            'TOTALES',



            tShots,



            tVentas,



            tCierre + '%',



            tAds || '-',



            tExp || '-',



            tArpon || '-'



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



                        const col = getColorByCierre(raw.cierre);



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







        // iOS Forced Download Workaround



        const blob = doc.output('blob');



        const forcedBlob = new Blob([blob], { type: 'application/octet-stream' });



        const url = URL.createObjectURL(forcedBlob);



        const a = document.createElement('a');



        a.style.display = 'none';



        a.href = url;



        a.download = `Resultados_${exportDateStr}.pdf`;



        document.body.appendChild(a);



        a.click();



        setTimeout(() => {



            document.body.removeChild(a);



            window.URL.revokeObjectURL(url);



        }, 500);



    });



}







var btnExportExcel = document.getElementById('btnExportExcel');



if (btnExportExcel) {



    btnExportExcel.addEventListener('click', async () => {



        try {



        if (typeof ExcelJS === 'undefined') {



            alert('ExcelJS no cargó todavía, intenta en unos segundos.');



            return;



        }







        const rows = window.currentExportData || [];



        if (rows.length === 0) {



            alert('No hay datos para exportar.');



            return;



        }



        



        const isAdvancedMode = (!isVendedoresPage && (timeFilter === 'weekly' || timeFilter === 'monthly'));







        const workbook = new ExcelJS.Workbook();



        const ws = workbook.addWorksheet('Resultados');







        let displayTitle = document.getElementById('resultsTitle').textContent;



        const today = new Date();



        const exportDateStr = ((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(today);







        if (!isAdvancedMode) {



             // Fallback for simple daily view



             ws.addRow(['POWERLINE MVG — RESULTADOS GENERALES']).font = { bold: true };



             ws.addRow([displayTitle]).font = { bold: true };



             ws.addRow([]);



             ws.addRow(['#', 'VENDEDOR', 'SHOTS', 'VENTAS', '% CIERRE', 'ADS', 'EXP.C', 'ARPÓN']);



             let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0, tExp = 0;



             rows.forEach((r, i) => {



                 tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; tExp += (r.exp || 0);



                 const cierre = r.shots > 0 ? (r.ventas / r.shots) : (r.ventas > 0 ? 1 : 0);



                 ws.addRow([i + 1, r.name.toUpperCase(), r.shots, r.ventas, cierre, r.ads || 0, r.exp || 0, r.arpon || 0]);



             });



             const tCierre = tShots > 0 ? (tVentas / tShots) : 0;



             ws.addRow(['', 'TOTALES', tShots, tVentas, tCierre, tAds, tExp, tArpon]);



             ws.getColumn(5).numFmt = '0.0%';



             



             ws.getColumn(2).width = 28;



             for(let i=3; i<=8; i++) ws.getColumn(i).width = 10;



        } else {



             // Complex Excel Mode



            const dates = window.exportDatesList || [];







            ws.addRow(['POWERLINE MVG — RESULTADOS GENERALES']).font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };



            ws.addRow([displayTitle]).font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };



            ws.addRow([]); 



            



            ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F62FE' } };



            ws.getRow(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F62FE' } };







            let headerRow1 = ['NOMBRE']; 



            let headerRow2 = ['']; 



            let headerRow3 = ['']; 







            const daysOfWeek = ['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'];







            let colIndex = 2; 



            let dateMergeRanges = [];







            dates.forEach(d => {



                const dateObj = new Date(d + 'T12:00:00Z');



                const dayName = daysOfWeek[dateObj.getUTCDay()];



                



                headerRow1.push(dayName, ''); 



                headerRow2.push(d, '');       



                headerRow3.push('SHOTS', 'VENTAS');







                dateMergeRanges.push({ s: colIndex, e: colIndex + 1 });



                colIndex += 2;



            });







            headerRow1.push('SHOTS', 'VENTAS', '% CIERRE', 'SHOTS +', 'CXL', 'ADS', '% ADS');



            headerRow2.push('', '', '', '', '', '', '');



            headerRow3.push('', '', '', '', '', '', '');







            const r4 = ws.addRow(headerRow1);



            const r5 = ws.addRow(headerRow2);



            const r6 = ws.addRow(headerRow3);







            dateMergeRanges.forEach(range => {



                ws.mergeCells(4, range.s, 4, range.e); 



                ws.mergeCells(5, range.s, 5, range.e); 



            });







            let totalColsStart = colIndex;



            for (let i = 0; i < 7; i++) {



                ws.mergeCells(4, totalColsStart + i, 6, totalColsStart + i);



                r4.getCell(totalColsStart + i).value = headerRow1[totalColsStart + i - 1]; 



            }



            



            ws.mergeCells(4, 1, 6, 1);



            r4.getCell(1).value = 'NOMBRE';







            [r4, r5, r6].forEach(row => {



                row.eachCell({ includeEmpty: true }, cell => {



                    cell.font = { bold: true };



                    cell.alignment = { vertical: 'middle', horizontal: 'center' };



                    cell.border = {



                        top: { style: 'thin' }, left: { style: 'thin' },



                        bottom: { style: 'thin' }, right: { style: 'thin' }



                    };



                });



            });







            dateMergeRanges.forEach(range => {



                for(let c = range.s; c <= range.e; c++) {



                    r4.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9BC2E6' } };



                    r5.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFBDD7EE' } };



                }



                r6.getCell(range.s).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };



                r6.getCell(range.e).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD0D0D0' } };



            });







            const totalHeadersColors = ['FFBDD7EE', 'FFBDD7EE', 'FF9BC2E6', 'FFBDD7EE', 'FFBDD7EE', 'FFBDD7EE', 'FF9BC2E6'];



            for (let i = 0; i < 7; i++) {



                r4.getCell(totalColsStart + i).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: totalHeadersColors[i] } };



            }







            let totalShots = 0, totalVentas = 0, totalAds = 0;



            let dayTotals = {};



            dates.forEach(d => dayTotals[d] = { shots: 0, ventas: 0 });







            rows.forEach((r, idx) => {



                let rowData = [r.name.toUpperCase()];



                



                dates.forEach(d => {



                    const dayData = window.dailyExportData[r.name.toUpperCase()]?.[d] || { shots: 0, ventas: 0 };



                    rowData.push(dayData.shots || 0, dayData.ventas || 0);



                    dayTotals[d].shots += (dayData.shots || 0);



                    dayTotals[d].ventas += (dayData.ventas || 0);



                });







                const cierre = r.shots > 0 ? (r.ventas / r.shots) : (r.ventas > 0 ? 1 : 0);



                const ads = r.ads || 0;



                const pctAds = r.ventas > 0 ? (ads / r.ventas) : 0;







                rowData.push(r.shots, r.ventas, cierre, '', '', ads, pctAds);



                



                totalShots += r.shots;



                totalVentas += r.ventas;



                totalAds += ads;







                const dataRow = ws.addRow(rowData);



                



                let cIdx = 2;



                dates.forEach(() => {



                    dataRow.getCell(cIdx).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };



                    dataRow.getCell(cIdx+1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD0D0D0' } };



                    cIdx += 2;



                });







                dataRow.getCell(colIndex + 2).numFmt = '0.00%'; 



                dataRow.getCell(colIndex + 6).numFmt = '0%'; 







                const vCell = dataRow.getCell(colIndex + 1);



                vCell.font = { bold: true };



                if (r.ventas >= 10) vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } }; 



                else if (r.ventas >= 7) vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } }; 



                else vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } }; 







                dataRow.eachCell({ includeEmpty: true }, cell => {



                    cell.border = {



                        top: { style: 'thin' }, left: { style: 'thin' },



                        bottom: { style: 'thin' }, right: { style: 'thin' }



                    };



                    cell.alignment = { vertical: 'middle', horizontal: 'center' };



                });



            });







            let footerRowData = ['TOTALES'];



            dates.forEach(d => {



                footerRowData.push(dayTotals[d].shots, dayTotals[d].ventas);



            });



            const totalCierre = totalShots > 0 ? (totalVentas / totalShots) : 0;



            const totalPctAds = totalVentas > 0 ? (totalAds / totalVentas) : 0;







            footerRowData.push(totalShots, totalVentas, totalCierre, '', '', totalAds, totalPctAds);



            



            const footerRow = ws.addRow(footerRowData);



            footerRow.eachCell({ includeEmpty: true }, cell => {



                cell.font = { bold: true };



                cell.border = {



                    top: { style: 'medium' }, left: { style: 'thin' },



                    bottom: { style: 'thin' }, right: { style: 'thin' }



                };



                cell.alignment = { vertical: 'middle', horizontal: 'center' };



                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAEAEA' } };



            });







            footerRow.getCell(totalColsStart + 2).numFmt = '0.00%';



            footerRow.getCell(totalColsStart + 6).numFmt = '0%';



            



            let pctFooterData = ['% CIERRE'];



            dates.forEach(d => {



                const pct = dayTotals[d].shots > 0 ? (dayTotals[d].ventas / dayTotals[d].shots) : 0;



                pctFooterData.push(pct);



                pctFooterData.push('');



            });



            const pctFooterRow = ws.addRow(pctFooterData);



            



            let cfIdx = 2;



            dates.forEach(d => {



                ws.mergeCells(pctFooterRow.number, cfIdx, pctFooterRow.number, cfIdx + 1);



                pctFooterRow.getCell(cfIdx).numFmt = '0%';



                pctFooterRow.getCell(cfIdx).font = { bold: true };



                pctFooterRow.getCell(cfIdx).alignment = { horizontal: 'center' };



                



                const pct = dayTotals[d].shots > 0 ? (dayTotals[d].ventas / dayTotals[d].shots) : 0;



                let color = 'FFD0D0D0';



                if (pct >= 0.3) color = 'FF92D050'; 



                else if (pct >= 0.2) color = 'FFFFC000'; 



                else color = 'FFFF0000'; 



                



                pctFooterRow.getCell(cfIdx).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };



                



                cfIdx += 2;



            });







            ws.getColumn(1).width = 15; 



            for (let i = 2; i < colIndex; i++) ws.getColumn(i).width = 8; 



            ws.getColumn(colIndex).width = 10; 



            ws.getColumn(colIndex + 1).width = 10; 



            ws.getColumn(colIndex + 2).width = 12; 



            ws.getColumn(colIndex + 3).width = 10; 



            ws.getColumn(colIndex + 4).width = 8;  



            ws.getColumn(colIndex + 5).width = 8;  



            ws.getColumn(colIndex + 6).width = 10; 







            ws.mergeCells(1, 1, 1, colIndex + 6);



            ws.mergeCells(2, 1, 2, colIndex + 6);



        }







        const buffer = await workbook.xlsx.writeBuffer();



        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });



        const url = window.URL.createObjectURL(blob);



        const a = document.createElement('a');



        a.href = url;



        a.download = `Resultados_${exportDateStr}.xlsx`;



        document.body.appendChild(a);



        a.click();



        setTimeout(() => {



            document.body.removeChild(a);



            window.URL.revokeObjectURL(url);



        }, 100);



        } catch (error) {



            alert("Error Exportando Excel: " + error.message + "\nLine: " + error.lineNumber + "\nStack: " + error.stack);



            console.error("EXCEL ERROR:", error);



        }



    });



}



window.showEstancia = function(type, element) {



    const _rStrE = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    localStorage.setItem('powerline_last_está_tab_' + _rStrE, type);



    currentEstanciaTab = type;



    showView('estancias');



    



    // Highlight active sublink



    document.querySelectorAll('#estanciaSubMenu .crm-nav-sublink').forEach(el => el.classList.remove('active'));



    if (element) {



        element.classList.add('active');



    }



    



    const viewTitle = document.querySelector('#viewEstancias h2');



    if (viewTitle) {



        viewTitle.innerHTML = type === 'Noches' ? '&#x1F319; Noches' : '&#x1F3DE;&#xFE0F; Day Pass';



    }



    



    renderEstancias();



};







window.editEstancia = function(id) {



    const req = estanciasData[id];



    if (!req) return;



    editingEstanciaId = id;



    window.editingEstanciaWonWeek = req.wonWeek || undefined;



    



    document.getElementById('estáType').value = req.type;



    const isDayPass = req.type === 'Day Pass';



    const startLabel = document.getElementById('estáDíateStartLabel');



    if(startLabel) startLabel.textContent = isDayPass ? 'Fecha:' : 'Llegada:';



    const endCont = document.getElementById('estáDíateEndContainer');



    if(endCont) endCont.style.display = isDayPass ? 'none' : 'block';







    const nameEl = document.getElementById('estáName');



    if (nameEl.tagName === 'SELECT') {



        nameEl.innerHTML = '<option value="">Cargando vendedores...</option>';



        db.ref('users').once('value').then(snap => {



            let optHtml = '<option value="">Selecciona un colaborador...</option>';



            if(snap.exists()){



                let usersArr = Object.entries(snap.val()).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');



                usersArr.sort((a, b) => {



                    const nameA = `${a[1].firstName} ${a[1].lastName || ''}`.trim().toUpperCase();



                    const nameB = `${b[1].firstName} ${b[1].lastName || ''}`.trim().toUpperCase();



                    return nameA.localeCompare(nameB);



                });



                usersArr.forEach(([uid, u]) => {



                    optHtml += `<option value="${uid}">${u.firstName} ${u.lastName || ''}</option>`;



                });



            }



            nameEl.innerHTML = optHtml;



            if (req.employeeId && req.employeeId !== 'SUPERVISOR') {



                nameEl.value = req.employeeId;



                // Dispatch change event to load wallet



                nameEl.dispatchEvent(new Event('change'));



            } else {



                // Try to find by name



                for (let i = 0; i < nameEl.options.length; i++) {



                    if (nameEl.options[i].text.toUpperCase() === req.name.toUpperCase()) {



                        nameEl.selectedIndex = i;



                        nameEl.dispatchEvent(new Event('change'));



                        break;



                    }



                }



            }



        });



    } else {



        nameEl.value = req.name;



    }







    document.getElementById('estáHotel').value = req.hotel;



    document.getElementById('estáDíateStart').value = req.dateStart || req.date || '';



    document.getElementById('estáDíateEnd').value = req.dateEnd || '';



    



    // We set a timeout for wonWeek so the wallet load has time to populate the select



    setTimeout(() => {



        const wonWeekEl = document.getElementById('estáWonWeek');



        if (wonWeekEl) wonWeekEl.value = req.wonWeek || req.weeks || '';



    }, 1000);







    document.getElementById('estáPax').value = req.pax || '0';



    document.getElementById('estáOccupancy').value = req.occupancy || '';



    



    document.getElementById('estanciaModal').style.display = 'flex';



};







window.deleteEstancia = function(id) {



    Swal.fire({title: 'Seguro que deseas eliminar esta solicitud de estancia?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        var está = estanciasData[id];



        db.ref('estancias/' + id).remove().then(() => {



            // Eliminar peticiones auto-generadas



            db.ref('peticiones').orderByChild('fromEstanciaId').equalTo(id).once('value').then(snap => {



                if(snap.exists()) {



                    let updates = {};



                    snap.forEach(child => { updates[child.key] = null; });



                    db.ref('peticiones').update(updates); } });







            if (está && está.employeeId && está.employeeId !== 'SUPERVISOR' && está.paymentMethod !== 'Tarifa') {



                let passesToProcess = [];



                if (está.wonWeeks && Array.isArray(está.wonWeeks)) {



                    passesToProcess = está.wonWeeks;



                } else if (está.wonWeek) {



                    passesToProcess = [está.wonWeek];



                }



                passesToProcess.forEach(passId => {



                    if (passId.startsWith('-')) {



                        db.ref('users/' + está.employeeId + '/wallet/day_passes/' + passId).update({ status: 'disponible' });



                    } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {



                        db.ref('users/' + está.employeeId + '/wallet/day_passes').once('value').then(snap => {



                            if (snap.exists()) {



                                let foundPid = null;



                                snap.forEach(child => { if (child.val().id === passId) foundPid = child.key; });



                                if (foundPid) db.ref('users/' + está.employeeId + '/wallet/day_passes/' + foundPid).update({ status: 'disponible' });



                            }



                        });



                    }



                });



            }



            // Delete associated auto-generated vacation requestá if it exists



            db.ref('peticiones').orderByChild('fromEstanciaId').equalTo(id).once('value').then(snap => {



                if (snap.exists()) {



                    snap.forEach(child => {



                        db.ref('peticiones/' + child.key).remove();



                    });



                }



            });



            delete estanciasData[id];



            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        }).catch(err => {



            console.error(err);



            alert('Error al eliminar: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







window.updateEstanciaStatus = function(id, newStatus) {



    Swal.fire({title: '\u00bfCambiar estado a ' + newStatus + '?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        db.ref('estancias/' + id).update({ status: newStatus }).then(function() {



            var está = estanciasData[id];



            estanciasData[id].status = newStatus;







            // Helper to refund or burn passes



            function processPasses(statusAction) {



                const uid = está.employeeId;



                if (!uid || uid === 'SUPERVISOR' || está.paymentMethod === 'Tarifa') return;



                



                let passesToProcess = [];



                if (está.wonWeeks && Array.isArray(está.wonWeeks)) {



                    passesToProcess = está.wonWeeks; } else if (está.wonWeek) {



                    passesToProcess = [está.wonWeek];



                }



                



                if (passesToProcess.length === 0) return;



                



                passesToProcess.forEach(passId => {



                    if (passId.startsWith('-')) {



                        db.ref('users/' + uid + '/wallet/day_passes/' + passId).update({ status: statusAction });



                    } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {



                        db.ref('users/' + uid + '/wallet/day_passes').once('value').then(snap => {



                            if (snap.exists()) {



                                let foundPid = null;



                                snap.forEach(child => { if (child.val().id === passId) foundPid = child.key; });



                                if (foundPid) db.ref('users/' + uid + '/wallet/day_passes/' + foundPid).update({ status: statusAction });



                            }



                        });



                    }



                });



            }







            // If rejected, refund the passes



            if (newStatus === 'RECHAZADA' || newStatus === 'CANCELADA') {



                processPasses('disponible');



            }







            // If approved, burn the passes



            if (newStatus === 'APROBADA') {



                processPasses('usado');



            }







            if (newStatus === 'APROBADA' && !estanciasData[id].autoRequestáGenerated) {



                var está = estanciasData[id];



                var isDayPass = está.type === 'Day Pass';



                var nights = 1;



                if (!isDayPass && está.dateStart && está.dateEnd) {



                    var msPerDay = 1000 * 60 * 60 * 24;



                    var dStart = new Date(está.dateStart + 'T00:00:00');



                    var dEnd   = new Date(está.dateEnd   + 'T00:00:00');



                    nights = Math.max(1, Math.round((dEnd - dStart) / msPerDay));



                }



                var reqType = nights < 3 ? 'dia_libre' : 'vacaciones';



                var datesArr = [];



                if (isDayPass) {



                    datesArr.push(está.date || está.dateStart || '');



                } else {



                    if (está.dateStart && está.dateEnd) {



                        var currD = new Date(está.dateStart + 'T00:00:00');



                        var endD = new Date(está.dateEnd + 'T00:00:00');



                        while (currD <= endD) {



                            var yyyy = currD.getFullYear();



                            var mm = String(currD.getMonth() + 1).padStart(2, '0');



                            var dd = String(currD.getDate()).padStart(2, '0');



                            datesArr.push(`${yyyy}-${mm}-${dd}`);



                            currD.setDate(currD.getDate() + 1);



                        }



                    } else if (está.dateStart) {



                        datesArr.push(está.dateStart);



                    }



                }



                var autoPayload = {



                    name: está.name,



                    dates: datesArr,



                    reason: 'Aprobaci\u00f3n de ' + está.type + ' en ' + (está.hotel || ''),



                    type: reqType,



                    status: 'APROBADA',



                    timestamp: Date.now(),



                    fromEstanciaId: id



                };



                if (está.employeeId) autoPayload.uid = está.employeeId;



                db.ref('peticiones').push(autoPayload).then(function() {



                    db.ref('estancias/' + id).update({ autoRequestáGenerated: true });



                    estanciasData[id].autoRequestáGenerated = true;



                });



            }







            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        }).catch(function(err) {



            console.error(err);



            alert('Error al actualizar el estado: ' + err.message);



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







window.archiveEstancia = function(id) {



    Swal.fire({title: '\u00bfArchivar esta estancia? Ya no aparecer\u00e1 en la lista activa.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        db.ref('estancias/' + id).update({ archived: true }).then(function() {



            if(estanciasData[id]) estanciasData[id].archived = true;



            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(function(err) {



            console.error(err);



            alert('Error al archivar.');



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







window.unarchiveEstancia = function(id) {



    Swal.fire({title: 'ADesarchivar esta estancia? Volverá a aparecer en la lista activa.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        db.ref('estancias/' + id).update({ archived: false }).then(function() {



            if(estanciasData[id]) estanciasData[id].archived = false;



            renderEstancias();



            if(loadingOverlay) loadingOverlay.style.display = 'none'; }).catch(function(err) {



            console.error(err);



            alert('Error al desarchivar.');



            if(loadingOverlay) loadingOverlay.style.display = 'none';



        });



    } });



};







function renderEstancias() {



    const grid = document.getElementById('estanciasGrid');



    if (!grid) return;



    grid.innerHTML = '';







    let totalReqs = 0;



    let pendingReqs = 0;







    const now = new Date();



    now.setHours(0,0,0,0);







    const estanciasArray = Object.keys(estanciasData).map(key => {



        let req = { ...estanciasData[key], id: key };



        



        // Auto-archive logic



        if (req.status === 'APROBADA' && !req.archived) {



            let targetDateStr = req.dateEnd || req.dateStart || req.date;



            if (targetDateStr) {



                // targetDateStr is usually YYYY-MM-DD



                const targetDate = new Date(targetDateStr + 'T00:00:00');



                if (now > targetDate) {



                    req.archived = true;



                    estanciasData[key].archived = true; // Update local cache immediately to prevent loop



                    db.ref('estancias/' + key).update({ archived: true });



                }



            }



        }



        



        return req;



    });







    // Filter by type (Noches or Day Pass) and archive state



    const filteredEstancias = estanciasArray.filter(req => {



        if (req.type !== currentEstanciaTab) return false;



        if (showArchivedEstancias) return req.archived === true;



        return req.archived !== true;



    });







    // Archive toggle button



    const toggleBtn = document.createElement('div');



    toggleBtn.style.cssText = 'grid-column: 1 / -1; display: flex; justify-content: flex-end; margin-bottom: -0.5rem;';



    toggleBtn.innerHTML = `<button onclick="showArchivedEstancias = !showArchivedEstancias; renderEstancias();" style="background: transparent; color: #f8fafc; border: 1px solid #f8fafc; padding: 6px 14px; border-radius: 20px; cursor: pointer; font-size: 0.8rem; font-weight: 600">&#x1F4C2; ${showArchivedEstancias ? 'Ver Activas' : 'Ver Archivados'}</button>`;



    grid.appendChild(toggleBtn);







    filteredEstancias.sort((a,b) => new Date(a.dateStart || a.date || 0) - new Date(b.dateStart || b.date || 0));







    filteredEstancias.forEach(req => {



        // Si estamos en Vendedores, ocultar las peticiones de los dems



        if (isVendedoresPage) {



            if (req.employeeId && window.currentUserUid) {



                if (req.employeeId !== window.currentUserUid) return;



            } else if (currentUser && req.name.trim().toUpperCase() !== currentUser) {



                return;



            }



        }







        totalReqs++;



        if (req.status === 'PENDIENTE') pendingReqs++;







        const dateStrStart = req.dateStart ? req.dateStart.split('-').reverse().join('/') : '';



        const dateStrEnd = req.dateEnd ? req.dateEnd.split('-').reverse().join('/') : '';



        let dateStr = dateStrStart || (req.date ? req.date.split('-').reverse().join('/') : '');



        if (req.type === 'Noches' && dateStrStart && dateStrEnd) {



            dateStr = `${dateStrStart} al ${dateStrEnd}`;



        }



        let wonWeekStr = '';



        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {



            wonWeekStr = req.wonWeekLabels.map(label => {



                let parts = label.split(' - ');



                if (parts.length > 2) {



                    return parts[0] + ' - ' + parts[1];



                }



                return label;



            }).join(', ');



        } else {



            wonWeekStr = req.wonWeekLabel || '';



            if (!wonWeekStr) {



                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {



                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');



                } else {



                    wonWeekStr = req.wonWeek || req.weeks || '';



                }



            }



            if (wonWeekStr.includes(', ')) {



                wonWeekStr = wonWeekStr.split(', ').map(part => {



                    let p = part.split(' - ');



                    return (p.length > 2) ? p[0] + ' - ' + p[1] : part;



                }).join(', ');



            } else {



                let parts = wonWeekStr.split(' - ');



                if (parts.length > 2) wonWeekStr = parts[0] + ' - ' + parts[1];



            }



        }



        if (wonWeekStr.includes('-W')) {



            const match = wonWeekStr.match(/(\d{4})-W(\d{2})/);



            if (match) {



                const y = parseInt(match[1], 10);



                const w = parseInt(match[2], 10);



                const simple = new Date(y, 0, 1 + (w - 1) * 7);



                const dow = simple.getDay();



                const iso = simple;



                if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                else iso.setDate(simple.getDate() + 8 - simple.getDay());



                const dd = String(iso.getDate()).padStart(2, '0');



                const mm = String(iso.getMonth() + 1).padStart(2, '0');



                wonWeekStr = wonWeekStr.replace(match[0], `${dd}/${mm}/${y}`);



            }



        } else if (wonWeekStr.startsWith('sem_')) {



            const match = wonWeekStr.match(/sem_(\d+)_(\d{4})/);



            if (match) {



                const w = parseInt(match[1], 10);



                const y = parseInt(match[2], 10);



                const simple = new Date(y, 0, 1 + (w - 1) * 7);



                const dow = simple.getDay();



                const iso = simple;



                if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                else iso.setDate(simple.getDate() + 8 - simple.getDay());



                const dd = String(iso.getDate()).padStart(2, '0');



                const mm = String(iso.getMonth() + 1).padStart(2, '0');



                wonWeekStr = `${dd}/${mm}/${y}`;



            }



        }



        



        const statusClass = req.status ? req.status.toLowerCase() : '';



        let actionBtns = '';



        if (!isVendedoresPage && req.status === 'PENDIENTE') {



            actionBtns = `



                <div style="margin-top: 10px; display: flex; gap: 5px;">



                    <button onclick="updateEstanciaStatus('${req.id}', 'APROBADA')" style="background: transparent; color: #10b981; border: 1px solid #10b981; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Aprobar</button>



                    <button onclick="updateEstanciaStatus('${req.id}', 'RECHAZADA')" style="background: transparent; color: #ef4444; border: 1px solid #ef4444; padding: 5px 5px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.75rem">Rechazar</button>



                    <button onclick="editEstancia('${req.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Editar</button>



                    <button onclick="deleteEstancia('${req.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 5px; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 0.75rem">Borrar</button>



                </div>



            `;



        } else if (!isVendedoresPage) {



            actionBtns = `



                <div style="margin-top: 10px; display: flex; gap: 5px; flex-wrap: wrap;">



                    <button onclick="editEstancia('${req.id}')" style="background: transparent; color: #eab308; border: 1px solid #eab308; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Editar</button>



                    <button onclick="deleteEstancia('${req.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Borrar</button>



                    <button onclick="openDescuentosModal('${req.id}')" style="background: transparent; color: #10b981; border: 1px solid #10b981; padding: 5px 10px; border-radius: 4px; cursor: pointer; width: 100%; font-weight: bold; font-size: 0.8rem; margin-top: 5px">DESCUENTOS / COMENTARIOS</button>



                    ${req.status === 'APROBADA' ? `<button onclick="downloadEstanciaFormat('${req.id}')" style="background: transparent; color: #f8fafc; border: 1px solid #f8fafc; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem; margin-top: 5px">Descargar Formato</button>` : ''}



                    ${(req.status === 'APROBADA' && !req.archived) ? `<button onclick="archiveEstancia('${req.id}')" style="background: transparent; color: #4b5563; border: 1px solid #4b5563; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem; margin-top: 5px">Archivar</button>` : ''}



                    ${req.archived ? `<button onclick="unarchiveEstancia('${req.id}')" style="background: transparent; color: #8b5cf6; border: 1px solid #8b5cf6; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem; margin-top: 5px">Desarchivar</button>` : ''}



                </div>



            `;



        } else if (isVendedoresPage && req.status === 'PENDIENTE') {



            actionBtns = `



                <div style="margin-top: 10px; display: flex; gap: 5px;">



                    <button onclick="deleteEstancia('${req.id}')" style="background: transparent; color: #6b7280; border: 1px solid #6b7280; padding: 5px 10px; border-radius: 4px; cursor: pointer; flex: 1; font-weight: bold; font-size: 0.8rem">Cancelar Solicitud</button>



                </div>



            `;



        } else if (isVendedoresPage && req.status === 'APROBADA') {



            actionBtns = ``;



        }







        const card = document.createElement('div');



        card.style.background = 'var(--bg-card)';



        card.style.padding = '1rem';



        card.style.borderRadius = '8px';



        card.style.border = '1px solid var(--border-color)';



        card.innerHTML = `



            <div style="display: flex; justify-content: space-between; align-items: flex-start;">



                <div style="font-weight: bold; font-size: 1rem; color: var(--text-main);">${req.name}</div>



                <div class="status-badge ${statusClass}">${req.status}</div>



            </div>



            <div style="margin-top: 0.5rem; font-size: 0.85rem; color: var(--text-muted); display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">



                <div><strong>Hotel:</strong> ${req.hotel}</div>



                <div><strong>Fecha:</strong> ${dateStr}</div>



                <div><strong>Semana ganada:</strong> ${wonWeekStr}</div>



                <div><strong>Pax:</strong> ${req.pax}</div>



                <div><strong>Ocupación:</strong> ${req.occupancy ? req.occupancy + '%' : '-'}</div>



            </div>



            ${actionBtns}



        `;



        grid.appendChild(card);



    });







    if (grid.innerHTML === '') {



        grid.innerHTML = '<div style="flex:1; display:flex; align-items:center; justify-content:center; color: #4b5563; font-size: 0.9rem;">Sin registros</div>';



    }







    const stTotal = document.getElementById('statTotalEstancias');



    const stPend = document.getElementById('statPendingEstancias');



    if(stTotal) stTotal.textContent = totalReqs;



    if(stPend) stPend.textContent = pendingReqs;



}







var btnSolicitarEstancia = document.getElementById('btnSolicitarEstancia');



var btnSaveEstancia = document.getElementById('btnSaveEstancia');







window.openEstanciaModal = function() {



        const doOpen = () => {



            editingEstanciaId = null;



            



            let localName = 'Vendedor';



            if (typeof currentUser !== 'undefined' && currentUser) {



                localName = currentUser;



            } else {



                try {



                    let uData = JSON.parse(localStorage.getItem('powerline_current_user'));



                    if(uData && uData.firstName) localName = uData.firstName;



                } catch(e) {}



            }



            



            document.getElementById('estáType').value = currentEstanciaTab;



            const isDayPass = currentEstanciaTab === 'Day Pass';



            const startLabel = document.getElementById('estáDíateStartLabel');



            if(startLabel) startLabel.textContent = isDayPass ? 'Fecha:' : 'Llegada:';



            const endCont = document.getElementById('estáDíateEndContainer');



            if(endCont) endCont.style.display = isDayPass ? 'none' : 'block';







            const nameEl = document.getElementById('estáName');



            if (nameEl.tagName === 'SELECT') {



                nameEl.innerHTML = '<option value="">Cargando vendedores...</option>';



                db.ref('users').once('value').then(snap => {



                    let optHtml = '<option value="">Selecciona un colaborador...</option>';



                    if(snap.exists()){



                        let usersArr = Object.entries(snap.val()).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');



                        usersArr.sort((a, b) => {



                            const nameA = `${a[1].firstName} ${a[1].lastName || ''}`.trim().toUpperCase();



                            const nameB = `${b[1].firstName} ${b[1].lastName || ''}`.trim().toUpperCase();



                            return nameA.localeCompare(nameB);



                        });



                        usersArr.forEach(([uid, u]) => {



                            optHtml += `<option value="${uid}">${u.firstName} ${u.lastName || ''}</option>`;



                        });



                    }



                    nameEl.innerHTML = optHtml;



                });



            } else {



                nameEl.value = localName;



            }







            document.getElementById('estáHotel').value = 'NIZUC';



            document.getElementById('estáDíateStart').value = '';



            document.getElementById('estáDíateEnd').value = '';



            



            const wonWeekContainer = document.getElementById('estáWonWeekContainer');



            if (wonWeekContainer) {



                if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage && document.getElementById('estáWonWeek')) {



                    // Mantener el select inyectado por la consulta a Firebase



                    document.getElementById('estáWonWeek').value = '';



                } else {



                    wonWeekContainer.innerHTML = '<input type="date" id="estáWonWeek" class="modal-input">';



                }



            } else if (document.getElementById('estáWonWeek') && document.getElementById('estáWonWeek').tagName === 'INPUT') {



                document.getElementById('estáWonWeek').value = '';



            }



            



            document.getElementById('estáPax').value = '0';



            document.getElementById('estáOccupancy').value = '';



            



            document.getElementById('estanciaModal').style.display = 'flex';



        };







        if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage && typeof currentUserUid !== 'undefined') {



            db.ref('users/' + currentUserUid + '/wallet/day_passes').once('value').then(snap => {



                let disp = 0;



                let optionsHtml = '';



                if(snap.exists()){



                    const passes = snap.val();



                    const now = Date.now();



                    Object.keys(passes).forEach(pid => {



                        const p = passes[pid];



                        if(p.status === 'disponible' && now < p.expires_at) {



                            disp++;



                            let earnedDateStr = String(p.earned_dates || 'Sin fecha');



                            if (earnedDateStr.includes('-W')) {



                                const match = earnedDateStr.match(/(\d{4})-W(\d{2})/);



                                if (match) {



                                    const y = parseInt(match[1], 10);



                                    const w = parseInt(match[2], 10);



                                    const simple = new Date(y, 0, 1 + (w - 1) * 7);



                                    const dow = simple.getDay();



                                    const iso = simple;



                                    if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                                    else iso.setDate(simple.getDate() + 8 - simple.getDay());



                                    const dd = String(iso.getDate()).padStart(2, '0');



                                    const mm = String(iso.getMonth() + 1).padStart(2, '0');



                                    earnedDateStr = earnedDateStr.replace(match[0], `${dd}/${mm}/${y}`);



                                }



                            }



                            optionsHtml += '<div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;"><input type="checkbox" id="cb_' + pid + '" name="estáWonWeekCheckbox" value="' + pid + '" data-label="' + earnedDateStr + '" onchange="window.updateCheckboxStatus()"> <label for="cb_' + pid + '" style="color: var(--text-main); font-size: 0.9rem; cursor: pointer;">Premio ganado: ' + earnedDateStr + '</label></div>';



                        }



                    });



                }



                



                const wonWeekContainer = document.getElementById('estáWonWeekContainer');



                if (wonWeekContainer) {



                    



wonWeekContainer.innerHTML = '<div id="estáCostLabel" style="font-weight: bold; color: #10b981; margin-bottom: 0.5rem;">Costo Total: Calculando...</div>' + 



'<div id="estáCostStatusLabel" style="font-weight: bold; color: #ef4444; margin-bottom: 0.5rem;">0 / X premios seleccionados</div>' +



'<div id="estáWonWeek" style="max-height: 150px; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; padding: 0.5rem;">' + optionsHtml + '</div>';



setTimeout(window.updateEstanciaCost, 100);







                }







                if (disp < 1) {



                    // Silenciado para permitir uso de Tarifa de Colaborador sin molestar



                }



                doOpen();



            });



        } else { doOpen(); } };







if (btnSaveEstancia) {



    btnSaveEstancia.addEventListener('click', () => {



        const type = document.getElementById('estáType').value;



        const isDayPass = type === 'Day Pass';



        



        const methodEl = document.getElementById('estáPaymentMethod');



        const paymentMethod = methodEl ? methodEl.value : 'Premio';



        



        const nameEl = document.getElementById('estáName');



        let name = '';



        let empId = (typeof currentUserUid !== 'undefined' && currentUserUid) ? currentUserUid : 'SUPERVISOR';



        



        if (nameEl.tagName === 'SELECT') {



            if (nameEl.selectedIndex >= 0 && nameEl.value) {



                name = nameEl.options[nameEl.selectedIndex].text;



                empId = nameEl.value;



            } else {



                alert('Por favor selecciona un colaborador.');



                return;



            }



        } else {



            name = nameEl.value.trim();



        }







        const hotel = document.getElementById('estáHotel').value.trim();



        const dateStart = document.getElementById('estáDíateStart').value;



        const dateEnd = document.getElementById('estáDíateEnd').value;



        let wonWeeks = [];



        let wonWeekLabels = [];



        const checkboxes = document.querySelectorAll('input[name="estáWonWeekCheckbox"]:checked');



        if (checkboxes.length > 0) {



            checkboxes.forEach(cb => {



                wonWeeks.push(cb.value);



                wonWeekLabels.push(cb.dataset.label || cb.value);



            });



        } else {



            const wonWeekEl = document.getElementById('estáWonWeek');



            if (wonWeekEl && wonWeekEl.tagName === 'INPUT' && wonWeekEl.value) {



                wonWeeks.push(wonWeekEl.value);



                wonWeekLabels.push(wonWeekEl.value);



            }



        }



        



        const wonWeek = wonWeeks.length > 0 ? wonWeeks[0] : '';



        const wonWeekLabel = wonWeekLabels.length > 0 ? wonWeekLabels[0] : '';







        const pax = document.getElementById('estáPax').value;



        const occupancy = document.getElementById('estáOccupancy').value;







        if (!name || !hotel || !dateStart || (!isDayPass && !dateEnd)) {



            alert('Por favor completa Nombre, Hotel y Fechas.');



            return;



        }







        if (paymentMethod === 'Premio') {



            const req = window.currentEstanciaRequiredCost || 1;



            if (wonWeeks.length !== req && (checkboxes.length > 0 || !wonWeek)) {



                alert('Debes seleccionar exactamente ' + req + ' premios para esta solicitud.');



                return;



            }



        }







        const lobby = localStorage.getItem('powerline_current_lobby') || '';







        const payload = {



            type, name, hotel, dateStart, dateEnd, wonWeek, wonWeekLabel, wonWeeks, wonWeekLabels, pax, occupancy, lobby, paymentMethod,



            status: 'PENDIENTE',







            timestamp: Date.now(),



            employeeId: empId



        };







        if (loadingOverlay) loadingOverlay.style.display = 'flex';







        if (editingEstanciaId) {



            // Edit



            const ref = db.ref('estancias/' + editingEstanciaId);



            ref.once('value').then(snap => {



                const oldData = snap.val();



                payload.status = oldData.status || 'PENDIENTE';



                payload.timestamp = oldData.timestamp || Date.now();



                return ref.set(payload);



            }).then(() => {



                alert('Solicitud actualizada correctamente.');



                document.getElementById('estanciaModal').style.display = 'none';



                db.ref('estancias').once('value').then(snap => {



                    if(snap.exists()) estanciasData = snap.val();



                    else estanciasData = {};



                    renderEstancias();



                    if(loadingOverlay) loadingOverlay.style.display = 'none';



                });



            }).catch(err => {



                console.error(err);



                alert('Error: ' + err.message);



                if(loadingOverlay) loadingOverlay.style.display = 'none';



            });



        } else {



            // Create



            db.ref('estancias').push(payload).then(() => {



                if (payload.paymentMethod === 'Premio' && payload.employeeId && payload.employeeId !== 'SUPERVISOR') {



                    let passesToProcess = [];



                    if (payload.wonWeeks && Array.isArray(payload.wonWeeks)) {



                        passesToProcess = payload.wonWeeks;



                    } else if (payload.wonWeek) {



                        passesToProcess = [payload.wonWeek];



                    }



                    passesToProcess.forEach(passId => {



                        if (passId.startsWith('-')) {



                            db.ref('users/' + payload.employeeId + '/wallet/day_passes/' + passId).update({ status: 'usado' });



                        } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {



                            db.ref('users/' + payload.employeeId + '/wallet/day_passes').once('value').then(snap => {



                                if (snap.exists()) {



                                    let foundPid = null;



                                    snap.forEach(child => {



                                        if (child.val().id === passId) foundPid = child.key;



                                    });



                                    if (foundPid) {



                                        db.ref('users/' + payload.employeeId + '/wallet/day_passes/' + foundPid).update({ status: 'usado' });



                                    }



                                }



                            });



                        }



                    });



                }



                alert('¡Listo! Solicitud enviada correctamente.');



                document.getElementById('estanciaModal').style.display = 'none';



                db.ref('estancias').once('value').then(snap => {



                    if(snap.exists()) estanciasData = snap.val();



                    else estanciasData = {};



                    renderEstancias();



                    if(loadingOverlay) loadingOverlay.style.display = 'none';



                });



            }).catch(err => {



                console.error(err);



                alert('Error al enviar: ' + err.message);



                if(loadingOverlay) loadingOverlay.style.display = 'none';



            });



        }



    });



}











window.updateEstanciaCost = function() {



    const typeEl = document.getElementById('estáType');



    const hotelEl = document.getElementById('estáHotel');



    const dateStartEl = document.getElementById('estáDíateStart');



    const dateEndEl = document.getElementById('estáDíateEnd');



    const costLabel = document.getElementById('estáCostLabel');



    const paymentMethodEl = document.getElementById('estáPaymentMethod');



    



    if (!typeEl || !hotelEl || !dateStartEl || !dateEndEl) return;



    



    const isDayPass = typeEl.value === 'Day Pass';



    const hotel = hotelEl.value || '';



    const dateStart = dateStartEl.value;



    const dateEnd = dateEndEl.value;



    const isPremium = hotel === 'THE GRAND' || hotel === 'LEBLANC';







    let baseCost = 1;



    if (isPremium) {



        baseCost = isDayPass ? 2 : 8;



    } else {



        baseCost = isDayPass ? 1 : 4;



    }







    let multiplier = 1;



    if (!isDayPass && dateStart && dateEnd) {



        const d1 = new Date(dateStart);



        const d2 = new Date(dateEnd);



        const diffTime = d2 - d1;



        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));



        if (diffDays > 0) {



            multiplier = diffDays;



        }



    }



    



    const totalCost = baseCost * multiplier;



    window.currentEstanciaRequiredCost = totalCost; // Global variable to use later



    



    // Update labels and checkboxes



    if (costLabel) {



        costLabel.innerText = 'Costo Total: ' + totalCost + (totalCost === 1 ? ' premio' : ' premios');



    }



    



    updateCheckboxStatus();



};







window.updateCheckboxStatus = function() {



    const checkboxes = document.querySelectorAll('input[name="estáWonWeekCheckbox"]');



    let checkedCount = 0;



    checkboxes.forEach(cb => {



        if (cb.checked) checkedCount++;



    });



    



    const req = window.currentEstanciaRequiredCost || 1;



    



    const statusLabel = document.getElementById('estáCostStatusLabel');



    if (statusLabel) {



        statusLabel.innerText = checkedCount + ' / ' + req + ' premios seleccionados';



        if (checkedCount === req) {



            statusLabel.style.color = '#10b981'; // Green



        } else {



            statusLabel.style.color = '#ef4444'; // Red



        }



    }



    



    // Disable unchecked boxes if max reached



    checkboxes.forEach(cb => {



        if (!cb.checked && checkedCount >= req) {



            cb.disabled = true;



        } else {



            cb.disabled = false;



        }



    });



};







window.togglePaymentMethod = function() {



    const method = document.getElementById('estáPaymentMethod').value;



    const wonWeekContainer = document.getElementById('estáWonWeekContainer');



    if (wonWeekContainer) {



        if (method === 'Tarifa') {



            wonWeekContainer.style.display = 'none';



            // Clear required behavior if needed



        } else {



            wonWeekContainer.style.display = 'block';



        }



    }



};







window.toggleEstanciaMenu = function() {



    const menu = document.getElementById('estanciaSubMenu');



    const arrow = document.getElementById('estanciaArrow');



    if(menu) {



        if(menu.style.display === 'none') {



            menu.style.display = 'flex';



            if(arrow) arrow.style.transform = 'rotate(180deg)';



        } else {



            menu.style.display = 'none';



            if(arrow) arrow.style.transform = 'rotate(0deg)';



        }



    }



};







var currentDescuentosId = null;







window.openDescuentosModal = function(id) {



    const req = estanciasData[id];



    if (!req) return;



    currentDescuentosId = id;



    



    document.getElementById('descAdulto').value = req.descAdulto || '';



    document.getElementById('descMenor').value = req.descMenor || '';



    document.getElementById('comentariosEstancia').value = req.comentariosEstancia || '';



    



    document.getElementById('descuentosModal').style.display = 'flex';



};







var btnSaveDesc = document.getElementById('btnSaveDescuentos');



if (btnSaveDesc) {



    btnSaveDesc.addEventListener('click', () => {



        if (!currentDescuentosId) return;



    



    const descAdulto = document.getElementById('descAdulto').value.trim();



    const descMenor = document.getElementById('descMenor').value.trim();



    const comentarios = document.getElementById('comentariosEstancia').value.trim();



    



    const req = estanciasData[currentDescuentosId];



    if (!req) return;



    



    req.descAdulto = descAdulto;



    req.descMenor = descMenor;



    req.comentariosEstancia = comentarios;



    



    if (loadingOverlay) loadingOverlay.style.display = 'flex';



    db.ref('estancias/' + currentDescuentosId).set(req)



        .then(() => {



            document.getElementById('descuentosModal').style.display = 'none';



        })



        .finally(() => {



            if (loadingOverlay) loadingOverlay.style.display = 'none';



        });



    });



}







window.downloadEstanciaFormat = async function(id) {



    const req = estanciasData[id];



    if (!req) return;







    try {



        if(loadingOverlay) loadingOverlay.style.display = 'flex';



        



        // Fetch the template with cache busting



        const response = await fetch('formato_day_pass.xlsx?v=' + new Date().getTime());



        if (!response.ok) throw new Error('No se encontro el archivo plantilla');



        const arrayBuffer = await response.arrayBuffer();







        // Load into ExcelJS



        const workbook = new ExcelJS.Workbook();



        await workbook.xlsx.load(arrayBuffer);



        const ws = workbook.worksheets[0];







        // Find full name if possible



        let fullNameToUse = req.name;



        if (usersData) {



            let foundUser = Object.values(usersData).find(u => u.firstName && u.firstName.trim().toUpperCase() === (req.name || '').trim().toUpperCase());



            if (foundUser && foundUser.fullName) {



                fullNameToUse = foundUser.fullName;



            }



        }







        // Fill data



        ws.getCell('B10').value = fullNameToUse;



        if (req.type === 'Day Pass') {



            ws.getCell('C10').value = req.dateStart || req.date;



            ws.getCell('D10').value = '';



        } else {



            ws.getCell('C10').value = '';



            ws.getCell('D10').value = (req.dateStart && req.dateEnd) ? `${req.dateStart} al ${req.dateEnd}` : req.dateStart || req.date;



        }



        ws.getCell('E10').value = req.pax;



        ws.getCell('G10').value = req.lobby || '';



        ws.getCell('J10').value = req.hotel;



        



        let wonWeekStr = '';



        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {



            wonWeekStr = req.wonWeekLabels.map(label => {



                let parts = label.split(' - ');



                if (parts.length > 2) {



                    return parts[0] + ' - ' + parts[1];



                }



                return label;



            }).join(', ');



        } else {



            wonWeekStr = req.wonWeekLabel || '';



            if (!wonWeekStr) {



                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {



                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');



                } else {



                    wonWeekStr = req.wonWeek || req.weeks || '';



                }



            }



            if (wonWeekStr.includes(', ')) {



                wonWeekStr = wonWeekStr.split(', ').map(part => {



                    let p = part.split(' - ');



                    return (p.length > 2) ? p[0] + ' - ' + p[1] : part;



                }).join(', ');



            } else {



                let parts = wonWeekStr.split(' - ');



                if (parts.length > 2) wonWeekStr = parts[0] + ' - ' + parts[1];



            }



        }



        



        



        // Convert whatever we have into a week range



        wonWeekStr = wonWeekStr.trim();



        const formatWeekRange = (str) => {



            if (str.match(/^\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4}$/)) return str;



            



            const formatDt = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth()+1).padStart(2, '0') + '/' + d.getFullYear();



            



            const semMatch = str.match(/Semana\s+(\d+)\s*\((\d{4})\)/i);



            if (semMatch) {



                const w = parseInt(semMatch[1]);



                const y = parseInt(semMatch[2]);



                const simple = new Date(y, 0, 1 + (w - 1) * 7);



                const dow = simple.getDay();



                const ISOweekStart = new Date(simple);



                if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



                else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



                



                const end = new Date(ISOweekStart);



                end.setDate(end.getDate() + 6);



                return `${formatDt(ISOweekStart)} - ${formatDt(end)}`;



            }



            



            const dateMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);



            if (dateMatch) {



                const d = new Date(dateMatch[3], dateMatch[2]-1, dateMatch[1]);



                const day = d.getDay() || 7;



                const start = new Date(d);



                start.setDate(d.getDate() - day + 1);



                const end = new Date(start);



                end.setDate(start.getDate() + 6);



                return `${formatDt(start)} - ${formatDt(end)}`;



            }



            return str;



        };



        



        ws.getCell('N10').value = wonWeekStr.split(', ').map(part => formatWeekRange(part.trim())).join(', ');



        



        ws.getCell('O10').value = req.descAdulto || '';



        ws.getCell('P10').value = req.descMenor || '';



        ws.getCell('Q10').value = req.comentariosEstancia || ''; 







        // Set print options



        ws.pageSetup.fitToPage = true;



        ws.pageSetup.fitToWidth = 1;



        ws.pageSetup.fitToHeight = 1;







        // Generate download



        const buffer = await workbook.xlsx.writeBuffer();



        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });



        const url = window.URL.createObjectURL(blob);



        const a = document.createElement('a');



        a.href = url;



        a.download = `Formato_Estancia_${req.name}.xlsx`;



        document.body.appendChild(a);



        a.click();



        document.body.removeChild(a);



        window.URL.revokeObjectURL(url);



        



        if(loadingOverlay) loadingOverlay.style.display = 'none';



    } catch (err) {



        console.error(err);



        alert('Error al generar el archivo: ' + err.message);



        if(loadingOverlay) loadingOverlay.style.display = 'none';



    }



};







// ==========================================



// PREMIOS (DAY PASSES WALLET) LOGIC



// ==========================================



var currentPremiosUsers = {};







window.loadPremiosManagement = function() {



    db.ref('users').on('value', snap => {



        const tbody = document.getElementById('walletTableBody');



        if (!tbody) return;



        



        if (!snap.exists()) {



            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #64748b;">No hay billeteras.</td></tr>';



            return;



        }







        currentPremiosUsers = snap.val();



        let html = '';



        const sortedKeys = Object.keys(currentPremiosUsers).sort((a, b) => {



            const nameA = (currentPremiosUsers[a].fullName || currentPremiosUsers[a].firstName || '').toUpperCase();



            const nameB = (currentPremiosUsers[b].fullName || currentPremiosUsers[b].firstName || '').toUpperCase();



            return nameA.localeCompare(nameB);



        });







        sortedKeys.forEach(uid => {



            const user = currentPremiosUsers[uid];



            if(user.role === 'supervisor' || user.role === 'gerente' || user.role === 'admin') return;



            



            const wallet = user.wallet || {};



            const passes = wallet.day_passes || {};



            



            let disponibles = 0;



            let usados = 0;



            let expirados = 0;



            const now = new Date().getTime();







            let needsUpdate = false;



            Object.keys(passes).forEach(pid => {



                const p = passes[pid];



                if (p.status === 'disponible' && now > p.expires_at) {



                    p.status = 'expirado';



                    needsUpdate = true;



                }



                



                if (p.status === 'disponible') disponibles++;



                else if (p.status === 'usado') usados++;



                else if (p.status === 'expirado') expirados++;



            });







            if (needsUpdate) {



                db.ref('users/' + uid + '/wallet/day_passes').set(passes);



            }







            const name = user.fullName || user.firstName || 'Sin Nombre';



            html += `



                <tr style="border-bottom: 1px solid #2D2D2D;">



                    <td style="padding: 1rem; color: var(--text-main);">${name}</td>



                    <td style="padding: 1rem; color: #10b981; font-weight: bold; text-align: center;">${disponibles}</td>



                    <td style="padding: 1rem; color: #64748b; text-align: center;">${usados}</td>



                    <td style="padding: 1rem; color: #ef4444; text-align: center;">${expirados}</td>



                    <td style="padding: 1rem; text-align: right;">



                        <button onclick="openEditWalletModal('${uid}')" style="background: transparent; border: 1px solid #f8fafc; color: #f8fafc; padding: 0.4rem 0.8rem; border-radius: 4px; cursor: pointer; font-size: 0.8rem">Ver Pases</button>



                    </td>



                </tr>



            `;



        });



        



        tbody.innerHTML = html;



    });



};







window.openManualPassModal = function() {



    const sel = document.getElementById('manualPassVendor');



    sel.innerHTML = '<option value="">Selecciona un vendedor...</option>';



    



    let usersArr = Object.keys(currentPremiosUsers).filter(uid => currentPremiosUsers[uid].isActive !== false).map(uid => {



        const u = currentPremiosUsers[uid];



        const name = u.fullName || u.firstName || 'Sin Nombre';



        return { uid, name: name.toUpperCase() };



    });



    usersArr.sort((a, b) => a.name.localeCompare(b.name));



    usersArr.forEach(item => {



        sel.innerHTML += `<option value="${item.uid}">${item.name}</option>`;



    });



    



    document.getElementById('manualPassReason').value = '';



    document.getElementById('manualPassModal').style.display = 'flex';



};







window.closeManualPassModal = function() {



    document.getElementById('manualPassModal').style.display = 'none';



};







window.openEditWalletModal = function(uid) {



    const user = currentPremiosUsers[uid];



    if (!user) return;



    



    document.getElementById('editWalletUserName').textContent = user.fullName || user.firstName || 'Sin Nombre';



    



    const tbody = document.getElementById('editWalletTableBody');



    const passes = (user.wallet && user.wallet.day_passes) ? user.wallet.day_passes : {};



    



    if (Object.keys(passes).length === 0) {



        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 1rem; color: #64748b;">No hay pases en esta billetera.</td></tr>';



        document.getElementById('editWalletModal').style.display = 'flex';



        return;



    }



    



    let html = '';



    const sortedPids = Object.keys(passes).sort((a,b) => {



        const tA = passes[a].created_at || (passes[a].expires_at - 15778463000); // approx 6 months



        const tB = passes[b].created_at || (passes[b].expires_at - 15778463000);



        return tB - tA;



    });



    



    sortedPids.forEach(pid => {



        const p = passes[pid];



        let d = new Date(p.expires_at);



        d.setMonth(d.getMonth() - 6);



        const dateStr = new Date(p.created_at || d.getTime()).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});



        const expStr = new Date(p.expires_at).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});



        



        let statusColor = '#9ca3af';



        if (p.status === 'disponible') statusColor = '#10b981';



        if (p.status === 'expirado') statusColor = '#ef4444';



        



        const isDisponible = p.status === 'disponible';



        const isUsado = p.status === 'usado';



        



        html += `



            <tr style="border-bottom: 1px solid #2D2D2D;">



                <td style="padding: 0.8rem; font-size: 0.85rem; color: var(--text-main);">



                    <div style="font-weight: 500;">${dateStr}</div>



                    <div style="color: #9ca3af; font-size: 0.75rem;">${p.earned_dates || p.reason || 'Premio'}</div>



                </td>



                <td style="padding: 0.8rem; font-size: 0.85rem; color: var(--text-muted);">${expStr}</td>



                <td style="padding: 0.8rem; font-size: 0.85rem; color: ${statusColor}; text-transform: capitalize;">${p.status}</td>



                <td style="padding: 0.8rem; text-align: right;">



                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">



                        ${isUsado ? '' : `<button onclick="toggleDayPassStatus('${uid}', '${pid}', '${p.status}')" style="background: transparent; border: 1px solid #10b981; color: #10b981; padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.7rem; cursor: pointer" title="Marcar como ${isDisponible ? 'Usado' : 'Disponible'}">${isDisponible ? 'Gastar' : 'Restaurar'}</button>`}



                        <button onclick="deleteDayPass('${uid}', '${pid}')" style="background: transparent; border: 1px solid #ef4444; color: #ef4444; padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.7rem; cursor: pointer" title="Eliminar Pase">&#x1F5D1;</button>



                    </div>



                </td>



            </tr>



        `;



    });



    



    tbody.innerHTML = html;



    document.getElementById('editWalletModal').style.display = 'flex';



};







window.closeEditWalletModal = function() {



    document.getElementById('editWalletModal').style.display = 'none';



};







window.deleteDayPass = function(uid, pid) {



    Swal.fire({title: '¿Estás seguro de eliminar este Day Pass permanentemente?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('users/' + uid + '/wallet/day_passes/' + pid).remove().then(() => {



            // refresh modal automatically handled by .on('value')? No, we might need to manually call openEditWalletModal again



            openEditWalletModal(uid); });



    } });



};







window.toggleDayPassStatus = function(uid, pid, currentStatus) {



    const newStatus = currentStatus === 'disponible' ? 'usado' : 'disponible';



    Swal.fire({title: `¿Cambiar estado a ${newStatus.toUpperCase()}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 



        db.ref('users/' + uid + '/wallet/day_passes/' + pid).update({ status: newStatus }).then(() => {



            openEditWalletModal(uid); });



    } });



};







window.toggleManualReason = function() {



    const sel = document.getElementById('manualPassReasonSelect');



    const inp = document.getElementById('manualPassReason');



    if (sel && inp) {



        if (sel.value === 'Otro') {



            inp.style.display = 'block';



        } else {



            inp.style.display = 'none';



        }



    }



};







window.saveManualPass = function() {



    const uid = document.getElementById('manualPassVendor').value;



    const selectVal = document.getElementById('manualPassReasonSelect') ? document.getElementById('manualPassReasonSelect').value : 'Otro';



    const rawReason = document.getElementById('manualPassReason').value.trim();



    const reason = (selectVal === 'Otro') ? rawReason : selectVal;







    const weekInput = document.getElementById('manualPassWeek').value;



    



    if (!uid) return alert('Selecciona un vendedor.');



    if (!reason) return alert('Ingresa un motivo.');



    if (!weekInput) return alert('Selecciona una semana.');



    



    const year = parseInt(weekInput.substring(0, 4));



    const weekStr = weekInput.substring(6);



    const week = parseInt(weekStr);



    



    function getDateOfISOWeek(w, y) {



        var simple = new Date(y, 0, 1 + (w - 1) * 7);



        var dow = simple.getDay();



        var ISOweekStart = simple;



        if (dow <= 4)



            ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



        else



            ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



        return ISOweekStart;



    }



    



    const monday = getDateOfISOWeek(week, year);



    const sunday = new Date(monday);



    sunday.setDate(sunday.getDate() + 6);



    



    const now = new Date();



    const expires = new Date(monday);



    expires.setMonth(expires.getMonth() + 6);



    



    const ddM = String(monday.getDate()).padStart(2, '0');



    const mmM = String(monday.getMonth() + 1).padStart(2, '0');



    const yyyyM = monday.getFullYear();



    



    const ddS = String(sunday.getDate()).padStart(2, '0');



    const mmS = String(sunday.getMonth() + 1).padStart(2, '0');



    const yyyyS = sunday.getFullYear();



    



    let formattedDate = `${ddM}/${mmM}/${yyyyM} - ${ddS}/${mmS}/${yyyyS}`;



    



    const dp = {



        id: 'manual_' + now.getTime(),



        created_at: now.getTime(),



        earned_dates: `${formattedDate} - ${reason}`,



        expires_at: expires.getTime(),



        status: 'disponible'



    };



    



    db.ref('users/' + uid + '/wallet/day_passes').push(dp).then(() => {



        alert('Premio otorgado manualmente.');



        closeManualPassModal();



        if (typeof renderSuperEstancias === 'function') renderSuperEstancias();



    }).catch(err => {



        console.error(err);



        alert('Error: ' + err.message);



    });



};







window.syncDayPasses = function() {



    const weekInput = document.getElementById('horarioVariablesWeek').value;



    if (!weekInput) return alert('Selecciona una semana.');



    



    const year = parseInt(weekInput.substring(0, 4));



    const weekStr = weekInput.substring(6);



    const week = parseInt(weekStr);



    



    function getDateOfISOWeek(w, y) {



        var simple = new Date(y, 0, 1 + (w - 1) * 7);



        var dow = simple.getDay();



        var ISOweekStart = simple;



        if (dow <= 4)



            ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



        else



            ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



        return ISOweekStart;



    }



    



    const monday = getDateOfISOWeek(week, year);



    const sunday = new Date(monday);



    sunday.setDate(sunday.getDate() + 6);



    



    const dateRangeStr = `${monday.toLocaleDateString('es-ES', {day: '2-digit', month:'short'})} al ${sunday.toLocaleDateString('es-ES', {day:'2-digit', month:'short', year:'numeric'})}`;



    const weekId = `sem_${week}_${year}`;



    



    const lobbies = ['NIZUC', 'SUNRISE', 'THE GRAND'];



    let allDates = [];



    for(let i=0; i<7; i++){



        let d = new Date(monday);



        d.setDate(d.getDate() + i);



        allDates.push(((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(d));



    }



    



    let userTotals = {};



    



    db.ref('historico').once('value').then(snap => {



        if (!snap.exists()) {



            alert('No hay datos historicos para calcular.'); return;



        }



        const hData = snap.val();



        



        lobbies.forEach(lobby => {



            if(!hData[lobby]) return;



            allDates.forEach(date => {



                if(!hData[lobby][date]) return;



                const rows = hData[lobby][date];



                if(Array.isArray(rows)){



                    rows.forEach(r => {



                        if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;



                        if(!userTotals[r.name]) userTotals[r.name] = { name: r.name, ventas: 0, arpon: 0, cierre: 0, uid: null };



                        userTotals[r.name].ventas += (parseFloat(r.ventas) || 0);



                        userTotals[r.name].arpon += (parseFloat(r.arpon) || 0);



                        userTotals[r.name].cierre += (parseFloat(r.cierre) || 0);



                    });



                } else {



                    Object.keys(rows).forEach(idx => {



                        const r = rows[idx];



                        if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;



                        if(!userTotals[r.name]) userTotals[r.name] = { name: r.name, ventas: 0, arpon: 0, cierre: 0, uid: null };



                        userTotals[r.name].ventas += (parseFloat(r.ventas) || 0);



                        userTotals[r.name].arpon += (parseFloat(r.arpon) || 0);



                        userTotals[r.name].cierre += (parseFloat(r.cierre) || 0);



                    });



                }



            });



        });



        



        let resultsArray = Object.values(userTotals);



        let sortedArray = [...resultsArray].sort((a, b) => {



            if (b.ventas !== a.ventas) return b.ventas - a.ventas;



            return b.cierre - a.cierre; 



        });



        



        let topVentasNames = sortedArray.filter(r => (r.ventas) > 0).slice(0, 3).map(u => u.name.toUpperCase());



        



        if (topVentasNames.length === 0) {



            return alert('No hubo ventas registradas en esa semana. No hay Top 3.');



        }







        Object.keys(currentPremiosUsers).forEach(uid => {



            const u = currentPremiosUsers[uid];



            const shortName = (u.firstName || u.name || u.fullName || '').toUpperCase().trim();



            const fullName = (u.fullName || '').toUpperCase().trim();



            



            const isTop3 = topVentasNames.some(topName => {



                const cleanTop = topName.trim();



                return cleanTop === shortName || cleanTop === fullName || shortName.startsWith(cleanTop) || fullName.startsWith(cleanTop) || fullName.includes(cleanTop) || cleanTop.includes(shortName);



            });







            if (isTop3) {



                let passes = (u.wallet && u.wallet.day_passes) ? u.wallet.day_passes : {};



                let hasThisWeek = false;



                Object.keys(passes).forEach(pid => {



                    if (passes[pid].id === weekId) hasThisWeek = true;



                });



                



                if (!hasThisWeek) {



                    const now = new Date();



                    const expires = new Date();



                    expires.setMonth(expires.getMonth() + 6);



                    db.ref('users/' + uid + '/wallet/day_passes').push({



                        id: weekId,



                        created_at: now.getTime(),



                        earned_dates: `Top 3 - Sem ${week}`,



                        expires_at: expires.getTime(),



                        status: 'disponible'



                    });



                }



            } else {



                if (u.wallet && u.wallet.day_passes) {



                    Object.keys(u.wallet.day_passes).forEach(pid => {



                        const p = u.wallet.day_passes[pid];



                        if (p.id === weekId) {



                            if (p.status === 'disponible') {



                                db.ref('users/' + uid + '/wallet/day_passes/' + pid).remove();



                            } else {



                                console.warn(`Usuario ${shortName} ya uso el Day Pass revocado de ${weekId}`);



                            }



                        }



                    });



                }



            }



        });



        



        alert(`Sincronizacion completada.\\n\\nTop 3 detectado:\\n1. ${topVentasNames[0] || '-'}\\n2. ${topVentasNames[1] || '-'}\\n3. ${topVentasNames[2] || '-'}`);



    });



};







window.loadMyPremios = function() {



    if (!currentUserUid) return;



    db.ref('users/' + currentUserUid).on('value', snap => {



        const tbody = document.getElementById('myWalletTableBody');



        if (!tbody) return;



        



        const statDisp = document.getElementById('walletStatDisponibles');



        const statUsa = document.getElementById('walletStatUsados');



        const statExp = document.getElementById('walletStatExpirados');







        if (!snap.exists()) {



            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem; color: #64748b;">No hay premios registrados.</td></tr>';



            return;



        }







        const user = snap.val();



        const wallet = user.wallet || {};



        const passes = wallet.day_passes || {};



        



        let disponibles = 0;



        let usados = 0;



        let expirados = 0;



        const now = new Date().getTime();







        let needsUpdate = false;



        let html = '';



        



        const passesArray = Object.keys(passes).map(k => { return { pid: k, ...passes[k] }});



        passesArray.sort((a,b) => b.expires_at - a.expires_at);







        if (passesArray.length === 0) {



            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem; color: #64748b;">No tienes premios ganados a\u00fan.</td></tr>';



            if(statDisp) statDisp.innerText = '0';



            if(statUsa) statUsa.innerText = '0';



            if(statExp) statExp.innerText = '0';



            return;



        }







        passesArray.forEach(p => {



            if (p.status === 'disponible' && now > p.expires_at) {



                p.status = 'expirado';



                needsUpdate = true;



            }



            



            if (p.status === 'disponible') disponibles++;



            else if (p.status === 'usado') usados++;



            else if (p.status === 'expirado') expirados++;



            



            const expiresDate = new Date(p.expires_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });



            let statusBadge = '';



            if (p.status === 'disponible') statusBadge = '<span style="background: rgba(16, 185, 129, 0.2); color: #10b981; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">DISPONIBLE</span>';



            else if (p.status === 'usado') statusBadge = '<span style="background: rgba(100, 116, 139, 0.2); color: #64748b; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">USADO</span>';



            else statusBadge = '<span style="background: rgba(239, 68, 68, 0.2); color: #ef4444; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-weight: bold;">EXPIRADO</span>';



            



                let earnedDateStr = String(p.earned_dates || 'Sin fecha');



                if (earnedDateStr.includes('-W')) {



                    const match = earnedDateStr.match(/(\d{4})-W(\d{2})/);



                    if (match) {



                        const y = parseInt(match[1], 10);



                        const w = parseInt(match[2], 10);



                        const simple = new Date(y, 0, 1 + (w - 1) * 7);



                        const dow = simple.getDay();



                        const iso = simple;



                        if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1);



                        else iso.setDate(simple.getDate() + 8 - simple.getDay());



                        const dd = String(iso.getDate()).padStart(2, '0');



                        const mm = String(iso.getMonth() + 1).padStart(2, '0');



                        earnedDateStr = earnedDateStr.replace(match[0], `${dd}/${mm}/${y}`);



                    }



                }



                html += `



                <tr style="border-bottom: 1px solid #2D2D2D;">



                    <td style="padding: 1rem; color: var(--text-main);">${earnedDateStr}</td>



                    <td style="padding: 1rem; color: #9ca3af;">${expiresDate}</td>



                    <td style="padding: 1rem; text-align: center;">${statusBadge}</td>



                </tr>



            `;



        });







        if (needsUpdate) {



            let updateObj = {};



            passesArray.forEach(p => { updateObj[p.pid] = { id: p.id, earned_dates: p.earned_dates, expires_at: p.expires_at, status: p.status }; });



            db.ref('users/' + currentUserUid + '/wallet/day_passes').set(updateObj);



        }







        tbody.innerHTML = html;



        if(statDisp) statDisp.innerText = disponibles;



        if(statUsa) statUsa.innerText = usados;



        if(statExp) statExp.innerText = expirados;



    });



};











document.addEventListener('change', function(e) { 



    if(e.target && e.target.id === 'estáName' && e.target.tagName === 'SELECT') { 



        const uid = e.target.value; 



        const wonWeekContainer = document.getElementById('estáWonWeekContainer'); 



        if(!uid) { 



            if(wonWeekContainer) wonWeekContainer.innerHTML = '<input type="date" id="estáWonWeek" class="modal-input">'; 



            return; 



        } 



        db.ref('users/' + uid + '/wallet/day_passes').once('value').then(snap => { 



            let disp = 0; 



            let optionsHtml = ''; 



            if(snap.exists()) { 



                const passes = snap.val(); 



                const now = Date.now(); 



                Object.keys(passes).forEach(pid => { 



                    const p = passes[pid];



                    const isSelected = (typeof window.editingEstanciaWonWeek !== 'undefined' && window.editingEstanciaWonWeek === p.id);



                    if((p.status === 'disponible' && now < p.expires_at) || isSelected) { 



                        if (p.status === 'disponible') disp++; 



                        let earnedDateStr = String(p.earned_dates || 'Sin fecha'); 



                        if (earnedDateStr.includes('-W')) { 



                            const match = earnedDateStr.match(/(\d{4})-W(\d{2})/); 



                            if (match) { 



                                const y = parseInt(match[1], 10); 



                                const w = parseInt(match[2], 10); 



                                const simple = new Date(y, 0, 1 + (w - 1) * 7); 



                                const dow = simple.getDay(); 



                                const iso = new Date(simple); 



                                if (dow <= 4) iso.setDate(simple.getDate() - simple.getDay() + 1); 



                                else iso.setDate(simple.getDate() + 8 - simple.getDay()); 



                                const dd = String(iso.getDate()).padStart(2, '0'); 



                                const mm = String(iso.getMonth() + 1).padStart(2, '0'); 



                                earnedDateStr = earnedDateStr.replace(match[0], dd + '/' + mm + '/' + y); 



                            } 



                        } 



                        const extraLabel = isSelected && p.status !== 'disponible' ? ` (${p.status})` : '';



                        optionsHtml += '<div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;"><input type="checkbox" id="cb_' + pid + '" name="estáWonWeekCheckbox" value="' + pid + '" data-label="' + earnedDateStr + extraLabel + '" onchange="window.updateCheckboxStatus()"> <label for="cb_' + pid + '" style="color: var(--text-main); font-size: 0.9rem; cursor: pointer;">Premio ganado: ' + earnedDateStr + extraLabel + '</label></div>'; 



                    } 



                }); 



            } 



            if(wonWeekContainer) { 



                



wonWeekContainer.innerHTML = '<div id="estáCostLabel" style="font-weight: bold; color: #10b981; margin-bottom: 0.5rem;">Costo Total: Calculando...</div>' + 



'<div id="estáCostStatusLabel" style="font-weight: bold; color: #ef4444; margin-bottom: 0.5rem;">0 / X premios seleccionados</div>' +



'<div id="estáWonWeek" style="max-height: 150px; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; padding: 0.5rem;">' + optionsHtml + '</div>';



setTimeout(window.updateEstanciaCost, 100);



 



            } 



            if (disp < 1) { 



                // Silenciado para permitir Tarifa de Colaborador



            } 



        }); 



    } 



});







(function restáoreState() {



    const rStr = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'vend' : 'admin';



    const savedView = localStorage.getItem('powerline_last_view_' + rStr) || 'podio';



    



    if (savedView === 'vacaciones') {



        const savedVacTab = localStorage.getItem('powerline_last_vac_tab_' + rStr) || 'D\u00edas de descanso';



        let el = Array.from(document.querySelectorAll('#vacacionesSubMenu .crm-nav-sublink')).find(l => l.textContent.includes(savedVacTab) || (l.getAttribute('onclick') && l.getAttribute('onclick').includes(savedVacTab)));



        if(window.showVacaciones) window.showVacaciones(savedVacTab, el);



        if (document.getElementById('vacacionesSubMenu')) document.getElementById('vacacionesSubMenu').style.display = 'flex';



        if (document.getElementById('vacArrow')) document.getElementById('vacArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'estancias') {



        const savedEstTab = localStorage.getItem('powerline_last_está_tab_' + rStr) || 'Noches';



        let el = Array.from(document.querySelectorAll('#estanciaSubMenu .crm-nav-sublink')).find(l => l.textContent.includes(savedEstTab) || (l.getAttribute('onclick') && l.getAttribute('onclick').includes(savedEstTab)));



        if(window.showEstancia) window.showEstancia(savedEstTab, el);



        if (document.getElementById('estanciaSubMenu')) document.getElementById('estanciaSubMenu').style.display = 'flex';



        if (document.getElementById('estanciaArrow')) document.getElementById('estanciaArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'horario') {



        const savedHorTab = localStorage.getItem('powerline_last_hor_tab_' + rStr) || 'Generador';



        let el = Array.from(document.querySelectorAll('#horarioSubMenu .crm-nav-sublink')).find(l => l.getAttribute('onclick') && l.getAttribute('onclick').includes(savedHorTab));



        if(window.showHorario) window.showHorario(savedHorTab, el);



        if (document.getElementById('horarioSubMenu')) document.getElementById('horarioSubMenu').style.display = 'flex';



        if (document.getElementById('horarioArrow')) document.getElementById('horarioArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'resultados') {



        const filter = localStorage.getItem('powerline_last_filter_resultados_' + rStr) || 'weekly';



        let el = Array.from(document.querySelectorAll('#resultadosSubMenu .crm-nav-sublink')).find(l => l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'resultados', '${filter}'`));



        if (window.setCombinedFilter && el) {



            window.setCombinedFilter('resultados', filter, el);



        } else if(window.showView) {



            window.showView('resultados');



        }



        if (document.getElementById('resultadosSubMenu')) document.getElementById('resultadosSubMenu').style.display = 'flex';



        if (document.getElementById('resultadosArrow')) document.getElementById('resultadosArrow').style.transform = 'rotate(180deg)';



    } else if (savedView === 'podio') {



        const filter = localStorage.getItem('powerline_last_filter_podio_' + rStr) || 'daily';



        let el = Array.from(document.querySelectorAll('#podioSubMenu .crm-nav-sublink')).find(l => l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'podio', '${filter}'`));



        if (window.setCombinedFilter && el) {



            window.setCombinedFilter('podio', filter, el);



        } else if(window.showView) {



            window.showView('podio');



        }



        if (document.getElementById('podioSubMenu')) document.getElementById('podioSubMenu').style.display = 'flex';



        if (document.getElementById('podioArrow')) document.getElementById('podioArrow').style.transform = 'rotate(180deg)';



    } else {



        if(window.showView) window.showView(savedView);



    }



})();







// Custom Filter for User Table



window.filterUserTable = function() {



    const input = document.getElementById('userSearchInput');



    if (!input) return;



    const filter = input.value.toUpperCase();



    const tbody = document.getElementById('usersTableBody');



    if (!tbody) return;



    const trs = tbody.getElementsByTagName('tr');



    



    for (let i = 0; i < trs.length; i++) {



        // Ignorar encabezados de categora que tienen colspan 7



        if (trs[i].cells.length === 1) {



            continue;



        }



        



        // Cells: 0: #, 1: fullName, 2: username, 3: ID, 4: Role, 5: Aúntiguedad, 6: Actions



        const fullName = trs[i].cells[1] ? trs[i].cells[1].textContent : '';



        const username = trs[i].cells[2] ? trs[i].cells[2].textContent : '';



        const uid = trs[i].cells[3] ? trs[i].cells[3].textContent : '';



        



        if (fullName.toUpperCase().indexOf(filter) > -1 || 



            username.toUpperCase().indexOf(filter) > -1 ||



            uid.toUpperCase().indexOf(filter) > -1) {



            trs[i].style.display = '';



        } else {



            trs[i].style.display = 'none';



        }



    }



};



















window.addEventListener('load', () => {



    const params = new URLSearchParams(window.location.search);



    const view = params.get('view');



    if (view && typeof showView === 'function') {



        setTimeout(() => showView(view), 200);



    }



});







// ==========================================



// GENERATOR.JS - Algoritmo Generador de Horarios



// ==========================================







var generatedSchedule = null; // Stores the draft schedule



var currentGeneratorWeekStr = null;







function sanitizeForFirebase(obj) {



    if (!obj || typeof obj !== 'object') return obj;



    const clean = {};



    for (const key in obj) {



        const safeKey = key.replace(/\./g, '_DOT_').replace(/\#/g, '_HASH_').replace(/\$/g, '_DOLLAR_').replace(/\[/g, '_LBRACK_').replace(/\]/g, '_RBRACK_').replace(/\//g, '_SLASH_');



        clean[safeKey] = obj[key];



    }



    return JSON.parse(JSON.stringify(clean));



}







function desanitizeFromFirebase(obj) {



    if (!obj || typeof obj !== 'object') return obj;



    const original = {};



    for (const safeKey in obj) {



        const key = safeKey.replace(/_DOT_/g, '.').replace(/_HASH_/g, '#').replace(/_DOLLAR_/g, '$').replace(/_LBRACK_/g, '[').replace(/_RBRACK_/g, ']').replace(/_SLASH_/g, '/');



        original[key] = obj[safeKey];



    }



    return original;



}







document.addEventListener('DOMContentLoaded', () => {



    const btnGen = document.getElementById('btnGenerarHorario');



    if (btnGen) {



        btnGen.addEventListener('click', () => {



            if (typeof window.generateHorarioSemanal === 'function') {



                window.generateHorarioSemanal();



            }



        });



    }



});







window.loadPublishedHorario = function() {



    const picker = document.getElementById('horarioWeekPicker');



    const weekInput = picker ? picker.value : '';



    const container = document.getElementById('horarioContent') || document.getElementById('horarioContentArea');



    if (!container) return;







    // Helper to render a published snapshot



    function renderPublishedSnap(snapVal, weekIdForAfectos) {



        generatedSchedule = desanitizeFromFirebase(snapVal.grid);



        let sellersList = Object.keys(generatedSchedule);



        if (sellersList.length === 0) {



            container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado.</h3>';



            return;



        }



        let weekDates = Object.keys(generatedSchedule[sellersList[0]]).sort();



        let sellers = sellersList.map(name => ({ name: name, tier: '' }));



        firebase.database().ref(`horario_settings/afectos_semana/${weekIdForAfectos}`).once('value').then(snapAfectos => {



            let rawAfectos = snapAfectos.val() || {};



            let normalizedAfectos = {};



            const daysNameAfectos = ['Domingo', 'Lunes', 'Martes', 'Mi\u00e9rcoles', 'Jueves', 'Viernes', 'S\u00e1bado'];



            weekDates.forEach(dateStr => {



                let dt = new Date(dateStr + 'T12:00:00');



                let diaNombre = daysNameAfectos[dt.getDay()];



                normalizedAfectos[dateStr] = {



                    nizuc: rawAfectos.nizuc ? (rawAfectos.nizuc[diaNombre] || 0) : 0,



                    sunrise: rawAfectos.sunrise ? (rawAfectos.sunrise[diaNombre] || 0) : 0,



                    grand: rawAfectos.grand ? (rawAfectos.grand[diaNombre] || 0) : 0



                };



            });



            renderHorarioGrid(weekDates, sellers, normalizedAfectos, true); // true = readonly



        });



    }







    { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }







    // If there's a week picker (supervisor panel), load that specific week



    if (weekInput) {



        const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;



        firebase.database().ref('horarios_publicados/' + weekId).once('value').then(snap => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            if (snap.exists() && snap.val().published) {



                renderPublishedSnap(snap.val(), weekId);



            } else {



                container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado para esta semana.</h3>';



            }



        }).catch(err => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            console.error(err);



            container.innerHTML = '<h3 style="color: #ef4444; text-align: center; margin-top: 3rem;">Error al cargar el horario.</h3>';



        });



    } else {



        // No picker — vendor panel: auto-load the most recently published schedule



        firebase.database().ref('horarios_publicados').orderByChild('updatedAt').limitToLast(1).once('value').then(snap => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            if (snap.exists()) {



                let weekId = null;



                let data = null;



                snap.forEach(child => {



                    weekId = child.key;



                    data = child.val();



                });



                if (data && data.published) {



                    // Show the week label to the vendor



                    const titleEl = document.getElementById('horarioTitle');



                    const subtitleEl = document.getElementById('horarioSubtitle');



                    if (titleEl) {



                        // Convert sem_26_2026 → "Semana 26, 2026"



                        const parts = weekId.replace('sem_', '').split('_');



                        titleEl.innerHTML = `&#x1F4C5; Horario Semanal &mdash; Semana ${parts[0]}, ${parts[1]}`;



                    }



                    if (subtitleEl) subtitleEl.innerHTML = 'Horario grupal publicado.';



                    renderPublishedSnap(data, weekId);



                } else {



                    container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado.</h3>';



                }



            } else {



                container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado.</h3>';



            }



        }).catch(err => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            console.error(err);



            container.innerHTML = '<h3 style="color: #ef4444; text-align: center; margin-top: 3rem;">Error al cargar el horario.</h3>';



        });



    }



};







// Shared day name map used throughout the generator



var DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];







// The main function to calculate everything



window.generateHorarioSemanal = async function() {



    const picker = document.getElementById('horarioWeekPicker');



    let weekInput = picker ? picker.value : '';



    



    if (!weekInput && currentGeneratorWeekStr) {



        weekInput = currentGeneratorWeekStr;



    }



    



    if (!weekInput) return alert('Selecciona una semana en el panel superior.');



    



    currentGeneratorWeekStr = weekInput; // ej: "2026-W24"



    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;



    



    { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }



    // Check for draft



    try {



        const snapDraft = await firebase.database().ref('horarios_borradores/' + weekId).once('value');



        if (snapDraft.exists() && snapDraft.val().grid) {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            



            const cargarBorrador = await new Promise((resolve) => {



                const modalHtml = `



                <div id="draftConfirmModal" class="modal-overlay" style="z-index: 99999; display: flex;">



                    <div class="modal-content" style="max-width: 400px; text-align: center;">



                        <h3 style="color: var(--primary); margin-top: 0;">&#128190; Borrador Guardado</h3>



                        <p style="color: #9ca3af; margin-bottom: 2rem;">Existe un borrador guardado para esta semana. ¿Qué deseas hacer?</p>



                        <div style="display: flex; flex-direction: column; gap: 1rem;">



                            <button id="btnLoadDraft" class="btn-modal btn-primary" style="padding: 1rem;">Cargar Borrador</button>



                            <button id="btnNewDraft" class="btn-modal btn-cancel" style="padding: 1rem; color: #9ca3af; border: 1px solid #9ca3af; background: transparent">Generar Horario Nuevo</button>



                        </div>



                    </div>



                </div>`;



                document.body.insertAdjacentHTML('beforeend', modalHtml);



                



                document.getElementById('btnLoadDraft').onclick = () => {



                    document.getElementById('draftConfirmModal').remove();



                    resolve(true);



                };



                document.getElementById('btnNewDraft').onclick = () => {



                    document.getElementById('draftConfirmModal').remove();



                    resolve(false);



                };



            });



            



            if (cargarBorrador) {



                window.loadDraftHorario(weekId, weekInput);



                return;



            }



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }



        }



    } catch (e) {



        console.error("Error checking for draft:", e);



    }







    



    try {



        // 1. Fetch Data



        const [snapUsers, snapLimites, snapAfectos, snapExcep, snapHist, snapSupDescanso, snapVacaciones] = await Promise.all([



            firebase.database().ref('users').once('value'),



            firebase.database().ref('horario_settings/limites').once('value'),



            firebase.database().ref(`horario_settings/afectos_semana/${weekId}`).once('value'),



            firebase.database().ref('horario_settings/excepciones').once('value'),



            firebase.database().ref('historico').once('value'),



            firebase.database().ref(`horario_settings/sup_descanso/${weekId}`).once('value'),



            firebase.database().ref('peticiones').once('value')



        ]);







        const usersData = snapUsers.val() || {};



        const limites = snapLimites.val() || {};



        let afectos = snapAfectos.val() || {};



        const excepciones = snapExcep.val() || {};



        const historico = snapHist.val() || {};



        const supDescanso = snapSupDescanso.val() || {};



        const peticionesData = snapVacaciones.val() || {};







        // Mapa de día-nombre a índice ISO (Lunes=0, Martes=1...)



        const diasMap = {'Lunes':0,'Martes':1,'Mi\u00e9rcoles':2,'Jueves':3,'Viernes':4,'S\u00e1bado':5,'Domingo':6};



        // Función para saber si el sup de un lobby descansa un día dado (fecha ISO)



        // Ahora soporta múltiples días: supDescanso[lobbyKey].days = ['Lunes', 'Martes', ...]



        function supDescansaHoy(lobbyKey, dateStr) {



            const lobbyData = supDescanso[lobbyKey];



            if (!lobbyData) return false;



            const days = Array.isArray(lobbyData.days) ? lobbyData.days : (lobbyData.days ? [lobbyData.days] : []);



            if (days.length === 0) return false;



            const dayOfWeek = new Date(dateStr + 'T12:00:00').getDay(); // 0=Dom,1=Lun...



            const isoDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // convert to Mon=0



            return days.some(d => (diasMap[d] ?? -1) === isoDay);



        }







        // Calculate Days of the Week



        const year = parseInt(weekInput.substring(0, 4));



        const week = parseInt(weekInput.substring(6));



        const monday = getDateOfISOWeek(week, year);



        



        let weekDates = [];



        for(let i=0; i<7; i++) {



            let d = new Date(monday);



            d.setDate(d.getDate() + i);



            weekDates.push(((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(d));



        }







        // Normalizar Afectos desde el formato de DB (por lobby y da de la semana) 



        // a formato de memoria (por fecha ISO)



        let normalizedAfectos = {};



        const daysNameAfectos = ['Domingo', 'Lunes', 'Martes', 'Mi\u00e9rcoles', 'Jueves', 'Viernes', 'S\u00e1bado'];



        weekDates.forEach(dateStr => {



            let dt = new Date(dateStr + 'T12:00:00');



            let diaNombre = daysNameAfectos[dt.getDay()];



            normalizedAfectos[dateStr] = {



                nizuc: afectos.nizuc ? (afectos.nizuc[diaNombre] || 0) : 0,



                sunrise: afectos.sunrise ? (afectos.sunrise[diaNombre] || 0) : 0,



                grand: afectos.grand ? (afectos.grand[diaNombre] || 0) : 0



            };



        });



        afectos = normalizedAfectos;







        let sellers = [];



        const now = new Date();



        Object.keys(usersData).forEach(uid => {



            const u = usersData[uid];



            



            // Solo generar horario para vendedores normales y moderadores/admins (excluir gerentes, supervisores, nuevos ingresos)



            let roleStr = (u.role || 'user').toString().toLowerCase().trim();



            if (roleStr !== 'user' && roleStr !== 'mod' && roleStr !== 'admin') return;



            



            // Ignorar inactivos (soportar boolean o string)



            if (u.isActive === false || String(u.isActive).toLowerCase() === 'false') return;



            



            const name = (u.firstName || u.name || u.fullName || '').toUpperCase().trim();



            if (!name) return;







            // Calcular antigüedad: u.antiguedad ya contiene los meses reales acumulados.



            // antiguedadDate se guarda como la fecha del último guardado, NO la fecha de ingreso,



            // por lo que NO se usa para recalcular — se usa u.antiguedad directamente.



            let seniority = u.antiguedad !== undefined ? parseInt(u.antiguedad) : 0;







            sellers.push({ uid, name, totalVentas: 0, totalCierre: 0, seniority });



        });







        // Helper to get dates



        function getDatesForWeek(w, y) {



            const m = getDateOfISOWeek(w, y);



            let dates = [];



            for(let i=0; i<7; i++){



                let d = new Date(m);



                d.setDate(d.getDate() + i);



                dates.push(((d) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))(d));



            }



            return dates;



        }







        // Determine Previous Week to calculate immediate performance (for TOP assignment)



        const prevWeek = week === 1 ? 52 : week - 1;



        const prevYear = week === 1 ? year - 1 : year;



        const prevWeekDates = getDatesForWeek(prevWeek, prevYear);







        // Aggregate previous week's performance



        const lobbies = ['NIZUC', 'SUNRISE', 'THE GRAND'];



        lobbies.forEach(lobby => {



            if(!historico[lobby]) return;



            prevWeekDates.forEach(date => {



                if(!historico[lobby][date]) return;



                const rows = historico[lobby][date];



                Object.values(rows).forEach(r => {



                    if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;



                    let seller = sellers.find(s => s.name === r.name.toUpperCase());



                    if (seller) {



                        seller.totalVentas += (parseFloat(r.ventas) || 0) + (parseFloat(r.arpon) || 0);



                        seller.totalCierre += (parseFloat(r.cierre) || 0);



                    }



                });



            });



        });







        // Sort to determine Top and Bottom for the IMMEDIATE previous week



        sellers.sort((a,b) => {



            if (b.totalVentas !== a.totalVentas) return b.totalVentas - a.totalVentas;



            return b.totalCierre - a.totalCierre;



        });







        // Desactivar Tiers por Ventas (Todos compiten por igual sin importar ventas)



        sellers.forEach((s, index) => {



            s.ranking = index + 1;



            s.tier = 'REGULAR';



        });







        // REGLA: Semanas consecutivas para Bottom



        const limitBottomWeeks = parseInt(limites.bottomWeeks) || 4;



        const limitBottomN = parseInt(limites.bottomN) || 5;



        let pastWeeksData = [];



        let tempYear = year;



        let tempWeek = week;



        for(let w=1; w<=limitBottomWeeks; w++) {



            tempWeek--;



            if(tempWeek <= 0) { tempWeek = 52; tempYear--; }



            pastWeeksData.push({week: tempWeek, year: tempYear});



        }







        let consecutiveBottomCount = {};



        sellers.forEach(s => consecutiveBottomCount[s.name] = 0);







        pastWeeksData.forEach(pw => {



            let pwDates = getDatesForWeek(pw.week, pw.year);



            let pwSellers = sellers.map(s => ({name: s.name, ventas: 0, cierre: 0}));



            lobbies.forEach(lobby => {



                if(!historico[lobby]) return;



                pwDates.forEach(date => {



                    if(!historico[lobby][date]) return;



                    const rows = historico[lobby][date];



                    Object.values(rows).forEach(r => {



                        if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;



                        let seller = pwSellers.find(s => s.name === r.name.toUpperCase());



                        if (seller) {



                            seller.ventas += (parseFloat(r.ventas) || 0) + (parseFloat(r.arpon) || 0);



                            seller.cierre += (parseFloat(r.cierre) || 0);



                        }



                    });



                });



            });



            pwSellers.sort((a,b) => {



                if (b.ventas !== a.ventas) return b.ventas - a.ventas;



                return b.cierre - a.cierre;



            });



            for(let i = pwSellers.length - limitBottomN; i < pwSellers.length; i++) {



                if(i >= 0 && i < pwSellers.length) {



                    consecutiveBottomCount[pwSellers[i].name]++;



                }



            }



        });







        // FASE 0: Aplicar Reglas de FORZAR_RANGO antes de inicializar stats para que aplique en la meta de descansos



        if (typeof excepciones === 'object') {



            Object.values(excepciones).forEach(exc => {



                if (!exc.vendorName || !exc.rule || exc.isActive === false) return;



                let sName = exc.vendorName.toUpperCase();



                if (exc.rule === 'FORZAR_RANGO') {



                    let sellerObj = sellers.find(s => s.name === sName);



                    if (sellerObj) {



                        if (exc.rankType === 'VETERANO') sellerObj.seniority = 9999;



                        else if (exc.rankType === 'NOVATO') sellerObj.seniority = -9999;



                    }



                }



            });



        }







        // Initialize Schedule Grid



        generatedSchedule = {};



        let stats = {};



        sellers.forEach(s => {



            generatedSchedule[s.name] = {};



            weekDates.forEach(d => {



                generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };



            });



            let finalTierForOffs = s.tier;



            if (finalTierForOffs === 'BOTTOM' && consecutiveBottomCount[s.name] < limitBottomWeeks) {



                finalTierForOffs = 'REGULAR'; // Salvado por la regla de semanas consecutivas



            }



            // Por regla general, todos tienen una meta mandatoria de 1 día libre.



            // El 2do y 3er día son flexibles y se otorgan si hay bajo volumen de afectos (priorizando novatos).



            let needed = 1;







            stats[s.name] = {



                daysOffNeeded: needed,



                hasFixedDaysOff: false,



                daysOffAssigned: 0,



                daysWorked: 0,



                roles: { '6am': 0, '7am': 0, 'Cierre': 0, 'E': 0, 'EA': 0 },



                lobbies: { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 }



            };



        });







        // FASE 1: Procesar Excepciones (Reglas Globales)



        let vendorRules = {};



        Object.values(excepciones).forEach(exc => {



            if (!exc.vendorName || !exc.rule || exc.isActive === false) return;



            let sName = exc.vendorName.toUpperCase();



            if (!vendorRules[sName]) vendorRules[sName] = [];



            vendorRules[sName].push(exc);



            



            if (exc.rule === 'CANTIDAD_DESCANSOS' && stats[sName]) {



                stats[sName].daysOffNeeded = parseInt(exc.daysAmount) || 1;



                stats[sName].hasFixedDaysOff = true;



            }



            // (La regla FORZAR_RANGO ya fue aplicada en la FASE 0, pero se guarda en vendorRules)



        });







        // FASE 1.5: Procesar Peticiones (Días Libres y Vacaciones Aprobadas)



        Object.values(peticionesData).forEach(pet => {



            if(pet.status === 'APROBADA' && pet.dates && Array.isArray(pet.dates)) {



                if(!pet.name) return;



                let sName = pet.name.toUpperCase().trim();



                let matchedName = Object.keys(generatedSchedule).find(k => {



                    let kt = k.toUpperCase().trim();



                    return kt === sName || sName.startsWith(kt + ' ') || kt.startsWith(sName + ' ');



                });



                if (matchedName) {



                    pet.dates.forEach(dStr => {



                        let isoDateStr = dStr;



                        if (dStr && !dStr.includes('-')) {



                            let dateObj = new Date(dStr);



                            if (!isNaN(dateObj)) {



                                isoDateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth()+1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;



                            }



                        }



                        if (weekDates.includes(dStr) || weekDates.includes(isoDateStr)) {



                            let roleStr = pet.type === 'vacaciones' ? 'Vacaciones' : 'Descanso';



                            // Normalize the key to whatever matched in weekDates



                            let matchKey = weekDates.includes(dStr) ? dStr : isoDateStr;



                            generatedSchedule[matchedName][matchKey] = { 



                                lobby: null, 



                                role: roleStr,



                                isOff: true, 



                                isException: true,



                                isRequestá: true 



                            };



                            stats[matchedName].daysOffAssigned++;



                        }



                    });



                }



            }



        });







        // FASE 2: Balanceo de Descansos (Day Offs) - "LA OPERACI\u00d3N MANDA"



        const canTakeDayOff = (sName, dateStr) => {



            let cell = generatedSchedule[sName][dateStr];



            if (cell.isException || cell.isOff) return false;



            let todayStr = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date(dateStr + 'T12:00:00').getDay()];



            for (let r of vendorRules[sName] || []) {



                if (r.rule === 'FORZAR_TRABAJO' && r.days && (r.days.includes(todayStr) || r.days.includes(todayStr.replace('Acr', 'ér').replace('Ab', 'áb')))) return false;



            }



            return true;



        };







        if (limites.policyDaysOffEnabled !== false) {



            let dailyVolume = {};



            weekDates.forEach(d => {



                dailyVolume[d] = 0;



                if(afectos[d]) {



                    let n = parseInt(afectos[d].nizuc) || 0;



                    let s = parseInt(afectos[d].sunrise) || 0;



                    let g = parseInt(afectos[d].grand) || 0;



                    dailyVolume[d] += (n + s + g);



                }



            });



        



            let daysSortedByVolume = [...weekDates].sort((a,b) => dailyVolume[a] - dailyVolume[b]);







            // Cargar ratios de la UI



            let ratioSalidasMin = parseFloat(limites.ratioSalidasMin) || 13;



            let ratioSalidasMax = parseFloat(limites.ratioSalidasMax) || 15;



            let ratioVendedores = parseInt(limites.ratioVendedores) || 1;



        



            // Calcular mínimos operativos y llevar conteo de descansos por día



            let offCountsPerDay = {};



            let minStaffRequiredPerDay = {};



            let idealStaffRequiredPerDay = {};



            weekDates.forEach(d => {



                // Contar descansos ya asignados (ej. Vacaciones o Excepciones previas)



                offCountsPerDay[d] = sellers.filter(s => generatedSchedule[s.name][d].isOff).length;



            



                let vol = dailyVolume[d];



                // 1. Necesidad base matemática usando el ratio MAX (estáo nos da el número mínimo aceptable de personas para operar)



                let rawNeeded = Math.ceil((vol / ratioSalidasMax) * ratioVendedores);



            



                // 2. Descontar a los Supervisores que sí están trabajando ese día



                let workingSups = 0;



                ['grand', 'sunrise', 'nizuc'].forEach(lk => {



                    if (!supDescansaHoy(lk, d)) workingSups++;



                });



                rawNeeded -= workingSups;



            



                // 3. El m\u00ednimo absoluto es 2 cuerpos por lobby (6 totales).



                // Si hay 3 sups trabajando, solo necesitamos 3 vendedores regulares como base.



                let minStaff = Math.max(6 - workingSups, Math.max(0, rawNeeded));



                minStaffRequiredPerDay[d] = minStaff;







                let currentRatio = ratioSalidasMin;



                let elasticEnabled = (limites.elasticEnabled === 'true' || limites.elasticEnabled === true);



                let elasticThreshold = parseInt(limites.elasticThreshold) || 250;



            



                if (elasticEnabled) {



                    // Algoritmo elástico: 



                    // Si el volumen total del día es menor al umbral (ej. día flojo), usamos el ratio MAX para dar MÁS descansos.



                    // Si el volumen total supera el umbral, usamos el ratio MIN para dar MENOS descansos.



                    if (vol < elasticThreshold) {



                        currentRatio = ratioSalidasMax;



                    } else {



                        currentRatio = ratioSalidasMin;



                    }



                } else {



                    currentRatio = ratioSalidasMin;



                }







                let idealRawNeeded = Math.ceil((vol / currentRatio) * ratioVendedores);



                idealStaffRequiredPerDay[d] = Math.max(6 - workingSups, Math.max(0, idealRawNeeded));



            });







            // PASO A: 1er D\u00eda de Descanso Garantizado



            let evenOffCap = Math.ceil(sellers.length / 7) + 1; // Para esparcir el 1er descanso equitativamente



            sellers.forEach(s => {



                let st = stats[s.name];



                if (st.daysOffNeeded > 0 && st.daysOffAssigned === 0) {



                    // Asignar en el día de menor volumen que no haya superado el cap equitativo



                    let assigned = false;



                    for(let c of daysSortedByVolume) {



                        if (canTakeDayOff(s.name, c)) {



                            if (offCountsPerDay[c] < evenOffCap) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                assigned = true;



                                break;



                            }



                        }



                    }



                    // Si todos los días está\u00e1n topados, asigna en el de menor volumen igual



                    if (!assigned) {



                        for(let c of daysSortedByVolume) {



                            if (canTakeDayOff(s.name, c)) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                break;



                            }



                        }



                    }



                }



            });







            // PASO B.1: 2do Día de Descanso (Garantizar que todos lleguen a 2 antes del 3ro)



            let sellersParaSegundo = [...sellers].sort((a,b) => {



                if (a.seniority !== b.seniority) return a.seniority - b.seniority;



                return Math.random() - 0.5;



            });



            sellersParaSegundo.forEach(s => {



                let st = stats[s.name];



                let targetOffs = Math.min(2, st.daysOffNeeded);



                let remainingOffs = targetOffs - st.daysOffAssigned;



                if (remainingOffs > 0) {



                    let currentOffs = weekDates.filter(d => generatedSchedule[s.name][d].isOff);



                



                    // Priorizar días adyacentes al descanso actual, y luego por menor volumen



                    let candidateDays = [...weekDates].sort((a,b) => {



                        let aAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(a) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        let bAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(b) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        if (aAdj !== bAdj) return aAdj - bAdj;



                        return dailyVolume[a] - dailyVolume[b];



                    });







                    for(let c of candidateDays) {



                        if (remainingOffs === 0) break;



                        if (canTakeDayOff(s.name, c)) {



                            // REGLA MAESTRA: \u00bfPodemos darle descanso sin romper la plantilla m\u00ednima del día?



                            let staffAvailableIfRestáing = sellers.length - offCountsPerDay[c] - 1;



                            if (staffAvailableIfRestáing >= minStaffRequiredPerDay[c]) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                remainingOffs--;



                            }



                        }



                    }



                }



            });







            // PASO B.2: 3er Día de Descanso para Novatos (o quienes necesiten > 2)



            // Para no beneficiar siempre a los primeros en orden alfabético, los ordenamos por menor antigüedad (novatos primero) y aleatorizamos empates.



            let sellersParaTercero = [...sellers].sort((a,b) => {



                if (a.seniority !== b.seniority) return a.seniority - b.seniority;



                return Math.random() - 0.5;



            });







            sellersParaTercero.forEach(s => {



                let st = stats[s.name];



                let remainingOffs = st.daysOffNeeded - st.daysOffAssigned;



                if (remainingOffs > 0) {



                    let currentOffs = weekDates.filter(d => generatedSchedule[s.name][d].isOff);



                



                    let candidateDays = [...weekDates].sort((a,b) => {



                        let aAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(a) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        let bAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(b) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        if (aAdj !== bAdj) return aAdj - bAdj;



                        return dailyVolume[a] - dailyVolume[b];



                    });







                    for(let c of candidateDays) {



                        if (remainingOffs === 0) break;



                        if (canTakeDayOff(s.name, c)) {



                            let staffAvailableIfRestáing = sellers.length - offCountsPerDay[c] - 1;



                            if (staffAvailableIfRestáing >= minStaffRequiredPerDay[c]) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                remainingOffs--;



                            }



                        }



                    }



                }



            });







            // PASO C: Descansos extra si la plantilla supera lo IDEAL según el volumen (ratio min)



            weekDates.forEach(d => {



                let staffAvailableIfRestáing = sellers.length - offCountsPerDay[d];



            



                // Mientras estemos por encima de lo IDEAL, dar descansos adicionales



                while (staffAvailableIfRestáing > idealStaffRequiredPerDay[d]) {



                    // Solo elegibles aquellos que aún NO han cumplido su meta de descansos (estáricto)



                    let eligibleSellers = sellers.filter(s => {



                        if (!canTakeDayOff(s.name, d)) return false;



                        // El máximo de descansos permitidos en esta fase flexible es 3 (priorizando novatos),



                        // a menos que tengan una regla fija de excepciones que dicte otra cantidad.



                        let maxAllowed = stats[s.name].hasFixedDaysOff ? stats[s.name].daysOffNeeded : 3;



                        return stats[s.name].daysOffAssigned < maxAllowed;



                    });



                    if (eligibleSellers.length === 0) break;



                



                    // Priorizar a los que tienen menos descansos, luego MENOR antigüedad (novatos primero)



                    eligibleSellers.sort((a,b) => {



                        if (stats[a.name].daysOffAssigned !== stats[b.name].daysOffAssigned) {



                            return stats[a.name].daysOffAssigned - stats[b.name].daysOffAssigned;



                        }



                        if (a.seniority !== b.seniority) return a.seniority - b.seniority;



                        return Math.random() - 0.5;



                    });



                



                    let s = eligibleSellers[0];



                    generatedSchedule[s.name][d] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                    stats[s.name].daysOffAssigned++;



                    offCountsPerDay[d]++;



                    staffAvailableIfRestáing--;



                }



            });







            // Count working days



            sellers.forEach(s => {



                weekDates.forEach(d => {



                    if(!generatedSchedule[s.name][d].isOff) stats[s.name].daysWorked++;



                });



            });







        }







        // FASE 3: Asignar Lobbies a Top Performers



        const topSellers = sellers.filter(s => s.tier === 'TOP');



        topSellers.sort((a,b) => b.seniority - a.seniority); // Ordenar por antigüedad para equilibrar



        topSellers.forEach(s => {



            let targetGrand = parseInt(limites.topGrand) || 3;



            let targetSunrise = parseInt(limites.topSunrise) || 2;



            let targetNizuc = parseInt(limites.topNizuc) || 1;



            



            targetGrand -= stats[s.name].lobbies['THE GRAND'];



            targetSunrise -= stats[s.name].lobbies['SUNRISE'];



            targetNizuc -= stats[s.name].lobbies['NIZUC'];







            weekDates.forEach(d => {



                if (!generatedSchedule[s.name][d].isOff && !generatedSchedule[s.name][d].lobby) {



                    if (targetGrand > 0) { generatedSchedule[s.name][d].lobby = 'THE GRAND'; targetGrand--; stats[s.name].lobbies['THE GRAND']++; }



                    else if (targetSunrise > 0) { generatedSchedule[s.name][d].lobby = 'SUNRISE'; targetSunrise--; stats[s.name].lobbies['SUNRISE']++; }



                    else if (targetNizuc > 0) { generatedSchedule[s.name][d].lobby = 'NIZUC'; targetNizuc--; stats[s.name].lobbies['NIZUC']++; }



                    else { generatedSchedule[s.name][d].lobby = 'NIZUC'; } 



                }



            });



        });







        // FASE 4: Distribuir Restáo de Vendedores por Volumen y Jerarquía (Equilibrio de Aúntigüedad)



        const umbral = parseInt(limites.umbralSalidas) || 40;



        const restáSellers = sellers.filter(s => s.tier !== 'TOP');







        weekDates.forEach(d => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let vols = {



                'NIZUC': parseInt(dVol.nizuc) || 0,



                'SUNRISE': parseInt(dVol.sunrise) || 0,



                'THE GRAND': parseInt(dVol.grand) || 0



            };



            let totalDVol = vols['NIZUC'] + vols['SUNRISE'] + vols['THE GRAND'];



            if(totalDVol === 0) totalDVol = 1; 







            let availableWorkers = restáSellers.filter(s => !generatedSchedule[s.name][d].isOff && !generatedSchedule[s.name][d].lobby);



            



            // Ordenar por antigüedad para equilibrar (del más veterano al más nuevo)



            availableWorkers.sort((a,b) => b.seniority - a.seniority);







            let targetStaff = {};



            



            // Calcular necesidad por lobby, descontando al sup si trabaja ese día



            ['NIZUC', 'SUNRISE', 'THE GRAND'].forEach(l => {



                const lobbyKey = l === 'THE GRAND' ? 'grand' : l.toLowerCase();



                const baseVol = vols[l];



                const ratioTarget = parseFloat(limites.ratioSalidasMin) || 13;



                let needed = Math.ceil(baseVol / ratioTarget * (parseInt(limites.ratioVendedores) || 1));



                



                // Si el sup NO descansa hoy en este lobby, él cubre un cupo → se necesita 1 menos



                if (!supDescansaHoy(lobbyKey, d)) {



                    needed = Math.max(0, needed - 1);



                }







                // Descontar Top Sellers que ya fueron asignados a este lobby en la FASE 3



                let topAssigned = sellers.filter(s => s.tier === 'TOP' && generatedSchedule[s.name][d].lobby === l).length;



                needed = Math.max(0, needed - topAssigned);







                targetStaff[l] = needed;



            });



            



            // Ajustar proporciones para que sumen al total disponible



            let totalNeeded = Object.values(targetStaff).reduce((a,b) => a+b, 0);



            if (totalNeeded === 0) {



                targetStaff = {



                    'NIZUC': Math.round(availableWorkers.length * (vols['NIZUC'] / totalDVol)),



                    'SUNRISE': Math.round(availableWorkers.length * (vols['SUNRISE'] / totalDVol)),



                    'THE GRAND': Math.round(availableWorkers.length * (vols['THE GRAND'] / totalDVol))



                };



            } else {



                // Escalar al número real de disponibles



                const scale = availableWorkers.length / totalNeeded;



                ['NIZUC', 'SUNRISE', 'THE GRAND'].forEach(l => {



                    targetStaff[l] = Math.round(targetStaff[l] * scale);



                });



            }







            let lobbyPriority = ['THE GRAND', 'SUNRISE', 'NIZUC'];



            if ((vols['SUNRISE'] - vols['THE GRAND']) >= umbral) {



                lobbyPriority = ['SUNRISE', 'THE GRAND', 'NIZUC']; 



            }



            



            // NUEVA REGLA: Pre-asignar un mínimo estáricto de 2 vendedores a cada lobby (o 1 si hay muy pocas salidas)



            let preAssigned = { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 };



            



            // Helper para validar si un vendedor puede estar en un lobby sin violar reglas SEPARAR o límite NIZUC



            function canBeInLobby(workerName, lobbyName, dayStr) {



                // REGLA NANCY: Evitar a Nancy en lobbies con <= 2 reps en total ese día



                if (workerName === 'NANCY') {



                    let currentlyInLobby = sellers.filter(s => generatedSchedule[s.name][dayStr] && generatedSchedule[s.name][dayStr].lobby === lobbyName).length;



                    let remainingNeeded = targetStaff[lobbyName] || 0;



                    if ((currentlyInLobby + remainingNeeded) <= 2) return false;



                }







                



                let limitMaxGrand = parseInt(limites.maxGrand) || 3;



                let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;



                if (lobbyName === 'THE GRAND' && stats[workerName] && stats[workerName].lobbies['THE GRAND'] >= limitMaxGrand) return false;



                if (lobbyName === 'SUNRISE' && stats[workerName] && stats[workerName].lobbies['SUNRISE'] >= limitMaxSunrise) return false;







                // REGLA NIZUC 1 DIA: Si es Nizuc, verificar si ya fue a Nizuc



                if (lobbyName === 'NIZUC') {



                    if (stats[workerName] && stats[workerName].lobbies && stats[workerName].lobbies['NIZUC'] >= 1) {



                        return false;



                    }



                }



                



                let peopleInLobby = sellers.filter(s => generatedSchedule[s.name][dayStr] && generatedSchedule[s.name][dayStr].lobby === lobbyName);



                



                // Revisar si el trabajador tiene conflicto con alguien ya en el lobby



                let wRules = vendorRules[workerName] || [];



                for (let r of wRules) {



                    if (r.rule === 'SEPARAR' && peopleInLobby.some(p => p.name === r.targetVendor.toUpperCase())) return false;



                }



                



                // Revisar si alguien en el lobby tiene conflicto con el trabajador



                for (let p of peopleInLobby) {



                    let pRules = vendorRules[p.name] || [];



                    for (let r of pRules) {



                        if (r.rule === 'SEPARAR' && r.targetVendor.toUpperCase() === workerName) return false;



                    }



                }



                return true;



            }







            



            // NUEVA FUNCIÓN: Encontrar al trabajador de forma EQUITATIVA por número de turnos en el lobby



            let findBestáWorker = (targetLobby, checkFn) => {



                let bestáScore = Infinity;



                let sIndex = -1;



                



                let vetsInLobby = 0;



                for (let k = 0; k < sellers.length; k++) {



                    let s = sellers[k];



                    if (generatedSchedule[s.name] && generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === targetLobby) {



                        if (s.seniority >= 6) vetsInLobby++;



                    }



                }



                let needsVeteran = (vetsInLobby === 0);







                for (let j = 0; j < availableWorkers.length; j++) {



                    let wName = availableWorkers[j].name;



                    let wSen = availableWorkers[j].seniority || 0;



                    if (checkFn(wName)) {



                        let count = stats[wName].lobbies[targetLobby] || 0;



                        let isRookie = wSen < 6;



                        



                        // Equitativo: count * 1000



                        // Evitar puros novatos: penalización de 500 si se necesita veterano y es novato.



                        // Flexible (no 50/50): empate aleatorio.



                        let score = count * 1000 + (needsVeteran && isRookie ? 500 : 0) + Math.random();



                        



                        if (score < bestáScore) {



                            bestáScore = score;



                            sIndex = j;



                        }



                    }



                }



                return sIndex;



            };







            for (let i = 0; i < lobbyPriority.length; i++) {



                let l = lobbyPriority[i];



                // Excepción: Si hay 10 o menos salidas, el mínimo es 1. Si hay más, el mínimo es 2.



                let minRequired = (vols[l] <= 10) ? 1 : 2;



                



                while (preAssigned[l] < minRequired && availableWorkers.length > 0) {



                    let sIndex = -1;



                    let found = false;



                    



                    sIndex = findBestáWorker(l, (wName) => canBeInLobby(wName, l, d));



                    if (sIndex !== -1) found = true;







                    // Si no se encontró a nadie que cumpla (ej. todos ya fueron a Nizuc), tomamos el primero (fallback)



                    if (!found && l === 'NIZUC') {



                        let checkFallback = (wName) => {



                            // REGLA NANCY



                            if (wName === 'NANCY') {



                                let currentlyInLobby = sellers.filter(s => generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === l).length;



                                let remainingNeeded = targetStaff[l] || 0;



                                if ((currentlyInLobby + remainingNeeded) <= 2) return false;



                            }



                            let wRules = vendorRules[wName] || [];



                            let peopleInLobby = sellers.filter(s => generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === 'NIZUC');



                            for (let r of wRules) { if (r.rule === 'SEPARAR' && peopleInLobby.some(p => p.name === r.targetVendor.toUpperCase())) return false; }



                            for (let p of peopleInLobby) { let pRules = vendorRules[p.name] || []; for (let r of pRules) { if (r.rule === 'SEPARAR' && r.targetVendor.toUpperCase() === wName) return false; } }



                            return true;



                        };







                        sIndex = findBestáWorker(l, checkFallback);



                        if (sIndex !== -1) found = true;



                    }



                    



                    if (found) {



                        let s = availableWorkers.splice(sIndex, 1)[0];



                        generatedSchedule[s.name][d].lobby = l;



                        stats[s.name].lobbies[l]++;



                        preAssigned[l]++;



                        targetStaff[l]--; // Restamos de su necesidad para mantener la proporción matemática justa



                    } else {



                        break; // Nadie pudo ser asignado, evitar loop infinito



                    }



                }



            }







            // Distribuir el restáo (round-robin por prioridad de necesidad) para asegurar equilibrio



            while(availableWorkers.length > 0) {



                let chosenLobby = lobbyPriority[2];



                let highestáNeed = -Infinity;



                for(let i=0; i<lobbyPriority.length; i++) {



                    let l = lobbyPriority[i];



                    if (targetStaff[l] > highestáNeed) {



                        highestáNeed = targetStaff[l];



                        chosenLobby = l;



                    }



                }



                



                // Intentar encontrar un trabajador válido para el chosenLobby usando Ping-Pong



                let sIndex = -1;



                let found = false;







                sIndex = findBestáWorker(chosenLobby, (wName) => canBeInLobby(wName, chosenLobby, d));



                if (sIndex !== -1) found = true;



                



                if (!found && chosenLobby === 'NIZUC') {



                    // Si el que más necesita es Nizuc pero nadie cumple la regla de 1 día, 



                    // verificamos si podemos forzarlo (ignorar regla de 1 día) o si mejor lo mandamos a otro lado.



                    // Si SUNRISE o GRAND aún tienen target > 0, mejor lo mandamos allí.



                    let altLobby = null;



                    for (let i = 0; i < lobbyPriority.length; i++) {



                        let l = lobbyPriority[i];



                        if (l !== 'NIZUC' && targetStaff[l] > 0) {



                            sIndex = findBestáWorker(l, (wName) => canBeInLobby(wName, l, d));



                            if (sIndex !== -1) { found = true; altLobby = l; break; }



                            if (found) break;



                        }



                    }



                    



                    if (found) {



                        chosenLobby = altLobby;



                    } else {



                        // Si a\u00fan despu\u00e9s de descartar Nizuc seguimos sin encontrar a nadie (ej. todos violan SEPARAR en Sunrise y Grand), 



                        // entonces metemos al primero disponible en Nizuc ignorando la regla de 1 día.



                        let checkFallback = (wName) => {



                            // REGLA NANCY



                            if (wName === 'NANCY') {



                                let currentlyInLobby = sellers.filter(s => generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === chosenLobby).length;



                                let remainingNeeded = targetStaff[chosenLobby] || 0;



                                if ((currentlyInLobby + remainingNeeded) <= 2) return false;



                            }



                            let wRules = vendorRules[wName] || [];



                            let peopleInLobby = sellers.filter(s => generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === 'NIZUC');



                            for (let r of wRules) { if (r.rule === 'SEPARAR' && peopleInLobby.some(p => p.name === r.targetVendor.toUpperCase())) return false; }



                            for (let p of peopleInLobby) { let pRules = vendorRules[p.name] || []; for (let r of pRules) { if (r.rule === 'SEPARAR' && r.targetVendor.toUpperCase() === wName) return false; } }



                            return true;



                        };







                        sIndex = findBestáWorker(altLobby, checkFallback);



                        if (sIndex !== -1) found = true;



                    }



                }







                if (!found && chosenLobby !== 'NIZUC') {



                    // Fallback para GRAND o SUNRISE si fall\u00f3 canBeInLobby (casi imposible salvo SEPARAR)



                    let checkFallback = (wName) => {



                        let wRules = vendorRules[wName] || [];



                        let peopleInLobby = sellers.filter(s => generatedSchedule[s.name][d] && generatedSchedule[s.name][d].lobby === chosenLobby);



                        for (let r of wRules) { if (r.rule === 'SEPARAR' && peopleInLobby.some(p => p.name === r.targetVendor.toUpperCase())) return false; }



                        for (let p of peopleInLobby) { let pRules = vendorRules[p.name] || []; for (let r of pRules) { if (r.rule === 'SEPARAR' && r.targetVendor.toUpperCase() === wName) return false; } }



                        return true;



                    };



                    sIndex = findBestáWorker(chosenLobby, checkFallback);



                    if (sIndex !== -1) found = true;



                }



                



                if (found) {



                    let s = availableWorkers.splice(sIndex, 1)[0];



                    generatedSchedule[s.name][d].lobby = chosenLobby;



                    stats[s.name].lobbies[chosenLobby]++;



                    targetStaff[chosenLobby]--;



                } else {



                    // Si ya de plano nada funciona, as\u00edgnale el lobby con m\u00e1s necesidad forzosamente (evitar loops infinitos)



                    let s = availableWorkers.splice(0, 1)[0];



                    generatedSchedule[s.name][d].lobby = chosenLobby;



                    stats[s.name].lobbies[chosenLobby]++;



                    targetStaff[chosenLobby]--;



                }



            }



        });







        // FASE 5: Turnos Especiales



        let r6 = [{v: parseInt(limites.vol6am_3)||50, r: parseInt(limites.vol6am_3_reps)||3}, {v: parseInt(limites.vol6am_2)||30, r: parseInt(limites.vol6am_2_reps)||2}, {v: parseInt(limites.vol6am_1)||15, r: parseInt(limites.vol6am_1_reps)||1}];



        let r7 = [{v: parseInt(limites.vol7am_3)||50, r: parseInt(limites.vol7am_3_reps)||3}, {v: parseInt(limites.vol7am_2)||30, r: parseInt(limites.vol7am_2_reps)||2}, {v: parseInt(limites.vol7am_1)||15, r: parseInt(limites.vol7am_1_reps)||1}];



        let rC = [



            {v: parseInt(limites.volCierre_3)||135, r: parseInt(limites.volCierre_3_reps)||3}, 



            {v: parseInt(limites.volCierre_2)||120, r: parseInt(limites.volCierre_2_reps)||2}, 



            {v: parseInt(limites.volCierre_1)||50, r: parseInt(limites.volCierre_1_reps)||1}



        ];







        weekDates.forEach(d => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let bufferNizuc = parseInt(limites.bufferNizuc) || 0;



            let bufferSunrise = parseInt(limites.bufferSunrise) || 0;



            let bufferGrand = parseInt(limites.bufferGrand) || 0;



            



            lobbies.forEach(lobby => {



                let volLobbyRaw = parseInt(dVol[lobby.toLowerCase().replace(' ', '')]) || 0; 



                let bufferLobby = 0;



                if (lobby === 'THE GRAND') { volLobbyRaw = parseInt(dVol.grand) || 0; bufferLobby = bufferGrand; }



                else if (lobby === 'NIZUC') { bufferLobby = bufferNizuc; }



                else if (lobby === 'SUNRISE') { bufferLobby = bufferSunrise; }



                



                let volLobby = Math.max(0, volLobbyRaw - bufferLobby);



                



                let needed6am = 0; for(let r of r6) { if(volLobby >= r.v) { needed6am = r.r; break; } }



                let needed7am = 0; for(let r of r7) { if(volLobby >= r.v) { needed7am = r.r; break; } }



                let neededCierre = 0; for(let r of rC) { if(volLobby >= r.v) { neededCierre = r.r; break; } }



                



                // REGLA CIERRE NIZUC: Forzar siempre 1 Cierre en Nizuc si no hay



                if (lobby === 'NIZUC') {



                    neededCierre = Math.max(1, neededCierre);



                }



                



                let neededEncargado = 1; // Explicit rule: 1 Encargado per lobby (entra a las 6am)



                let neededEA = 1;        // Explicit rule: 1 EA per lobby (entra a las 7am)



                



                // E entra a las 6am → resta del cupo de 6am



                // EA entra a las 7am → resta del cupo de 7am



                needed6am = Math.max(0, needed6am - neededEncargado);



                needed7am = Math.max(0, needed7am - neededEA);







                let peopleToday = sellers.filter(s => generatedSchedule[s.name][d].lobby === lobby && !generatedSchedule[s.name][d].isOff && generatedSchedule[s.name][d].role === 'Normal');







                function assignRole(roleName, neededCount, maxLimitParam) {



                    let maxL = parseInt(limites[maxLimitParam]) || 2;



                    let excluirTopN = limites.excluirTop6am !== undefined && !isNaN(parseInt(limites.excluirTop6am)) ? parseInt(limites.excluirTop6am) : 0;







                    let count = 0;



                    



                    // First try assigning to 'Normal' (8am) people



                    const attemptAssign = (skipTop, enforceMaxL) => {



                        let pool = peopleToday.filter(p => generatedSchedule[p.name][d].role === 'Normal');



                        pool.sort((a,b) => stats[a.name].roles[roleName] - stats[b.name].roles[roleName]);



                        for(let i=0; i<pool.length && count<neededCount; i++){



                            let candidate = pool[i];



                            



                            if (skipTop && (roleName === '6am' || roleName === 'E' || roleName === 'EA' || roleName === '7am') && candidate.ranking <= excluirTopN) {



                                continue;



                            }







                            let cRules = vendorRules[candidate.name] || [];



                            let isBlocked = false;



                            for (let r of cRules) {



                                if (r.rule === 'BLOQUEAR_TURNO') {



                                    const todayStr = DAY_NAMES[new Date(d + 'T12:00:00').getDay()];







                                    let blockedShiftMatches = (roleName === r.shift);



                                    if (r.shift === '6am' && (roleName === 'E' || roleName === 'EA')) blockedShiftMatches = true; 







                                    if (blockedShiftMatches && r.days && r.days.includes(todayStr)) {



                                        isBlocked = true; break;



                                    }



                                }



                            }



                            if (isBlocked) continue; // BLOQUEAR_TURNO is never relaxed







                            if (!enforceMaxL || stats[candidate.name].roles[roleName] < maxL) {



                                generatedSchedule[candidate.name][d].role = roleName;



                                stats[candidate.name].roles[roleName]++;



                                count++;



                            }



                        }



                    };







                    attemptAssign(true, true);   // Pass 1: Strict



                    if (count < neededCount) attemptAssign(false, true);  // Pass 2: Allow top sellers



                    if (count < neededCount) attemptAssign(false, false); // Pass 3: Allow exceeding maxL limit per week



                    



                    // REGLA CIERRE NIZUC EXTENDIDA: Si falló asignar Cierre a un 'Normal', intentar robárselo a alguien de 7am.



                    if (roleName === 'Cierre' && count < neededCount && lobby === 'NIZUC') {



                        let pool7am = peopleToday.filter(p => generatedSchedule[p.name][d].role === '7am');



                        if (pool7am.length > 0) {



                            let candidate = pool7am[0];



                            generatedSchedule[candidate.name][d].role = roleName;



                            stats[candidate.name].roles['7am']--; // Restáore 7am stat



                            stats[candidate.name].roles[roleName]++;



                            count++;



                            needed7am++; // Because we stole a 7am, we increase 7am need!



                        }



                    }



                }







                assignRole('E', neededEncargado, 'maxE');



                assignRole('EA', neededEA, 'maxEA');



                assignRole('Cierre', neededCierre, 'maxCierre');



                assignRole('6am', needed6am, 'max6am');



                assignRole('7am', needed7am, 'max7am'); 







                // REGLA: Si el lobby tiene exactamente 2 vendedores en total este día, 



                // el que tiene rol EA (Early) absorbe también el Cierre.



                let lobbyWorkers = sellers.filter(s => generatedSchedule[s.name][d].lobby === lobby && !generatedSchedule[s.name][d].isOff);



                if (lobbyWorkers.length === 2) {



                    let eaWorker = lobbyWorkers.find(s => generatedSchedule[s.name][d].role === 'EA');



                    if (eaWorker) {



                        generatedSchedule[eaWorker.name][d].role = 'EA_Cierre';



                        stats[eaWorker.name].roles['Cierre']++;



                    }



                }



            });



        });







        // Resolve missing lobbies for Exception Turns (e.g. someone got an exception for "Cierre" but didn't have a hotel yet)



        sellers.forEach(s => {



            weekDates.forEach(d => {



                if (generatedSchedule[s.name][d].lobby === null && !generatedSchedule[s.name][d].isOff) {



                    generatedSchedule[s.name][d].lobby = 'THE GRAND'; // Default fallback



                }



            });



        });







        // ── STATS HELPERS ──────────────────────────────────────────────────



        const addRoleStats = (workerName, roleStr) => {



            if (roleStr === 'Normal' || roleStr === 'Descanso') return;



            if (roleStr === 'EA_Cierre') {



                stats[workerName].roles['EA'] = (stats[workerName].roles['EA'] || 0) + 1;



                stats[workerName].roles['Cierre'] = (stats[workerName].roles['Cierre'] || 0) + 1;



            } else {



                stats[workerName].roles[roleStr] = (stats[workerName].roles[roleStr] || 0) + 1;



            }



        };



        const removeRoleStats = (workerName, roleStr) => {



            if (roleStr === 'Normal' || roleStr === 'Descanso') return;



            if (roleStr === 'EA_Cierre') {



                if (stats[workerName].roles['EA']) stats[workerName].roles['EA']--;



                if (stats[workerName].roles['Cierre']) stats[workerName].roles['Cierre']--;



            } else {



                if (stats[workerName].roles[roleStr]) stats[workerName].roles[roleStr]--;



            }



        };







        // ─── FASE 5.5: Distribuci\u00f3n equitativa de 6am ────────────────────────



        // REGLA DURA : no exceder el cap diario de 6am por lobby (E + rol 6am)



        // REGLA BLANDA: weekly max de rol puede ignorarse en este paso



        // SIN exclusiones (no hay stats todav\u00eda)



        // ─────────────────────────────────────────────────────────────────────







        // E entra a las 6am



        const getEffective6am = (name) =>



            (stats[name].roles['6am'] || 0) + (stats[name].roles['E'] || 0);







        // Personas que f\u00edsicamente entran a las 6am en un lobby ese día



        const count6amInLobby = (lobby, d) =>



            sellers.filter(s => {



                let c = generatedSchedule[s.name][d];



                return !c.isOff && c.lobby === lobby && (c.role === '6am' || c.role === 'E');



            }).length;







        // Cap m\u00e1ximo por volumen ese día en ese lobby



        const getMax6amForDay = (lobby, d) => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let volRaw = 0, buffer = 0;



            if (lobby === 'THE GRAND')  { volRaw = parseInt(dVol.grand)   || 0; buffer = parseInt(limites.bufferGrand)   || 0; }



            else if (lobby === 'SUNRISE') { volRaw = parseInt(dVol.sunrise) || 0; buffer = parseInt(limites.bufferSunrise) || 0; }



            else if (lobby === 'NIZUC')   { volRaw = parseInt(dVol.nizuc)   || 0; buffer = parseInt(limites.bufferNizuc)   || 0; }



            let vol = Math.max(0, volRaw - buffer);



            let cap = 0;



            for (let r of r6) { if (vol >= r.v) { cap = r.r; break; } }



            return cap;



        };







        // Puede este vendedor recibir el rol '6am' ese día?



        // Solo bloqueamos si ya ES el Encargado (ya está\u00e1 en 6am) o tiene BLOQUEAR_TURNO



        const canTake6am = (s, d) => {



            let cell = generatedSchedule[s.name][d];



            if (cell.isOff) return false;



            if (cell.role === 'E') return false; // ya está\u00e1 en 6am como Encargado



            



            // Los roles 'Cierre' y 'EA_Cierre' ya NO bloquean, se pueden intercambiar/sobrescribir



            



            // BLOQUEAR_TURNO



            const todayStr = DAY_NAMES[new Date(d + 'T12:00:00').getDay()];



            for (let r of vendorRules[s.name] || []) {



                if (r.rule === 'BLOQUEAR_TURNO' && r.shift === '6am' && r.days && r.days.includes(todayStr)) return false;



            }



            return true;



        };







        // ── PASO 1: Intercambio por pares (mayor cede a menor) ──────────────



        // Swap seg\u00faro: ambos cambian rol Y lobby ese día → el cap del lobby no cambia



        let swapping = true;



        let swapIter = 0;



        while (swapping && swapIter++ < 400) {



            swapping = false;







            let sorted = [...sellers].sort((a, b) => getEffective6am(a.name) - getEffective6am(b.name));



            



            // Si ya está\u00e1 balanceado (diff <= 1) y nadie tiene 0, terminamos



            if (getEffective6am(sorted[0].name) > 0 &&



                getEffective6am(sorted[sorted.length-1].name) - getEffective6am(sorted[0].name) <= 1) break;







            let made = false;



            // Iterar de mayor a menor buscando par v\u00e1lido



            for (let hi = sorted.length - 1; hi >= 0 && !made; hi--) {



                let sB = sorted[hi];



                // Puede donar si tiene >= 2 madrugadas en total (6am + E)



                if (getEffective6am(sB.name) < 2) continue;







                for (let lo = 0; lo < hi && !made; lo++) {



                    let sA = sorted[lo];



                    if (getEffective6am(sA.name) >= getEffective6am(sB.name)) break;







                    for (let d of weekDates) {



                        let cellB = generatedSchedule[sB.name][d];



                        let cellA = generatedSchedule[sA.name][d];







                        if (cellB.role !== '6am' && cellB.role !== 'E') continue;



                        if (!canTake6am(sA, d)) continue;







                        



                        let lobbyA = cellA.lobby, lobbyB = cellB.lobby;



                        if (lobbyA !== lobbyB) {



                            if (lobbyB === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                            if (lobbyA === 'NIZUC' && stats[sB.name].lobbies['NIZUC'] >= 1) continue;



                            



                            // NO ROMPER LIMITES DE ORO



                            let limitMaxGrand = parseInt(limites.maxGrand) || 3;



                            let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;



                            



                            if (lobbyB === 'THE GRAND' && stats[sA.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyB === 'SUNRISE' && stats[sA.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                            



                            if (lobbyA === 'THE GRAND' && stats[sB.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyA === 'SUNRISE' && stats[sB.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                        }











                        let oldRoleA = cellA.role;



                        let oldRoleB = cellB.role;







                        cellA.role = oldRoleB; cellA.lobby = lobbyB;



                        cellB.role = oldRoleA; cellB.lobby = lobbyA;







                        addRoleStats(sA.name, oldRoleB);



                        removeRoleStats(sA.name, oldRoleA);



                        removeRoleStats(sB.name, oldRoleB);



                        addRoleStats(sB.name, oldRoleA);







                        if (lobbyA !== lobbyB) {



                            stats[sA.name].lobbies[lobbyA]--; stats[sA.name].lobbies[lobbyB]++;



                            stats[sB.name].lobbies[lobbyB]--; stats[sB.name].lobbies[lobbyA]++;



                        }







                        swapping = true; made = true; break;



                    }



                }



            }



        }







        // ── PASO 2: Force-assign para quien sigue en 0 (respetando SOLO el cap) ─



        sellers.forEach(sA => {



            if (getEffective6am(sA.name) > 0) return;







            let assigned = false;



            for (let d of weekDates) {



                if (!canTake6am(sA, d)) continue;







                let cell = generatedSchedule[sA.name][d];



                let currentLobby = cell.lobby;







                // Buscar lobby con cupo: primero el actual, luego alternativos con m\u00e1s espacio



                let candidateLobbies = [...lobbies].sort((a, b) => {



                    if (a === currentLobby) return -1;



                    if (b === currentLobby) return 1;



                    return (getMax6amForDay(b, d) - count6amInLobby(b, d))



                         - (getMax6amForDay(a, d) - count6amInLobby(a, d));



                });







                for (let altLobby of candidateLobbies) {



                    if (altLobby === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                    if (count6amInLobby(altLobby, d) >= getMax6amForDay(altLobby, d)) continue;







                    let oldRole = cell.role;



                    if (altLobby !== currentLobby) {



                        stats[sA.name].lobbies[currentLobby]--;



                        stats[sA.name].lobbies[altLobby]++;



                        cell.lobby = altLobby;



                    }



                    cell.role = '6am';



                    addRoleStats(sA.name, '6am');



                    removeRoleStats(sA.name, oldRole);



                    



                    assigned = true;



                    break;



                }



                if (assigned) break;



            }



        });







        // ─── FASE 5.6: Distribuci\u00f3n equitativa de 7am ────────────────────────



        // EA y EA_Cierre entran a las 7am



        const getEffective7am = (name) =>



            (stats[name].roles['7am'] || 0) + (stats[name].roles['EA'] || 0);







        const count7amInLobby = (lobby, d) =>



            sellers.filter(s => {



                let c = generatedSchedule[s.name][d];



                return !c.isOff && c.lobby === lobby && (c.role === '7am' || c.role === 'EA' || c.role === 'EA_Cierre');



            }).length;







        const getMax7amForDay = (lobby, d) => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let volRaw = 0, buffer = 0;



            if (lobby === 'THE GRAND')  { volRaw = parseInt(dVol.grand)   || 0; buffer = parseInt(limites.bufferGrand)   || 0; }



            else if (lobby === 'SUNRISE') { volRaw = parseInt(dVol.sunrise) || 0; buffer = parseInt(limites.bufferSunrise) || 0; }



            else if (lobby === 'NIZUC')   { volRaw = parseInt(dVol.nizuc)   || 0; buffer = parseInt(limites.bufferNizuc)   || 0; }



            let vol = Math.max(0, volRaw - buffer);



            let cap = 0;



            for (let r of r7) { if (vol >= r.v) { cap = r.r; break; } }



            return cap;



        };







        const canTake7am = (s, d) => {



            let cell = generatedSchedule[s.name][d];



            if (cell.isOff) return false;



            if (cell.role === '6am' || cell.role === 'E') return false; 



            



            const todayStr = DAY_NAMES[new Date(d + 'T12:00:00').getDay()];



            for (let r of vendorRules[s.name] || []) {



                if (r.rule === 'BLOQUEAR_TURNO' && r.shift === '7am' && r.days && r.days.includes(todayStr)) return false;



            }



            return true;



        };







        let swapping7 = true;



        let swapIter7 = 0;



        while (swapping7 && swapIter7++ < 400) {



            swapping7 = false;



            let sorted = [...sellers].sort((a, b) => getEffective7am(a.name) - getEffective7am(b.name));



            if (getEffective7am(sorted[0].name) > 0 && getEffective7am(sorted[sorted.length-1].name) - getEffective7am(sorted[0].name) <= 1) break;







            let made = false;



            for (let hi = sorted.length - 1; hi >= 0 && !made; hi--) {



                let sB = sorted[hi];



                if (getEffective7am(sB.name) < 2) continue;







                for (let lo = 0; lo < hi && !made; lo++) {



                    let sA = sorted[lo];



                    if (getEffective7am(sA.name) >= getEffective7am(sB.name)) break;







                    for (let d of weekDates) {



                        let cellB = generatedSchedule[sB.name][d];



                        let cellA = generatedSchedule[sA.name][d];







                        if (cellB.role !== '7am' && cellB.role !== 'EA' && cellB.role !== 'EA_Cierre') continue;



                        if (!canTake7am(sA, d)) continue;







                        



                        let lobbyA = cellA.lobby, lobbyB = cellB.lobby;



                        if (lobbyA !== lobbyB) {



                            if (lobbyB === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                            if (lobbyA === 'NIZUC' && stats[sB.name].lobbies['NIZUC'] >= 1) continue;



                            



                            // NO ROMPER LIMITES DE ORO



                            let limitMaxGrand = parseInt(limites.maxGrand) || 3;



                            let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;



                            



                            if (lobbyB === 'THE GRAND' && stats[sA.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyB === 'SUNRISE' && stats[sA.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                            



                            if (lobbyA === 'THE GRAND' && stats[sB.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyA === 'SUNRISE' && stats[sB.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                        }











                        let oldRoleA = cellA.role;



                        let oldRoleB = cellB.role;







                        cellA.role = oldRoleB; cellA.lobby = lobbyB;



                        cellB.role = oldRoleA; cellB.lobby = lobbyA;







                        addRoleStats(sA.name, oldRoleB);



                        removeRoleStats(sA.name, oldRoleA);



                        removeRoleStats(sB.name, oldRoleB);



                        addRoleStats(sB.name, oldRoleA);







                        if (lobbyA !== lobbyB) {



                            stats[sA.name].lobbies[lobbyA]--; stats[sA.name].lobbies[lobbyB]++;



                            stats[sB.name].lobbies[lobbyB]--; stats[sB.name].lobbies[lobbyA]++;



                        }







                        swapping7 = true; made = true; break;



                    }



                }



            }



        }







        sellers.forEach(sA => {



            if (getEffective7am(sA.name) > 0) return;



            let assigned = false;



            for (let d of weekDates) {



                if (!canTake7am(sA, d)) continue;



                let cell = generatedSchedule[sA.name][d];



                let currentLobby = cell.lobby;







                let candidateLobbies = [...lobbies].sort((a, b) => {



                    if (a === currentLobby) return -1;



                    if (b === currentLobby) return 1;



                    return (getMax7amForDay(b, d) - count7amInLobby(b, d))



                         - (getMax7amForDay(a, d) - count7amInLobby(a, d));



                });







                for (let altLobby of candidateLobbies) {



                    if (altLobby === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                    if (count7amInLobby(altLobby, d) >= getMax7amForDay(altLobby, d)) continue;







                    let oldRole = cell.role;



                    if (altLobby !== currentLobby) {



                        stats[sA.name].lobbies[currentLobby]--;



                        stats[sA.name].lobbies[altLobby]++;



                        cell.lobby = altLobby;



                    }



                    cell.role = '7am';



                    addRoleStats(sA.name, '7am');



                    removeRoleStats(sA.name, oldRole);



                    assigned = true;



                    break;



                }



                if (assigned) break;



            }



        });















        // FASE 6: Renderizar UI



        renderHorarioGrid(weekDates, sellers, afectos, false);







        // Show Save Draft button now that a schedule exists in memory



        const _btnDraft = document.getElementById('btnGuardarBorrador');



        if (_btnDraft) _btnDraft.style.display = 'block';







        { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }







    } catch (e) {



        { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



        console.error(e);



        alert('Error al generar el horario: ' + e.message);



    }



};







var global_weekDates = [];



var global_sellers = [];



var global_afectos = {};



var global_isReadonly = false;







function renderHorarioGrid(weekDates, sellers, afectos, isReadonly) {



    global_weekDates = weekDates;



    global_sellers = sellers;



    global_afectos = afectos;



    global_isReadonly = isReadonly;







    let sellerStats = {};



    sellers.forEach(s => {



        let counts = { grand:0, sunrise:0, nizuc:0, r6:0, r7:0, cierre:0, off:0 };



        weekDates.forEach(d => {



            let cell = generatedSchedule[s.name] && generatedSchedule[s.name][d];



            if (cell) {



                if (cell.isOff) counts.off++;



                else {



                    if (cell.lobby === 'THE GRAND') counts.grand++;



                    if (cell.lobby === 'SUNRISE') counts.sunrise++;



                    if (cell.lobby === 'NIZUC') counts.nizuc++;



                    if (cell.role === '6am' || cell.role === 'E') counts.r6++;



                    if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') counts.r7++;



                    if (cell.role === 'Cierre' || cell.role === 'EA_Cierre') counts.cierre++;



                }



            }



        });



        let arr = [];



        arr.push(`G: ${counts.grand}`);



        arr.push(`S: ${counts.sunrise}`);



        arr.push(`N: ${counts.nizuc}`);



        arr.push(`6am: ${counts.r6}`);



        arr.push(`7am: ${counts.r7}`);



        arr.push(`C: ${counts.cierre}`);



        arr.push(`D: ${counts.off}`);



        



        sellerStats[s.name] = arr.length > 0 ? arr.join(' | ') : 'Sin turnos';



    });







    const container = document.getElementById('horarioContent') || document.getElementById('horarioContentArea');



    if(!container) return;







    const lobbies = {



        'THE GRAND': { class: 'grand', afectosKey: 'grand', display: 'G R A N D' },



        'SUNRISE': { class: 'sunrise', afectosKey: 'sunrise', display: 'S U N R I S E' },



        'NIZUC': { class: 'nizuc', afectosKey: 'nizuc', display: 'N I Z U C' }



    };



    const shifts = [



        { key: '6am', label: '6:00 a.m.' },



        { key: '7am', label: '7:00 a.m.' },



        { key: '8am', label: '8:00 a.m.' },



        { key: 'Arpon', label: 'Arpón 🔱' }



    ];







    let html = `



    <style>



        .matrix-table { --table-border: #94a3b8; width: 100%; border-collapse: collapse; text-align: center; min-width: 1100px; font-family: 'Outfit', sans-serif; background: var(--bg-main); color: var(--text-main); font-size: 0.85rem; }



        :root[data-theme="dark"] .matrix-table, [data-theme="dark"] .matrix-table { --table-border: #475569; }



        .matrix-table th { background: var(--bg-elevated); padding: 0.5rem; font-weight: 600; color: var(--text-main); text-transform: uppercase; font-size: 0.85rem; border: 1px solid var(--table-border); }



        .matrix-table .th-lobby { width: 30px; writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 2px; font-size: 1rem; font-weight: 700; position: sticky; left: 0; z-index: 10; background: var(--bg-elevated); border-right: 1px solid var(--table-border); }



        .matrix-table .th-shift { width: 70px; font-weight: 600; font-size: 0.85rem; color: var(--text-muted); position: sticky; left: 30px; z-index: 9; background: var(--bg-elevated); border-right: 1px solid var(--table-border); }



        .matrix-table td { padding: 0; border: 1px solid var(--table-border); vertical-align: top; background: var(--bg-card) !important; }



        .matrix-table tbody tr { border-bottom: 2px solid var(--table-border); }



        .matrix-table .afectos-row { background: var(--secondary) !important; font-weight: bold; font-size: 0.75rem; color: var(--secondary-text) !important; }



        .matrix-table .afectos-cell { padding: 0.2rem; border-bottom: 1px solid var(--table-border); }



        .matrix-table .names-container { display: flex; flex-direction: column; height: 100%; position: relative; padding-top: 1.5rem; }



        .matrix-table .headcount-badge { position: absolute; top: 4px; right: 4px; background: var(--border-color); color: var(--text-muted); font-size: 0.85rem; font-weight: 700; padding: 2px 6px; border-radius: 12px; letter-spacing: 0.5px; }



        .matrix-table .name-badge { padding: 0.4rem; font-size: 0.85rem; font-weight: 500; color: var(--text-main) !important; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; cursor: grab; }



        .matrix-table .name-badge:active { cursor: grabbing; }



        .matrix-table .name-badge:last-child { border-bottom: none; }



        .matrix-table .name-badge:hover { background: var(--border-color); }



        .matrix-table .drop-zone { min-height: 25px; transition: background 0.2s, border 0.2s; border: 1px dashed transparent; }



        .matrix-table .drag-over { background: rgba(56, 189, 248, 0.2) !important; border: 1px dashed #f8fafc !important; }



        .matrix-table .drag-over-top { border-top: 3px solid #f8fafc !important; border-top-left-radius: 0; border-top-right-radius: 0; }



        .matrix-table .icons-span { font-size: 0.85rem; display: flex; gap: 0.2rem; }



        



        .matrix-table .shift-6am .name-badge { border-left: 3px solid #10b981; padding-left: 0.6rem; background: rgba(16, 185, 129, 0.08); color: var(--text-main); }



        .matrix-table .shift-7am .name-badge { border-left: 3px solid #8b5cf6; padding-left: 0.6rem; background: rgba(139, 92, 246, 0.08); color: var(--text-main); }



        .matrix-table .shift-8am .name-badge { border-left: 3px solid #0ea5e9; padding-left: 0.6rem; background: rgba(14, 165, 233, 0.08); color: var(--text-main); }



          .matrix-table .shift-Arpon .name-badge { border-left: 3px solid #f97316; padding-left: 0.6rem; background: rgba(249, 115, 22, 0.08); color: #f97316 !important; font-weight: bold; }



        



        .matrix-table .row-grand .th-lobby { background: rgba(245, 158, 11, 0.12); color: #d97706; }



        .matrix-table .row-grand td { background: rgba(245, 158, 11, 0.04) !important; }



        .matrix-table .row-sunrise .th-lobby { background: rgba(236, 72, 153, 0.12); color: #db2777; }



        .matrix-table .row-sunrise td { background: rgba(236, 72, 153, 0.04) !important; }



        .matrix-table .row-nizuc .th-lobby { background: rgba(59, 130, 246, 0.12); color: #2563eb; }



        .matrix-table .row-nizuc td { background: rgba(59, 130, 246, 0.04) !important; }



        .matrix-table .row-off .th-lobby { background: var(--secondary); color: var(--text-muted); }



        .matrix-table .row-off td { background: var(--bg-card) !important; }



    </style>



    <div style="overflow-x: auto; padding-bottom: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">



        <table class="matrix-table">



            <thead>



                <tr>



                    <th colspan="2">HORARIO OPERATIVO</th>`;



    



    const daysName = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];



    weekDates.forEach(d => {



        let dt = new Date(d + 'T12:00:00');



        let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



        let totalShots = (parseInt(dVol.nizuc)||0) + (parseInt(dVol.sunrise)||0) + (parseInt(dVol.grand)||0);



        let shotsHtml = `<div style="color:#10b981; font-size:1rem; font-weight:800; margin-bottom:2px;">${totalShots} SHOTS</div>`;



        html += `<th>${shotsHtml}${daysName[dt.getDay()]}<br><span style="color: var(--text-muted);font-size:0.75rem;">${d.split('-').reverse().slice(0,2).join('/')}</span></th>`;



    });



    html += `</tr></thead><tbody>`;







    let matrix = {



        'THE GRAND': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} },



        'SUNRISE': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} },



        'NIZUC': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} }



    };



    let offMatrix = {};



    



    weekDates.forEach(d => {



        ['THE GRAND', 'SUNRISE', 'NIZUC'].forEach(l => {



            matrix[l]['6am'][d] = [];



            matrix[l]['7am'][d] = [];



            matrix[l]['8am'][d] = [];



            matrix[l]['Arpon'][d] = [];



        });



        offMatrix[d] = [];



    });







    sellers.forEach(s => {



        weekDates.forEach(d => {



            let cell = generatedSchedule[s.name][d];



            if (cell.isOff) {



                offMatrix[d].push({ name: s.name, isRequestá: cell.isRequestá || false, role: cell.role });



            } else if (cell.lobby && matrix[cell.lobby]) {



                let rowKey = '8am'; 



                if (cell.role === '6am' || cell.role === 'E') rowKey = '6am';



                if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') rowKey = '7am';



                if (cell.role === 'Arpon') rowKey = 'Arpon';



                



                matrix[cell.lobby][rowKey][d].push({ name: s.name, role: cell.role });



            }



        });



    });







    Object.keys(lobbies).forEach(lobbyName => {



        let lData = lobbies[lobbyName];



        



        



        html += `<tr class="row-${lData.class}">`;



        html += `<th class="th-lobby" rowspan="6">${lData.display}</th>`;



        html += `<td class="afectos-row th-shift">AFECTOS ZM</td>`;



        weekDates.forEach(d => {



            let vol = 0;



            if (afectos[d]) vol = parseInt(afectos[d][lData.afectosKey]) || 0;



            html += `<td class="afectos-row afectos-cell">${vol}</td>`;



        });



        html += `</tr>`;



        



        html += `<tr class="row-${lData.class}">`;



        html += `<td class="afectos-row th-shift" style="background: rgba(0,0,0,0.4); color: #f8fafc; font-size: 0.85rem;">VENDEDORES</td>`;



        weekDates.forEach(d => {



            let totalWorkers = 0;



            shifts.forEach(shiftObj => {



                totalWorkers += (matrix[lobbyName][shiftObj.key][d] || []).length;



            });



            html += `<td class="afectos-row afectos-cell" style="background: rgba(0,0,0,0.4); color: #f8fafc;">${totalWorkers}</td>`;



        });



        html += `</tr>`;



        



        shifts.forEach(shiftObj => {



            html += `<tr class="row-${lData.class} shift-${shiftObj.key}">`;



            html += `<td class="th-shift" style="border-bottom: 1px solid #475569;">${shiftObj.label}</td>`;



            weekDates.forEach(d => {



                let dropAttrs = isReadonly ? 'class="names-container"' : `class="names-container drop-zone" ondragover="window.allowDrop(event)" ondragleave="window.dragLeave(event)" ondrop="window.dropSeller(event, '${d}', '${lobbyName}', '${shiftObj.key}')"`;



                html += `<td><div ${dropAttrs}>`;



                



                let workers = matrix[lobbyName][shiftObj.key][d];



                if (workers && workers.length > 0) {



                    workers.sort((a, b) => {



                        let aCell = generatedSchedule[a.name][d] || {};



                        let bCell = generatedSchedule[b.name][d] || {};



                        



                        if (aCell.orderIndex !== undefined && bCell.orderIndex !== undefined) return aCell.orderIndex - bCell.orderIndex;



                        if (aCell.orderIndex !== undefined) return -1;



                        if (bCell.orderIndex !== undefined) return 1;







                        let aSpecial = (a.role === 'Cierre' || a.role === 'E' || a.role === 'EA' || a.role === 'EA_Cierre') ? 1 : 0;



                        let bSpecial = (b.role === 'Cierre' || b.role === 'E' || b.role === 'EA' || b.role === 'EA_Cierre') ? 1 : 0;



                        return bSpecial - aSpecial; // Special roles come first (1 comes before 0)



                    });



                    



                    workers.forEach(w => {



                        let suffix = "";



                        if (w.role === 'E') suffix = " <span style='font-weight:900; color:#10b981'>E</span>";



                        if (w.role === 'EA') suffix = " <span style='font-weight:900; color:#8b5cf6'>EA</span>";



                        if (w.role === 'Cierre') suffix = " <span style='font-weight:900; color:#eab308'>*</span>";



                        if (w.role === 'EA_Cierre') suffix = " <span style='font-weight:900; color:#8b5cf6'>EA</span> <span style='font-weight:900; color:#eab308'>*</span>";



                        if (w.role === 'Arpon') suffix = " <span style='font-size:1.1rem; margin-left: 4px;'> </span>";



                        



                        let clickAction = isReadonly ? '' : `onclick="if(window.isDragging) return; editCell('${w.name}', '${d}')" style="cursor:pointer;"`;



                        let dragAttrs = isReadonly ? '' : `draggable="true" ondragstart="window.dragStart(event, '${w.name}', '${d}', '${lobbyName}', '${shiftObj.key}')" ondragend="window.dragEnd(event)" ondragover="window.allowDropName(event)" ondragleave="window.dragLeaveName(event)" ondrop="window.dropOnName(event, '${w.name}', '${d}', '${lobbyName}', '${shiftObj.key}')"`;



                        let cleanName = w.name.replace(/VACACIONES/i, '').trim();



                        let badgeTitle = sellerStats[w.name] || '';



                        html += `<div class="name-badge name-drop-zone" ${clickAction} ${dragAttrs} title="${badgeTitle}"><span>${cleanName}${suffix}</span></div>`;



                    });



                } else {



                    html += `<div style="color: var(--text-muted); font-size: 0.8rem; font-style: italic; padding: 1rem 0;">- - -</div>`;



                }



                html += `</div></td>`;



            });



            html += `</tr>`;



        });



    });







    let hasVacations = false;



    weekDates.forEach(d => {



        if (offMatrix[d] && offMatrix[d].some(w => {



            if (!w.role) return false;



            let rLower = w.role.toLowerCase();



            return rLower !== 'descanso' && rLower !== 'normal' && !rLower.includes('descanso');



        })) {



            hasVacations = true;



        }



    });







    html += `<tr class="row-off">



        <th class="th-lobby" rowspan="${hasVacations ? 3 : 2}">O F F</th>



        <td class="afectos-row th-shift" colspan="8">DESCANSOS PROGRAMADOS</td>



    </tr>



    <tr class="row-off">



        <td class="th-shift">Día Libre</td>`;



    weekDates.forEach(d => {



        let dropAttrsOff = isReadonly ? '' : `ondragover="window.allowDrop(event)" ondragleave="window.dragLeave(event)" ondrop="window.dropOff(event, '${d}')"`;



        html += `<td ${dropAttrsOff}><div class="names-container drop-zone" style="padding-top: 1.5rem; min-height: 40px;">`;



        let offWorkers = offMatrix[d] || [];



        let regularOffs = offWorkers.filter(w => {



            if (!w.role) return true;



            let rLower = w.role.toLowerCase();



            return rLower === 'descanso' || rLower === 'normal' || rLower.includes('descanso');



        });



        regularOffs.sort((a, b) => {



            let aCell = generatedSchedule[a.name][d] || {};



            let bCell = generatedSchedule[b.name][d] || {};



            if (aCell.orderIndex !== undefined && bCell.orderIndex !== undefined) return aCell.orderIndex - bCell.orderIndex;



            if (aCell.orderIndex !== undefined) return -1;



            if (bCell.orderIndex !== undefined) return 1;



            



            let aReq = aCell.isRequestá ? 1 : 0;



            let bReq = bCell.isRequestá ? 1 : 0;



            if (aReq !== bReq) return aReq - bReq;



            return a.name.localeCompare(b.name);



        });



        



        if (regularOffs.length > 0) {



            html += `<div class="headcount-badge" style="grid-column: 1 / -1; justify-self: end; margin-bottom: 4px;">${regularOffs.length} off</div>`;



            regularOffs.forEach(w => {



                let offIndex = 1;



                for (let prevDay of weekDates) {



                    if (prevDay === d) break;



                    if (generatedSchedule[w.name] && generatedSchedule[w.name][prevDay] && generatedSchedule[w.name][prevDay].isOff) {



                        offIndex++;



                    }



                }



                let cleanName = w.name.replace(/VACACIONES/i, '').trim();



                let displayName = `${cleanName} (${offIndex})`;



                let clickAction = isReadonly ? '' : `onclick="if(window.isDragging) return; editCell('${w.name}', '${d}')" style="cursor:pointer;"`;



                let dragAttrs = isReadonly ? '' : `draggable="true" ondragstart="window.dragStart(event, '${w.name}', '${d}', 'OFF', 'OFF')" ondragend="window.dragEnd(event)" ondragover="window.allowDropName(event)" ondragleave="window.dragLeaveName(event)" ondrop="window.dropOnNameOff(event, '${w.name}', '${d}')"`;



                



                let isRequestáVisible = w.isRequestá && !isReadonly;



                let bgColor = isRequestáVisible ? 'rgba(56, 189, 248, 0.2) !important' : 'var(--bg-elevated)';



                let borderColor = isRequestáVisible ? '#f8fafc !important' : 'var(--border-color)';



                let textColor = isRequestáVisible ? '#f8fafc !important' : 'var(--text-main)';



                let fontWeight = isRequestáVisible ? 'bold !important' : '600';



                let badgeTitle = sellerStats[w.name] ? `${displayName}&#10;${sellerStats[w.name]}` : displayName;



                



                html += `<div class="name-badge off-badge-name" style="display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0.2rem 0.1rem; background: ${bgColor}; color: ${textColor}; font-weight: ${fontWeight}; border-radius: 4px; font-size: 0.8rem; border: 1px solid ${borderColor}; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: grab;" ${clickAction} ${dragAttrs} title="${badgeTitle}">${displayName}</div>`;



            });



        }



        html += `</div></td>`;



    });



    html += `</tr>`;







    if (hasVacations) {



        html += `<tr class="row-off" style="border-top: 1px dashed var(--border-color);">



            <td class="th-shift" style="color: var(--text-muted);">Ausencias / Vac.</td>`;



        weekDates.forEach(d => {



            html += `<td><div class="names-container" style="padding-top: 0.5rem; display: flex; flex-direction: column; gap: 4px; align-items: stretch; justify-items: stretch; padding-bottom: 0.5rem;">`;



            let offWorkers = offMatrix[d] || [];



            let vacOffs = offWorkers.filter(w => {



                if (!w.role) return false;



                let rLower = w.role.toLowerCase();



                return rLower !== 'descanso' && rLower !== 'normal' && !rLower.includes('descanso');



            });



            



            if (vacOffs.length > 0) {



                vacOffs.forEach(w => {



                    let displayName = w.name.replace(/VACACIONES/i, '').trim();



                    let vacType = w.role; // 'Vacaciones', 'Enfermedad', etc.



                    let clickAction = isReadonly ? '' : `onclick="editCell('${w.name}', '${d}')" style="cursor:pointer;"`;



                    



                    html += `<div class="name-badge off-badge-name" style="display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0.2rem 0.1rem; background: var(--secondary) !important; color: var(--text-muted) !important; font-weight: normal !important; border-radius: 4px; font-size: 0.8rem; border: 1px solid rgba(148, 163, 184, 0.3) !important; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" ${clickAction} title="${displayName} - ${vacType}">${displayName}</div>`;



                });



            }



            html += `</div></td>`;



        });



        html += `</tr>`;



    }







    html += `</tbody></table></div>`;



    



    if (!isReadonly) {



    // Lista debug de todos los vendedores incluidos para confirmacin visual



        let sellerNamesList = sellers.map(s => s.name.replace(/VACACIONES/i, '').trim()).sort((a, b) => a.localeCompare(b)).join(', ');



        html += `<div style="margin-top: 1rem; padding: 1rem; background: var(--bg-main); border-radius: 8px; border: 1px dashed var(--border-color); color: var(--text-muted); font-size: 0.8rem; line-height: 1.4;">



            <strong>Total Vendedores Procesados (${sellers.length}):</strong> ${sellerNamesList}



        </div>`;



    



        // TABLA DE RESUMEN DE EQUIDAD



        html += `<div style="margin-top: 2rem; background: var(--bg-main); border-radius: 8px; border: 1px solid var(--border-color); overflow-x: auto;">



            <h4 style="color: var(--text-main); padding: 1rem; margin: 0; border-bottom: 1px solid #374151;">&#x1F4CA; Resumen de Equidad Semanal</h4>



            <table class="matrix-table" style="min-width: 800px; font-size: 0.85rem;">



                <thead>



                    <tr>



                        <th style="text-align: left; padding: 0.8rem;">Vendedor</th>



                        <th style="padding: 0.8rem;">THE GRAND</th>



                        <th style="padding: 0.8rem;">SUNRISE</th>



                        <th style="padding: 0.8rem;">NIZUC</th>



                        <th style="padding: 0.8rem;">6:00 a.m.</th>



                        <th style="padding: 0.8rem;">7:00 a.m.</th>



                        <th style="padding: 0.8rem;">Cierre</th>



                        <th style="padding: 0.8rem;">Descansos</th>



                    </tr>



                </thead>



                <tbody>`;



                



        // Ordenar vendedores alfabticamente para el resumen



        let sortedSellers = [...sellers].sort((a, b) => a.name.localeCompare(b.name));



        



        sortedSellers.forEach(s => {



            let counts = { grand:0, sunrise:0, nizuc:0, r6:0, r7:0, rC:0, off:0 };



            weekDates.forEach(d => {



                let cell = generatedSchedule[s.name][d];



                if (cell) {



                    if (cell.isOff) counts.off++;



                    else {



                        if (cell.lobby === 'THE GRAND') counts.grand++;



                        if (cell.lobby === 'SUNRISE') counts.sunrise++;



                        if (cell.lobby === 'NIZUC') counts.nizuc++;



                        



                        if (cell.role === '6am' || cell.role === 'E') counts.r6++;



                        if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') counts.r7++;



                        if (cell.role === 'Cierre' || cell.role === 'EA_Cierre') counts.rC++;



                    }



                }



            });



            



            // Highlight logic



            let nizucColor = counts.nizuc > 1 ? 'color: #f59e0b; font-weight: bold;' : '';



            let offColor = counts.off === 0 ? 'color: #ef4444; font-weight: bold;' : '';



            let grandColor = counts.grand === 0 ? 'color: #64748b;' : '';



            let sunColor = counts.sunrise === 0 ? 'color: #64748b;' : '';



            let r6Color = counts.r6 === 0 ? 'color: #64748b;' : '';



            let r7Color = counts.r7 === 0 ? 'color: #64748b;' : '';



            let rCColor = counts.rC === 0 ? 'color: #64748b;' : '';



            



            let excluirTopN = 0;



            if (typeof limites !== 'undefined' && limites && limites.excluirTop6am !== undefined) {



                excluirTopN = parseInt(limites.excluirTop6am);



            } else if (typeof window.lastLimites !== 'undefined' && window.lastLimites && window.lastLimites.excluirTop6am !== undefined) {



                excluirTopN = parseInt(window.lastLimites.excluirTop6am);



            }



            if (isNaN(excluirTopN)) excluirTopN = 0;



            



            let isTop = s.ranking <= excluirTopN;



            let displayName = isTop ? `${s.name} <span style="font-size: 0.85rem; color: #eab308; margin-left: 4px;">&#x1F451; Top</span>` : s.name;



            



            html += `<tr style="border-bottom: 1px solid var(--bg-elevated);">



                <td style="text-align: left; padding: 0.6rem 0.8rem; border-right: 1px solid #374151; font-weight: 500; background: var(--bg-main);">${displayName}</td>



                <td style="padding: 0.6rem 0.8rem; ${grandColor}">${counts.grand}</td>



                <td style="padding: 0.6rem 0.8rem; ${sunColor}">${counts.sunrise}</td>



                <td style="padding: 0.6rem 0.8rem; ${nizucColor} border-right: 1px solid #374151;">${counts.nizuc}</td>



                <td style="padding: 0.6rem 0.8rem; color: ${counts.r6 > 2 ? '#f8fafc' : (counts.r6 === 0 ? '#475569' : 'var(--text-main)')};">${counts.r6}</td>



                <td style="padding: 0.6rem 0.8rem; ${r7Color}">${counts.r7}</td>



                <td style="padding: 0.6rem 0.8rem; ${rCColor}">${counts.rC}</td>



                <td style="padding: 0.6rem 0.8rem; border-left: 1px dotted #374151; ${offColor}">${counts.off}</td>



            </tr>`;



        });



        



        html += `</tbody></table></div>`;



    }



    



    html += `</div>`;



    



    if (container && !isReadonly) {



        html += `<div style="margin-top: 2rem; display: flex; justify-content: flex-end;">



            <button onclick="saveAndPublishHorario()" class="btn btn-primary" style="background: transparent; padding: 0.8rem 2rem; font-size: 1.1rem; border-radius: 8px; border: 1px solid #10b981; color: #10b981">



                &#x1F4BE; Guardar y Publicar Horario



            </button>



        </div>`;



    }







    container.innerHTML = html;



}







function injectEditModal() {



    if (document.getElementById('editHorarioModal')) return;



    



    const html = `



    <div id="editHorarioModal" class="modal-overlay hidden" style="z-index: 9999; display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.8);">



        <div class="modal-content" style="max-width: 400px; padding: 2rem; background: var(--bg-elevated); border-radius: 12px; border: 1px solid var(--border-color);">



            <h3 style="color:var(--primary); margin-top:0;"> Editar Turno</h3>



            <div class="modal-body" style="display: flex; flex-direction: column; gap: 1rem;">



                <input type="hidden" id="editModalSellerName">



                <input type="hidden" id="editModalDate">



                



                <div id="editModalWarning" style="display: none; background: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; color: #10b981; padding: 0.8rem; border-radius: 8px; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem;">



                    <span> </span>



                    <span><strong>Atención:</strong> Este es un día de descanso o vacaciones <strong>Aprobado</strong> por el supervisor en el panel de requestá. Cambiarlo a "Trabajando" anulará el permiso en el horario generado.</span>



                </div>



                



                <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px;">



                    <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Estado</label>



                    <select id="editModalEstado" class="stat-input" style="width: 100%; cursor: pointer; background: #374151; color: var(--text-main); padding: 0.5rem; border-radius: 4px; border: 1px solid #4b5563;" onchange="toggleEditModalFields()">



                        <option value="activo">Trabajando</option>



                        <option value="off">Descanso (OFF)</option>



                    </select>



                </div>







                <div id="editModalWorkFields" style="display: flex; flex-direction: column; gap: 1rem;">



                    <div>



                        <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Lobby</label>



                        <select id="editModalLobby" class="stat-input" style="width: 100%; cursor: pointer; background: #374151; color: var(--text-main); padding: 0.5rem; border-radius: 4px; border: 1px solid #4b5563;">



                            <option value="THE GRAND">THE GRAND</option>



                            <option value="SUNRISE">SUNRISE</option>



                            <option value="NIZUC">NIZUC</option>



                        </select>



                    </div>







                    <div>



                        <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Turno / Rol</label>



                        <select id="editModalRole" class="stat-input" style="width: 100%; cursor: pointer; background: #374151; color: var(--text-main); padding: 0.5rem; border-radius: 4px; border: 1px solid #4b5563;">



                            <option value="6am">6:00 a.m.</option>



                            <option value="7am">7:00 a.m.</option>



                            <option value="Normal">8:00 a.m. (Normal)</option>



                              <option value="Arpon">Arpón 🔱</option>



                            <option value="E">Encargado General (E)</option>



                            <option value="EA">Early Encargado (EA)</option>



                            <option value="Cierre">Cierre (*)</option>



                            <option value="EA_Cierre">Early + Cierre (EA *)</option>



                        </select>



                    </div>



                </div>



            </div>



            <div class="modal-footer" style="margin-top: 1.5rem; display: flex; gap: 1rem; justify-content: flex-end;">



                <button onclick="closeEditModal()" class="btn-modal btn-cancel" style="padding: 0.5rem 1rem; background: transparent; color: #4b5563; border: 1px solid #4b5563; border-radius: 4px; cursor: pointer">Cancelar</button>



                <button onclick="saveEditModal()" class="btn-modal btn-save" style="padding: 0.5rem 1rem; background: transparent; color: #10b981; border: 1px solid #10b981; border-radius: 4px; cursor: pointer">Guardar Cambios</button>



            </div>



        </div>



    </div>



    `;



    document.body.insertAdjacentHTML('beforeend', html);



}



window.isDragging = false;



window.dragStart = function(event, sellerName, fromDate, fromLobby, fromShift) {



    window.isDragging = true;



    event.dataTransfer.setData('text/plain', JSON.stringify({ sellerName, fromDate, fromLobby, fromShift }));



    event.dataTransfer.effectAllowed = 'move';



};







window.dragEnd = function(event) {



    setTimeout(() => { window.isDragging = false; }, 100);



    document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));



};







window.allowDropName = function(event) {



    event.preventDefault();



    event.stopPropagation();



    const dropZone = event.target.closestá('.name-drop-zone');



    if (dropZone) dropZone.classList.add('drag-over-top');



};







window.dragLeaveName = function(event) {



    event.stopPropagation();



    const dropZone = event.target.closestá('.name-drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over-top');



};







window.recalcOrderIndex = function(targetDate, targetLobby, targetShift, droppedSeller, targetSellerBefore = null) {



    let workers = [];



    if (targetLobby === 'OFF') {



        workers = Object.keys(generatedSchedule).filter(sName => {



            let c = generatedSchedule[sName][targetDate];



            return c && c.isOff;



        });



    } else {



        workers = Object.keys(generatedSchedule).filter(sName => {



            let c = generatedSchedule[sName][targetDate];



            if (!c || c.isOff || c.lobby !== targetLobby) return false;



            let sRole = c.role;



            let shift = 'Normal';



            if (sRole === '6am' || sRole === 'E') shift = '6am';



            if (sRole === '7am' || sRole === 'EA' || sRole === 'EA_Cierre') shift = '7am';



            if (sRole === 'Arpon') shift = 'Arpon';



            return shift === targetShift;



        });



    }



    



    // Sort current workers according to existing rules



    workers.sort((a, b) => {



        let aCell = generatedSchedule[a][targetDate];



        let bCell = generatedSchedule[b][targetDate];



        if (aCell.orderIndex !== undefined && bCell.orderIndex !== undefined) return aCell.orderIndex - bCell.orderIndex;



        if (aCell.orderIndex !== undefined) return -1;



        if (bCell.orderIndex !== undefined) return 1;



        



        let aRole = aCell.role || '';



        let bRole = bCell.role || '';



        let aSpecial = (aRole === 'Cierre' || aRole === 'E' || aRole === 'EA' || aRole === 'EA_Cierre') ? 1 : 0;



        let bSpecial = (bRole === 'Cierre' || bRole === 'E' || bRole === 'EA' || bRole === 'EA_Cierre') ? 1 : 0;



        if (bSpecial !== aSpecial) return bSpecial - aSpecial;



        return 0;



    });



    



    workers = workers.filter(s => s !== droppedSeller);



    



    if (targetSellerBefore) {



        let idx = workers.indexOf(targetSellerBefore);



        if (idx === -1) idx = workers.length;



        workers.splice(idx, 0, droppedSeller);



    } else {



        workers.push(droppedSeller);



    }



    



    workers.forEach((sName, index) => {



        generatedSchedule[sName][targetDate].orderIndex = index;



    });



};







window.allowDrop = function(event) {



    event.preventDefault();



    if (event.target.classList.contains('drop-zone')) {



        event.target.classList.add('drag-over');



    } else {



        const dropZone = event.target.closestá('.drop-zone');



        if (dropZone) dropZone.classList.add('drag-over');



    }



};







window.dragLeave = function(event) {



    if (event.target.classList.contains('drop-zone')) {



        event.target.classList.remove('drag-over');



    } else {



        const dropZone = event.target.closestá('.drop-zone');



        if (dropZone) dropZone.classList.remove('drag-over');



    }



};







window.dropSeller = function(event, toDate, toLobby, toShift) {



    event.preventDefault();



    const dropZone = event.target.closestá('.drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby, fromShift } = data;



        



        if (!generatedSchedule[sellerName]) return;



        



        let targetCell = generatedSchedule[sellerName][toDate];



        let originalCell = generatedSchedule[sellerName][fromDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, toLobby, toShift, sellerName, null);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







window.dropOnName = function(event, targetSellerName, toDate, toLobby, toShift) {



    event.preventDefault();



    event.stopPropagation();



    const dropZone = event.target.closestá('.name-drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over-top');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby, fromShift } = data;



        if (!generatedSchedule[sellerName]) return;



        



        let targetCell = generatedSchedule[sellerName][toDate];



        let originalCell = generatedSchedule[sellerName][fromDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, toLobby, toShift, sellerName, targetSellerName);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







window.dropOff = function(event, toDate) {



    event.preventDefault();



    const dropZone = event.target.closestá('.drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby } = data;



        



        if (!generatedSchedule[sellerName]) return;



        



        let originalCell = generatedSchedule[sellerName][fromDate];



        let targetCell = generatedSchedule[sellerName][toDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, 'OFF', 'OFF', sellerName, null);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







window.dropOnNameOff = function(event, targetSellerName, toDate) {



    event.preventDefault();



    event.stopPropagation();



    const dropZone = event.target.closestá('.name-drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over-top');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby } = data;



        if (!generatedSchedule[sellerName]) return;



        



        let originalCell = generatedSchedule[sellerName][fromDate];



        let targetCell = generatedSchedule[sellerName][toDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, 'OFF', 'OFF', sellerName, targetSellerName);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







function editCell(sellerName, date) {



    injectEditModal();



    const cell = generatedSchedule[sellerName][date];



    



    document.getElementById('editModalSellerName').value = sellerName;



    document.getElementById('editModalDate').value = date;



    



    // Show warning if it's an authorized requestá



    const warningDiv = document.getElementById('editModalWarning');



    if (warningDiv) {



        warningDiv.style.display = (cell.isOff && cell.isRequestá) ? 'flex' : 'none';



    }



    



    if (cell.isOff) {



        document.getElementById('editModalEstado').value = 'off';



    } else {



        document.getElementById('editModalEstado').value = 'activo';



        document.getElementById('editModalLobby').value = cell.lobby || 'THE GRAND';



        document.getElementById('editModalRole').value = cell.role || 'Normal';



    }



    



    toggleEditModalFields();



    



    const modal = document.getElementById('editHorarioModal');



    modal.classList.remove('hidden');



    modal.style.display = 'flex';



}







function toggleEditModalFields() {



    const estado = document.getElementById('editModalEstado').value;



    const workFields = document.getElementById('editModalWorkFields');



    if (estado === 'off') {



        workFields.style.display = 'none';



    } else {



        workFields.style.display = 'flex';



    }



}







function closeEditModal() {



    const modal = document.getElementById('editHorarioModal');



    if(modal) {



        modal.classList.add('hidden');



        modal.style.display = 'none';



    }



}







function saveEditModal() {



    const sellerName = document.getElementById('editModalSellerName').value;



    const date = document.getElementById('editModalDate').value;



    const estado = document.getElementById('editModalEstado').value;



    



    if (!generatedSchedule[sellerName]) return closeEditModal();



    



    let cell = generatedSchedule[sellerName][date];



    



    if (estado === 'off') {



        cell.isOff = true;



        cell.lobby = null;



        cell.role = null;



    } else {



        cell.isOff = false;



        cell.lobby = document.getElementById('editModalLobby').value;



        cell.role = document.getElementById('editModalRole').value;



    }



    



    cell.isException = true; // Marcar como editado manualmente



    



    closeEditModal();



    



    // Re-render



    renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



}







function exportarHorarioImagen() {



    if (typeof html2canvas === 'undefined') {



        alert("html2canvas no está cargado. Asegúrate de incluirlo en la vista.");



        return;



    }



    



    const tableContainer = document.querySelector('.matrix-table');



    if (!tableContainer) return alert("No hay tabla para exportar.");



    



    const originalBorder = tableContainer.style.border;



    tableContainer.style.border = 'none';



    



    // Temporarily hide "Requested" vacation highlights



    const badges = document.querySelectorAll('.off-badge-name');



    let originalStyles = [];



    badges.forEach(b => {



        originalStyles.push({



            el: b,



            color: b.style.color,



            fontWeight: b.style.fontWeight,



            borderColor: b.style.borderColor,



            background: b.style.background



        });



        b.style.setProperty('color', 'var(--text-main)', 'important');



        b.style.setProperty('font-weight', '600', 'important');



        b.style.setProperty('border-color', 'var(--border-color)', 'important');



        b.style.setProperty('background', 'var(--bg-elevated)', 'important');



    });



    



    html2canvas(tableContainer, {



        backgroundColor: null,



        scale: 1.5,



        useCORS: true



    }).then(canvas => {



        tableContainer.style.border = originalBorder;



        



        // Restáore highlights



        originalStyles.forEach(item => {



            item.el.style.setProperty('color', item.color, 'important');



            item.el.style.setProperty('font-weight', item.fontWeight, 'important');



            item.el.style.setProperty('border-color', item.borderColor, 'important');



            item.el.style.setProperty('background', item.background, 'important');



        });



        



        let link = document.createElement('a');



        let weekId = document.getElementById('weekSelect') ? document.getElementById('weekSelect').value : 'Semana';



        link.download = `Horario_${weekId}.jpg`;



        link.href = canvas.toDataURL("image/jpeg", 0.95);



        link.click();



    });



}







window.saveAndPublishHorario = function() {



    if (!generatedSchedule || !currentGeneratorWeekStr) {



        alert('Primero genera el horario antes de publicarlo.');



        return;



    }



    if (confirm('¿Deseas guardar y publicar este horario? Será visible para todos los vendedores.')) {



        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;



        const overlay = document.getElementById('loadingOverlay');



        try {



            if (overlay) overlay.style.display = 'flex';



            firebase.database().ref('horarios_publicados/' + weekId).set({



                published: true,



                updatedAt: new Date().getTime(),



                grid: sanitizeForFirebase(generatedSchedule)



            }).then(() => {



                if (overlay) overlay.style.display = 'none';



                alert('✅ ¡Horario publicado exitosamente! Los vendedores ya pueden verlo.');



            }).catch(err => {



                if (overlay) overlay.style.display = 'none';



                console.error(err);



                alert('Error al publicar: ' + err.message);



            });



        } catch (syncErr) {



            if (overlay) overlay.style.display = 'none';



            console.error(syncErr);



            alert('Error al preparar publicación: ' + syncErr.message);



        }



    }



};







// Helper from historico.js



function getDateOfISOWeek(w, y) {



    var simple = new Date(y, 0, 1 + (w - 1) * 7);



    var dow = simple.getDay();



    var ISOweekStart = simple;



    if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);



    else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());



    return ISOweekStart;



}











// ── GUARDAR BORRADOR ────────────────────────────────────────────



window.saveDraftHorario = function() {



    try {



        if (!generatedSchedule || !currentGeneratorWeekStr) {



            alert('Primero genera el horario antes de guardarlo.');



            return;



        }



        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;



        const overlay = document.getElementById('loadingOverlay');



        



        if (overlay) overlay.style.display = 'flex';



        firebase.database().ref('horarios_borradores/' + weekId).set({



            published: false,



            savedAt: new Date().getTime(),



            weekStr: currentGeneratorWeekStr,



            grid: sanitizeForFirebase(generatedSchedule)



        }).then(() => {



            if (overlay) overlay.style.display = 'none';



            const btn = document.getElementById('btnGuardarBorrador');



            if (btn) {



                const original = btn.innerHTML;



                btn.innerHTML = '✅ Guardado';



                btn.style.background = 'transparent'; btn.style.borderColor = '#059669'; btn.style.color = '#059669';



                setTimeout(() => { btn.innerHTML = original; btn.style.background = 'transparent'; btn.style.borderColor = '#10b981'; btn.style.color = '#10b981'; }, 2500);



            }



        }).catch(err => {



            if (overlay) overlay.style.display = 'none';



            console.error(err);



            alert('Error al guardar borrador (Firebase): ' + err.message);



        });



    } catch (syncErr) {



        const overlay = document.getElementById('loadingOverlay');



        if (overlay) overlay.style.display = 'none';



        console.error(syncErr);



        alert('Error al preparar borrador: ' + syncErr.message);



    }



};







window.loadDraftHorario = function(weekId, weekStr) {



    const overlay = document.getElementById('loadingOverlay');



    if (overlay) overlay.style.display = 'flex';



    return firebase.database().ref('horarios_borradores/' + weekId).once('value').then(snap => {



        if (overlay) overlay.style.display = 'none';



        if (snap.exists() && snap.val().grid) {



            const data = snap.val();



            generatedSchedule = desanitizeFromFirebase(data.grid);



            currentGeneratorWeekStr = weekStr;



            const sellersList = Object.keys(generatedSchedule);



            if (sellersList.length === 0) return false;



            const weekDates = Object.keys(generatedSchedule[sellersList[0]]).sort();



            const sellers = sellersList.map(name => ({ name, tier: '' }));



            return firebase.database().ref(`horario_settings/afectos_semana/${weekId}`).once('value').then(snapAf => {



                let rawAfectos = snapAf.val() || {};



                let normalizedAfectos = {};



                const daysNameAfectos = ['Domingo', 'Lunes', 'Martes', 'Mi\u00e9rcoles', 'Jueves', 'Viernes', 'S\u00e1bado'];



                weekDates.forEach(dateStr => {



                    let dt = new Date(dateStr + 'T12:00:00');



                    let diaNombre = daysNameAfectos[dt.getDay()];



                    normalizedAfectos[dateStr] = {



                        nizuc: rawAfectos.nizuc ? (rawAfectos.nizuc[diaNombre] || 0) : 0,



                        sunrise: rawAfectos.sunrise ? (rawAfectos.sunrise[diaNombre] || 0) : 0,



                        grand: rawAfectos.grand ? (rawAfectos.grand[diaNombre] || 0) : 0



                    };



                });



                renderHorarioGrid(weekDates, sellers, normalizedAfectos, false);



                ['btnGuardarBorrador','btnPublicarHorario','btnDescargarHorario'].forEach(id => {



                    const el = document.getElementById(id);



                    if (el) el.style.display = 'block';



                });



                return true;



            });



        }



        return false;



    }).catch(err => {



        if (overlay) overlay.style.display = 'none';



        console.error('Error cargando borrador:', err);



        return false;



    });



};























