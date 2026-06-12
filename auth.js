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

if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

let currentUserData = JSON.parse(localStorage.getItem('powerline_current_user')) || null;

// Referencias a modales y botones
const authModal = document.getElementById('authModal');
const welcomeModal = document.getElementById('welcomeModal');
const tabLogin = document.getElementById('tabLogin');
const tabRegister = document.getElementById('tabRegister');
const formLogin = document.getElementById('formLogin');
const formRegister = document.getElementById('formRegister');
const loginError = document.getElementById('loginError');
const regError = document.getElementById('regError');

const manageNamesModal = document.getElementById('manageNamesModal');
const btnCloseManageNames = document.getElementById('btnCloseManageNames');
const manageMyName = document.getElementById('manageMyName');
const btnSaveMyName = document.getElementById('btnSaveMyName');
const manageCoworkersList = document.getElementById('manageCoworkersList');

// Control de Tabs
if (tabLogin && tabRegister) {
    tabLogin.addEventListener('click', (e) => {
        e.preventDefault();
        tabLogin.style.borderBottomColor = 'var(--primary)';
        tabLogin.style.color = 'white';
        tabRegister.style.borderBottomColor = 'transparent';
        tabRegister.style.color = '#9ca3af';
        formLogin.style.display = 'flex';
        formRegister.style.display = 'none';
        loginError.style.display = 'none';
    });

    tabRegister.addEventListener('click', (e) => {
        e.preventDefault();
        tabRegister.style.borderBottomColor = 'var(--primary)';
        tabRegister.style.color = 'white';
        tabLogin.style.borderBottomColor = 'transparent';
        tabLogin.style.color = '#9ca3af';
        formRegister.style.display = 'flex';
        formLogin.style.display = 'none';
        regError.style.display = 'none';
    });
}

// Lógica de Login
if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const emp = document.getElementById('loginEmp').value.trim();
        const btn = formLogin.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Conectando...';
        btn.disabled = true;
        
        try {
            firebase.database().ref('users/' + emp).once('value').then((snapshot) => {
                if (snapshot.exists()) {
                    const data = snapshot.val();
                    // Éxito
                    currentUserData = data;
                    localStorage.setItem('powerline_current_user', JSON.stringify(data));
                    authModal.style.display = 'none';
                    
                    // Si no hay lobby, se mostrará welcomeModal
                    if (!localStorage.getItem('powerline_current_lobby') && welcomeModal) {
                        welcomeModal.style.display = 'flex';
                    }
                    
                    if (typeof renderNameSelects === 'function') renderNameSelects();
                } else {
                    loginError.style.display = 'block';
                }
                btn.textContent = originalText;
                btn.disabled = false;
            }).catch(err => {
                btn.textContent = originalText;
                btn.disabled = false;
                alert("Error de conexión o permisos al verificar usuario: " + err.message);
            });
        } catch (error) {
            btn.textContent = originalText;
            btn.disabled = false;
            alert("Error crítico interno: " + error.message);
        }
    });
}

// Lógica de Registro
if (formRegister) {
    formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim().toUpperCase();
        const emp = document.getElementById('regEmp').value.trim();
        const btn = formRegister.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Registrando...';
        btn.disabled = true;
        
        try {
            firebase.database().ref('users/' + emp).once('value').then((snapshot) => {
                if (snapshot.exists()) {
                    regError.style.display = 'block';
                    btn.textContent = originalText;
                    btn.disabled = false;
                } else {
                    const newUser = {
                        employeeId: emp,
                        firstName: name,
                        coworkers: []
                    };
                    firebase.database().ref('users/' + emp).set(newUser).then(() => {
                        alert("¡Registro exitoso! Por favor inicia sesión con tu número de empleado.");
                        document.getElementById('loginEmp').value = emp;
                        btn.textContent = originalText;
                        btn.disabled = false;
                        if(tabLogin) tabLogin.click();
                    }).catch(err => {
                        btn.textContent = originalText;
                        btn.disabled = false;
                        alert("Ocurrió un error al intentar guardar en Firebase: " + err.message);
                    });
                }
            }).catch(err => {
                btn.textContent = originalText;
                btn.disabled = false;
                alert("Error de conexión o permisos al verificar usuario: " + err.message);
            });
        } catch (error) {
            btn.textContent = originalText;
            btn.disabled = false;
            alert("Error crítico interno: " + error.message);
        }
    });
}

