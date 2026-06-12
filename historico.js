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

const lobbyBtns = document.querySelectorAll('.lobby-btn');
const historicoList = document.getElementById('historicoList');

let currentLobby = 'NIZUC';

const firebaseConfig = {
  apiKey: "AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48",
  authDomain: "powerline-mvg.firebaseapp.com",
  projectId: "powerline-mvg",
  storageBucket: "powerline-mvg.firebasestorage.app",
  messagingSenderId: "198261500020",
  appId: "1:198261500020:web:3d4086db3c54bf7fbc0921",
  databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

function loadHistory() {
    historicoList.innerHTML = '<p style="text-align:center; color:#9ca3af; padding: 2rem;">Cargando historial de la nube...</p>';
    
    db.ref('historico/' + currentLobby).once('value', (snapshot) => {
        const data = snapshot.val();
        historicoList.innerHTML = '';
        
        if (!data) {
            historicoList.innerHTML = '<p style="text-align:center; color:#9ca3af; padding: 2rem;">No hay días archivados para ' + currentLobby + ' todavía.</p>';
            return;
        }
        
        // Sort dates descending
        const dates = Object.keys(data).sort((a,b) => b.localeCompare(a));
        
        dates.forEach(date => {
            const card = document.createElement('div');
            card.className = 'date-card';
            
            // Count ventas
            const dayRows = data[date];
            let totalVentas = 0;
            if (Array.isArray(dayRows)) {
                dayRows.forEach(r => {
                    if(r && r.ventas) totalVentas += r.ventas;
                });
            }
            
            card.innerHTML = `
                <div>
                    <div class="date-title">📅 ${date}</div>
                    <div style="color: #9ca3af; margin-top: 0.5rem;">${totalVentas} Ventas Registradas</div>
                </div>
                <div>
                    <button class="btn btn-primary" style="padding: 0.5rem 1rem;">Abrir Interacción ➡️</button>
                </div>
            `;
            
            card.addEventListener('click', () => {
                localStorage.setItem('powerline_current_lobby', currentLobby);
                window.location.href = 'index.html?date=' + date;
            });
            
            historicoList.appendChild(card);
        });
    });
}

lobbyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        lobbyBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentLobby = e.target.getAttribute('data-lobby');
        loadHistory();
    });
});

// Init
loadHistory();
