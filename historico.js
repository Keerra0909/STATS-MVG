// Theme Logic
const themeToggleBtn = document.getElementById('themeToggleBtn');
let currentTheme = localStorage.getItem('powerline_theme') || 'dark';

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

// Firebase Config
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

// State
let fullHistoryData = {}; // { LOBBY: { 'YYYY-MM-DD': [ rows ] } }
let timeFilter = 'daily'; // daily, weekly, monthly
let lobbyFilter = 'ALL';  // ALL, NIZUC, SUNRISE, THE GRAND
let viewFilter = 'vendedores'; // vendedores, agencias
let currentDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
let searchQuery = '';

// DOM Elements
const datePicker = document.getElementById('datePicker');
const searchInput = document.getElementById('searchInput');
const resultsTitle = document.getElementById('resultsTitle');
const dashTbody = document.getElementById('dashTbody');
const colNameHeader = document.getElementById('colNameHeader');
const loadingOverlay = document.getElementById('loadingOverlay');

const podiumVentasList = document.getElementById('podiumVentasList');
const podiumCierreList = document.getElementById('podiumCierreList');
const btnEditDailySheet = document.getElementById('btnEditDailySheet');

if (btnEditDailySheet) {
    btnEditDailySheet.addEventListener('click', () => {
        if (lobbyFilter === 'ALL' || timeFilter !== 'daily') return;
        localStorage.setItem('powerline_current_lobby', lobbyFilter);
        window.location.href = `index.html?date=${currentDate}`;
    });
}

// Initialize State
datePicker.value = currentDate;

// Load Data
db.ref('historico').once('value').then((snapshot) => {
    if (snapshot.exists()) {
        fullHistoryData = snapshot.val();
    }
    loadingOverlay.style.display = 'none';
    renderDashboard();
}).catch(err => {
    console.error(err);
    alert("Error al cargar el historial: " + err.message);
    loadingOverlay.style.display = 'none';
});

// Event Listeners
document.querySelectorAll('#timeFilters .filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('#timeFilters .filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        timeFilter = e.target.getAttribute('data-time');
        
        // Change datePicker type if needed
        if (timeFilter === 'monthly') {
            datePicker.type = 'month';
            datePicker.value = currentDate.substring(0, 7);
        } else {
            datePicker.type = 'date';
            datePicker.value = currentDate;
        }
        
        renderDashboard();
    });
});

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
        colNameHeader.textContent = viewFilter === 'vendedores' ? '🧑‍💼 VENDEDOR' : '🏢 AGENCIA';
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
    renderDashboard(); // Quick re-render
});