// Inicialización de Auth Modal
window.addEventListener('load', () => {
    if (!currentUserData) {
        if (authModal) authModal.style.display = 'flex';
        if (welcomeModal) welcomeModal.style.display = 'none';
    } else {
        if (authModal) authModal.style.display = 'none';
        // El welcomeModal lo maneja app.js
    }
});

// Función para re-renderizar los selects en la tabla
function buildNameOptions(selectedValue) {
    if (!currentUserData) return `<option value="">-</option>`;
    let html = `<option value="">-</option>`;
    
    let myName = currentUserData.firstName.toUpperCase();
    html += `<option value="${myName}" ${selectedValue === myName ? 'selected' : ''}>${myName} (Tú)</option>`;
    
    if (currentUserData.coworkers && Array.isArray(currentUserData.coworkers)) {
        currentUserData.coworkers.forEach(cw => {
            let cwName = cw.toUpperCase();
            html += `<option value="${cwName}" ${selectedValue === cwName ? 'selected' : ''}>${cwName}</option>`;
        });
    }
    
    if (selectedValue && selectedValue !== myName && selectedValue !== '' && (!currentUserData.coworkers || !currentUserData.coworkers.includes(selectedValue))) {
        html += `<option value="${selectedValue}" selected>${selectedValue} (Heredado)</option>`;
    }
    
    html += `<option disabled>──────────</option>`;
    html += `<option value="__ADD__">➕ Agregar Coworker</option>`;
    html += `<option value="__MANAGE__">✏️ Administrar Nombres</option>`;
    
    return html;
}

function renderNameSelects() {
    if (typeof mainData === 'undefined') return; // Aún no carga
    const selects = document.querySelectorAll('.input-name');
    selects.forEach(sel => {
        const idx = sel.getAttribute('data-index');
        const val = mainData[idx].name;
        sel.innerHTML = buildNameOptions(val);
    });
}

// Lógica de Manejo de Coworkers y Nombres
function saveUserToFirebase() {
    if (currentUserData) {
        localStorage.setItem('powerline_current_user', JSON.stringify(currentUserData));
        firebase.database().ref('users/' + currentUserData.employeeId).set(currentUserData);
        renderNameSelects();
    }
}

function addCoworker(name) {
    name = name.trim().toUpperCase();
    if (!name) return;
    if (!currentUserData.coworkers) currentUserData.coworkers = [];
    if (!currentUserData.coworkers.includes(name) && name !== currentUserData.firstName) {
        currentUserData.coworkers.push(name);
        saveUserToFirebase();
    }
}

function removeCoworker(name) {
    if (!currentUserData.coworkers) return;
    currentUserData.coworkers = currentUserData.coworkers.filter(c => c !== name);
    saveUserToFirebase();
    renderManageCoworkersList();
}

function openManageNamesModal() {
    if (currentUserData) {
        manageMyName.value = currentUserData.firstName;
        renderManageCoworkersList();
        manageNamesModal.classList.remove('hidden');
    }
}

function renderManageCoworkersList() {
    manageCoworkersList.innerHTML = '';
    if (currentUserData && currentUserData.coworkers) {
        currentUserData.coworkers.forEach(cw => {
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.style.alignItems = 'center';
            li.style.padding = '0.5rem';
            li.style.background = '#374151';
            li.style.borderRadius = '6px';
            
            li.innerHTML = `
                <span style="color: white; font-weight: bold;">${cw}</span>
                <button class="btn btn-danger" style="padding: 0.2rem 0.5rem; font-size: 0.8rem;" onclick="removeCoworker('${cw}')">Borrar</button>
            `;
            manageCoworkersList.appendChild(li);
        });
    }
}

if (btnCloseManageNames) {
    btnCloseManageNames.addEventListener('click', () => {
        manageNamesModal.classList.add('hidden');
    });
}

if (btnSaveMyName) {
    btnSaveMyName.addEventListener('click', () => {
        const newName = manageMyName.value.trim().toUpperCase();
        if (newName && currentUserData) {
            currentUserData.firstName = newName;
            saveUserToFirebase();
            alert("Nombre actualizado exitosamente.");
        }
    });
}

const btnLogout = document.getElementById('btnLogout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        if(confirm("¿Estás seguro de que deseas cerrar sesión?")) {
            localStorage.removeItem('powerline_current_user');
            localStorage.removeItem('powerline_current_lobby');
            location.reload();
        }
    });
}