// Utilities
function getDatesInRange() {
    if (timeFilter === 'daily') {
        return [currentDate];
    } 
    else if (timeFilter === 'monthly') {
        const prefix = currentDate.substring(0, 7); // YYYY-MM
        const dates = [];
        // Extract all dates from fullHistoryData that start with this prefix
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
        // Monday to Sunday of the selected date
        const d = new Date(currentDate + "T00:00:00"); // local timezone force
        const day = d.getDay() || 7; // 1-7 (Mon-Sun)
        d.setDate(d.getDate() - day + 1); // Monday
        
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

function renderDashboard() {
    const validDates = getDatesInRange();
    const lobbiesToSearch = lobbyFilter === 'ALL' ? Object.keys(fullHistoryData) : [lobbyFilter];
    
    // Process Data
    const aggregatedData = {}; // key: name/agency, value: { shots, ventas, ads, arpon }

    lobbiesToSearch.forEach(lobby => {
        if (!fullHistoryData[lobby]) return;
        
        validDates.forEach(date => {
            if (!fullHistoryData[lobby][date]) return;
            const rows = fullHistoryData[lobby][date];
            
            if (!Array.isArray(rows)) return;

            rows.forEach(row => {
                if (!row) return;

                // Process Principal Seller
                if (row.name && row.name.trim() !== '') {
                    const key = viewFilter === 'vendedores' ? row.name.trim().toUpperCase() : (row.agency || 'S/A').trim().toUpperCase();
                    if (!aggregatedData[key]) aggregatedData[key] = { shots: 0, ventas: 0, ads: 0, arpon: 0 };
                    
                    const isFreeShot = (row.agency === 'FREE SHOT' || row.agency === 'BENEFICIARIO' || row.agency === 'TO EU');
                    const isSalto = (row.agency === 'SALTO');
                    const hasSale = (row.ventas > 0 || row.arponVentas > 0);
                    const countsAsShot = (!isFreeShot && !isSalto) || (isFreeShot && hasSale);

                    if (countsAsShot) {
                        let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;
                        if (row.rooms && row.rooms.length === 1 && row.rooms[0].trim() === '') multiplier = 1;
                        aggregatedData[key].shots += multiplier;
                    }

                    if (row.ventas > 0) {
                        aggregatedData[key].ventas += row.ventas;
                        if (row.ventas > 1) {
                            aggregatedData[key].ads += (row.ventas - 1);
                        }
                    }
                }

                // Process Arpon Seller (Treat as a separate entry if grouping by seller)
                if (row.arpon && row.arpon.trim() !== '') {
                    const arponKey = viewFilter === 'vendedores' ? row.arpon.trim().toUpperCase() : (row.agency || 'S/A').trim().toUpperCase();
                    if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0 };
                    
                    if (row.arponVentas > 0) {
                        aggregatedData[arponKey].arpon += row.arponVentas; // Arpon logic: they get arpon points
                        if (row.arponVentas > 1) {
                            aggregatedData[arponKey].ads += (row.arponVentas - 1);
                        }
                    }
                }
            });
        });
    });

    // Update Title
    let displayTitle = '';
    if (timeFilter === 'daily') displayTitle = `Resultados del ${currentDate}`;
    else if (timeFilter === 'monthly') displayTitle = `Resultados de ${currentDate.substring(0,7)}`;
    else if (timeFilter === 'weekly') displayTitle = `Semana del ${validDates[0]} al ${validDates[6]}`;
    
    displayTitle += ` (${lobbyFilter})`;
    resultsTitle.textContent = displayTitle;

    // Build Array for sorting and filtering
    let resultsArray = Object.keys(aggregatedData).map(k => {
        const d = aggregatedData[k];
        let cierre = 0;
        if (d.shots > 0) {
            cierre = ((d.ventas + d.arpon) / d.shots) * 100;
        } else if ((d.ventas + d.arpon) > 0) {
            cierre = 100; // Has sales but 0 shots (Free shot)
        }
        return { name: k, ...d, cierre: cierre };
    });

    // Filter by Search Query
    if (searchQuery) {
        resultsArray = resultsArray.filter(r => r.name.toLowerCase().includes(searchQuery));
    }

    // Sort by Ventas+Arpon descending, then Cierre
    resultsArray.sort((a, b) => {
        const totalA = a.ventas + a.arpon;
        const totalB = b.ventas + b.arpon;
        if (totalB !== totalA) return totalB - totalA;
        return b.cierre - a.cierre;
    });

    // btnEditDailySheet visibility
    if (btnEditDailySheet) {
        if (timeFilter === 'daily' && lobbyFilter !== 'ALL') {
            btnEditDailySheet.style.display = 'block';
        } else {
            btnEditDailySheet.style.display = 'none';
        }
    }

    // Calculate Podium Top 3 Ventas
    if (podiumVentasList) podiumVentasList.innerHTML = '';
    let topVentas = resultsArray.filter(r => (r.ventas + r.arpon) > 0).slice(0, 3);
    if (topVentas.length === 0) {
        if (podiumVentasList) podiumVentasList.innerHTML = `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;"><span class="winner-name" style="font-size:1.1rem;">---</span><span class="winner-score" style="font-size:1.1rem;">---</span></div>`;
    } else {
        topVentas.forEach((v, idx) => {
            let icon = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : '🥉');
            if (podiumVentasList) podiumVentasList.innerHTML += `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;">
                <span class="winner-name" style="font-size:1.1rem;">${icon} ${v.name}</span>
                <span class="winner-score" style="font-size:1.1rem;">${v.ventas + v.arpon}</span>
            </div>`;
        });
    }

    // Top 3 Cierre
    if (podiumCierreList) podiumCierreList.innerHTML = '';
    let eligibleForCierre = resultsArray.filter(r => r.shots >= 3 && (r.ventas + r.arpon) > 0);
    if (eligibleForCierre.length === 0) eligibleForCierre = resultsArray.filter(r => (r.ventas + r.arpon) > 0);
    
    if (eligibleForCierre.length > 0) {
        eligibleForCierre.sort((a, b) => b.cierre - a.cierre);
        let topCierre = eligibleForCierre.slice(0, 3);
        topCierre.forEach((v, idx) => {
            let icon = idx === 0 ? '💎' : (idx === 1 ? '✨' : '⭐');
            if (podiumCierreList) podiumCierreList.innerHTML += `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;">
                <span class="winner-name" style="font-size:1.1rem; color: #8b5cf6;">${icon} ${v.name}</span>
                <span class="winner-score" style="font-size:1.1rem;">${v.cierre.toFixed(1)}%</span>
            </div>`;
        });
    } else {
        if (podiumCierreList) podiumCierreList.innerHTML = `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;"><span class="winner-name" style="font-size:1.1rem; color: #8b5cf6;">---</span><span class="winner-score" style="font-size:1.1rem;">---</span></div>`;
    }

    // Render Table
    dashTbody.innerHTML = '';
    
    if (resultsArray.length === 0) {
        dashTbody.innerHTML = `<tr><td colspan="6" style="padding: 3rem; color: #9ca3af;">No se encontraron resultados para los filtros seleccionados.</td></tr>`;
        return;
    }

    // Calculate Totals Row
    let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0;
    resultsArray.forEach(r => {
        tShots += r.shots;
        tVentas += r.ventas;
        tAds += r.ads;
        tArpon += r.arpon;
    });
    let tCierre = tShots > 0 ? (((tVentas + tArpon) / tShots) * 100).toFixed(1) : (tVentas+tArpon > 0 ? 100 : 0).toFixed(1);

    // Append Totals Row first
    const totalsTr = document.createElement('tr');
    totalsTr.style.background = 'rgba(59, 130, 246, 0.1)';
    totalsTr.style.borderBottom = '2px solid var(--primary)';
    totalsTr.innerHTML = `
        <td class="col-name" style="color: white; font-weight: 800;">📊 TOTALES</td>
        <td style="color: white; font-weight: 800;">${tShots}</td>
        <td style="color: white; font-weight: 800;">${tVentas}</td>
        <td style="color: #f59e0b; font-weight: 800;">${tAds}</td>
        <td style="color: #ef4444; font-weight: 800;">${tArpon}</td>
        <td style="color: #10b981; font-weight: 800;">${tCierre}%</td>
    `;
    dashTbody.appendChild(totalsTr);

    // Append All Rows
    resultsArray.forEach(r => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="col-name">${r.name}</td>
            <td>${r.shots}</td>
            <td>${r.ventas}</td>
            <td style="color: #f59e0b;">${r.ads > 0 ? r.ads : '-'}</td>
            <td style="color: #ef4444;">${r.arpon > 0 ? r.arpon : '-'}</td>
            <td style="color: #10b981;">${r.cierre.toFixed(1)}%</td>
        `;
        dashTbody.appendChild(tr);
    });
}
