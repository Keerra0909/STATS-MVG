// Identificar si estamos en Vendedores o Supervisores

const isVendedoresPage = window.location.pathname.includes('vendedores.html');



// Theme Logic

const btnToggleTheme = (document.getElementById('themeToggleBtn') || document.getElementById('btnToggleTheme'));

const themeText = document.getElementById('themeText');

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



// Adjust Sidebar Profile based on page

if (isVendedoresPage) {

    document.getElementById('sidebarAvatar').textContent = 'V';

    document.getElementById('sidebarUserName').textContent = 'Panel Público';

    document.getElementById('sidebarUserRole').textContent = 'VENDEDORES';

}



// Sidebar Navigation Logic

let currentDashboardView = 'podio';



function showView(viewId) {

    if (document.getElementById('viewPodio')) document.getElementById('viewPodio').classList.add('hidden');

    if (document.getElementById('viewResultados')) document.getElementById('viewResultados').classList.add('hidden');

    if (document.getElementById('viewVacaciones')) document.getElementById('viewVacaciones').classList.add('hidden');

    if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.add('hidden');

    if (document.getElementById('navFiltrosTiempo')) document.getElementById('navFiltrosTiempo').classList.add('hidden');

    

    // Deactivate all main nav links

    if (document.getElementById('navPodio')) document.getElementById('navPodio').classList.remove('active');

    if (document.getElementById('navResultados')) document.getElementById('navResultados').classList.remove('active');

    if (document.getElementById('navVacacionesMain')) document.getElementById('navVacacionesMain').classList.remove('active');

    

    if (viewId === 'podio') {

        currentDashboardView = 'podio';

        if (document.getElementById('viewPodio')) document.getElementById('viewPodio').classList.remove('hidden');

        if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.remove('hidden');

        if (document.getElementById('navFiltrosTiempo')) document.getElementById('navFiltrosTiempo').classList.remove('hidden');

        if (document.getElementById('navPodio')) document.getElementById('navPodio').classList.add('active');

    } else if (viewId === 'resultados') {

        currentDashboardView = 'resultados';

        if (document.getElementById('viewResultados')) document.getElementById('viewResultados').classList.remove('hidden');

        if (document.getElementById('commonFilters')) document.getElementById('commonFilters').classList.remove('hidden');

        if (document.getElementById('navFiltrosTiempo')) document.getElementById('navFiltrosTiempo').classList.remove('hidden');

        if (document.getElementById('navResultados')) document.getElementById('navResultados').classList.add('active');

    } else if (viewId === 'vacaciones') {

        if (document.getElementById('viewVacaciones')) document.getElementById('viewVacaciones').classList.remove('hidden');

        if (document.getElementById('navVacacionesMain')) document.getElementById('navVacacionesMain').classList.add('active');

        // Clear sublinks for dashboard

        document.querySelectorAll('.crm-nav-sublink[data-time]').forEach(el => el.classList.remove('active'));

    }

}



// Firebase Config

const firebaseConfig = {

    apiKey: "AIzaSyBzf_znz3q1cVKhHz7vyALo34lu37tbr48",

    authDomain: "powerline-mvg.firebaseapp.com",

    projectId: "powerline-mvg",

    storageBucket: "powerline-mvg.firebasestáorage.app",

    messagingSenderId: "198261500020",

    appId: "1:198261500020:web:3d4086db3c54bf7fbc0921",

    databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"

};



if (!firebase.apps.length) {

    firebase.initializeApp(firebaseConfig);

}

const db = firebase.database();



// State - Dashboard

let fullHistoryData = {}; 

let timeFilter = 'daily'; 

let lobbyFilter = 'ALL';  

let viewFilter = 'vendedores'; 

let tempDate = new Date();

let currentDate = tempDate.getFullYear() + '-' + String(tempDate.getMonth() + 1).padStart(2, '0') + '-' + String(tempDate.getDate()).padStart(2, '0');

let searchQuery = '';



// State - Vacaciones

let vacacionesData = {}; // key: unique id, value: { name, start, end, reason, status, timestamp }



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



// Initialization

datePicker.value = currentDate;

showView('podio'); // Default view



// Load Data

Promise.all([

    db.ref('historico').once('value'),

    db.ref('vacaciones').once('value')

]).then(([histSnap, vacSnap]) => {

    if (histSnap.exists()) fullHistoryData = histSnap.val();

    if (vacSnap.exists()) vacacionesData = vacSnap.val();

    

    loadingOverlay.style.display = 'none';

    renderDashboard();

    renderVacaciones();

}).catch(err => {

    console.error(err);

    alert("Error al cargar datos: " + err.message);

    loadingOverlay.style.display = 'none';

});



// Sidebar Filters Logic

window.setTimeFilter = function(time, element) {

    if (document.getElementById('viewVacaciones') && !document.getElementById('viewVacaciones').classList.contains('hidden')) {

        showView(currentDashboardView);

    }

    

    document.querySelectorAll('.crm-nav-sublink[data-time]').forEach(b => b.classList.remove('active'));

    element.classList.add('active');

    timeFilter = time;

    

    if (time === 'daily') {

        if (document.getElementById('btnExportReport')) document.getElementById('btnExportReport').classList.add('hidden');

    } else {

        if (document.getElementById('btnExportReport')) document.getElementById('btnExportReport').classList.remove('hidden');

    }

    

    if (timeFilter === 'monthly') {

        datePicker.type = 'month';

        datePicker.value = currentDate.substring(0, 7);

    } else if (timeFilter === 'annually') {

        datePicker.type = 'number';

        datePicker.value = currentDate.substring(0, 4);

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

    renderDashboard(); 

});



if (btnEditDailySheet) {

    btnEditDailySheet.addEventListener('click', () => {

        if (lobbyFilter === 'ALL' || timeFilter !== 'daily') return;

        localStorage.setItem('powerline_current_lobby', lobbyFilter);

        window.location.href = `index.html?date=${currentDate}`;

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

    else if (timeFilter === 'annually') {

        const prefix = currentDate.substring(0, 4); 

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

                        if (row.ventas > 1) aggregatedData[key].ads += (row.ventas - 1);

                    }

                }



                if (row.arpon && row.arpon.trim() !== '') {

                    const arponKey = viewFilter === 'vendedores' ? row.arpon.trim().toUpperCase() : (row.agency || 'S/A').trim().toUpperCase();

                    if (!aggregatedData[arponKey]) aggregatedData[arponKey] = { shots: 0, ventas: 0, ads: 0, arpon: 0 };

                    

                    if (row.arponVentas > 0) {

                        aggregatedData[arponKey].arpon += row.arponVentas;

                        if (row.arponVentas > 1) aggregatedData[arponKey].ads += (row.arponVentas - 1);

                    }

                }

            });

        });

    });



    let displayTitle = '';

    if (timeFilter === 'daily') displayTitle = `Resultados del ${currentDate}`;

    else if (timeFilter === 'monthly') displayTitle = `Resultados de ${currentDate.substring(0,7)}`;

    else if (timeFilter === 'annually') displayTitle = `Resultados Aúnuales de ${currentDate.substring(0,4)}`;

    else if (timeFilter === 'weekly') displayTitle = `Semana del ${validDates[0] || '?'} al ${validDates[validDates.length-1] || '?'}`;

    

    displayTitle += ` (${lobbyFilter})`;

    resultsTitle.textContent = displayTitle;

    

    const podioTitleDisplay = document.getElementById('podioTitleDisplay');

    if (podioTitleDisplay) podioTitleDisplay.textContent = `🏆 EL PODIO - ${lobbyFilter} (${timeFilter})`;



    let resultsArray = Object.keys(aggregatedData).map(k => {

        const d = aggregatedData[k];

        let cierre = 0;

        if (d.shots > 0) cierre = ((d.ventas + d.arpon) / d.shots) * 100;

        else if ((d.ventas + d.arpon) > 0) cierre = 100;

        return { name: k, ...d, cierre: cierre };

    });



    if (searchQuery) resultsArray = resultsArray.filter(r => r.name.toLowerCase().includes(searchQuery));



    resultsArray.sort((a, b) => {

        const totalA = a.ventas + a.arpon;

        const totalB = b.ventas + b.arpon;

        if (totalB !== totalA) return totalB - totalA;

        return b.cierre - a.cierre;

    });



    // btnEditDailySheet visibility (HIDE if Vendedores Page)

    if (btnEditDailySheet) {

        if (!isVendedoresPage && timeFilter === 'daily' && lobbyFilter !== 'ALL') {

            btnEditDailySheet.style.display = 'block';

        } else {

            btnEditDailySheet.style.display = 'none';

        }

    }



    if (podiumVentasList) podiumVentasList.innerHTML = '';

    let topVentas = resultsArray.filter(r => (r.ventas + r.arpon) > 0).slice(0, 3);

    if (topVentas.length === 0) {

        if (podiumVentasList) podiumVentasList.innerHTML = `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;"><span class="winner-name" style="font-size:1.1rem;">---</span><span class="winner-score" style="font-size:1.1rem;">---</span></div>`;

    } else {

        topVentas.forEach((v, idx) => {

            let icon = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : '🥉');

            if (podiumVentasList) podiumVentasList.innerHTML += `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;"><span class="winner-name" style="font-size:1.1rem;">${icon} ${v.name}</span><span class="winner-score" style="font-size:1.1rem;">${v.ventas + v.arpon}</span></div>`;

        });

    }



    if (podiumCierreList) podiumCierreList.innerHTML = '';

    let eligibleForCierre = resultsArray.filter(r => r.shots >= 3 && (r.ventas + r.arpon) > 0);

    if (eligibleForCierre.length === 0) eligibleForCierre = resultsArray.filter(r => (r.ventas + r.arpon) > 0);

    

    if (eligibleForCierre.length > 0) {

        eligibleForCierre.sort((a, b) => b.cierre - a.cierre);

        let topCierre = eligibleForCierre.slice(0, 3);

        topCierre.forEach((v, idx) => {

            let icon = idx === 0 ? '💎' : (idx === 1 ? '✨' : '⭐');

            if (podiumCierreList) podiumCierreList.innerHTML += `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;"><span class="winner-name" style="font-size:1.1rem; color: #8b5cf6;">${icon} ${v.name}</span><span class="winner-score" style="font-size:1.1rem;">${v.cierre.toFixed(1)}%</span></div>`;

        });

    } else {

        if (podiumCierreList) podiumCierreList.innerHTML = `<div style="display: flex; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 0.3rem;"><span class="winner-name" style="font-size:1.1rem; color: #8b5cf6;">---</span><span class="winner-score" style="font-size:1.1rem;">---</span></div>`;

    }



    dashTbody.innerHTML = '';

    

    if (resultsArray.length === 0) {

        dashTbody.innerHTML = `<tr><td colspan="6" style="padding: 3rem; color: #9ca3af; text-align: center;">No se encontraron resultados para los filtros seleccionados.</td></tr>`;

        return;

    }



    let tShots = 0, tVentas = 0, tAds = 0, tArpon = 0;

    resultsArray.forEach(r => { tShots += r.shots; tVentas += r.ventas; tAds += r.ads; tArpon += r.arpon; });

    let tCierre = tShots > 0 ? (((tVentas + tArpon) / tShots) * 100).toFixed(1) : (tVentas+tArpon > 0 ? 100 : 0).toFixed(1);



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



// ==========================================

// VACATION MODULE LOGIC

// ==========================================



const btnSolicitarVacaciones = document.getElementById('btnSolicitarVacaciones');

const vacationModal = document.getElementById('vacationModal');

const btnSaveVacation = document.getElementById('btnSaveVacation');



if (btnSolicitarVacaciones) {

    btnSolicitarVacaciones.addEventListener('click', () => {

        vacationModal.style.display = 'flex';

    });

}



if (btnSaveVacation) {

    btnSaveVacation.addEventListener('click', () => {

        const name = document.getElementById('vacName').value.trim();

        const start = document.getElementById('vacStart').value;

        const end = document.getElementById('vacEnd').value;

        const reason = document.getElementById('vacReason').value.trim();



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

                const startStr = r.start.split('-')[2] + '/' + r.start.split('-')[1];

                const endStr = r.end.split('-')[2] + '/' + r.end.split('-')[1];

                const statusClass = r.status.toLowerCase(); // 'pendiente', 'aprobada', 'rechazada'

                

                bodyHtml += `

                    <div class="vacation-requestá ${statusClass}">

                        <div class="vr-header">

                            <span class="vr-name">${r.name}</span>

                            <span class="vr-status ${statusClass}">${r.status}</span>

                        </div>

                        <div class="vr-dates">

                            📅 ${startStr} - ${endStr}

                        </div>

                    </div>

                `;

            });

        }



        const card = document.createElement('div');

        card.className = 'month-card';

        card.innerHTML = `

            <div class="month-card-header">

                <h3 class="month-card-title">${monthName}</h3>

                <div class="month-badge" style="${reqs.length > 0 ? 'background: #f8fafc;' : 'background: #4b5563;'}">${reqs.length}</div>

            </div>

            <div class="month-card-body">

                ${bodyHtml}

            </div>

        `;

        yearGrid.appendChild(card);

    });

}

// ==========================================

// ADVANCED REPORT GENERATOR

// ==========================================

window.generateAdvancedReport = function() {

    if (timeFilter === 'daily') return; // Diario doesn't need advanced report



    const container = document.getElementById('advancedReportContainer');

    container.innerHTML = '<h3 style="color: black;">Generando reporte, por favor espera...</h3>';

    

    // 1. Determine sub-periods based on timeFilter

    let subPeriods = [];

    let validDates = getDatesInRange();

    

    if (timeFilter === 'weekly') {

        // Sub-periods are the 7 days of the week

        validDates.forEach(date => {

            subPeriods.push({ id: date, label: date.split('-').reverse().join('/') });

        });

    } else if (timeFilter === 'monthly') {

        // Group by weeks

        // Grouping logic: divide the dates of the month into weeks (e.g. week 1, week 2)

        // A simple way: chunk the month into 7-day blocks, or just dynamically create weeks based on Monday-Sunday

        let currentWeek = [];

        validDates.forEach(date => {

            const d = new Date(date + "T00:00:00");

            currentWeek.push(date);

            if (d.getDay() === 0 || date === validDates[validDates.length - 1]) { // Sunday or last day of month

                const start = currentWeek[0].split('-')[2];

                const end = currentWeek[currentWeek.length - 1].split('-')[2];

                subPeriods.push({ id: \W_\_\\, label: \DEL \ AL \\, dates: [...currentWeek] });

                currentWeek = [];

            }

        });

    } else if (timeFilter === 'annually') {

        // Group by months

        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

        for (let i = 1; i <= 12; i++) {

            const monthStr = String(i).padStart(2, '0');

            const monthDates = validDates.filter(d => d.split('-')[1] === monthStr);

            if (monthDates.length > 0) {

                subPeriods.push({ id: \M_\\, label: months[i-1], dates: monthDates });

            }

        }

    }



    // 2. Aggregate Data per Vendor per Sub-Period

    const lobbiesToSearch = lobbyFilter === 'ALL' ? Object.keys(fullHistoryData) : [lobbyFilter];

    const vendorData = {}; // { vendorName: { subPeriodId: { shots, ventas }, totalShots, totalVentas } }



    lobbiesToSearch.forEach(lobby => {

        if (!fullHistoryData[lobby]) return;

        

        validDates.forEach(date => {

            if (!fullHistoryData[lobby][date]) return;

            const rows = fullHistoryData[lobby][date];

            if (!Array.isArray(rows)) return;



            // Find which subPeriod this date belongs to

            let subId = date;

            if (timeFilter === 'monthly') {

                const sp = subPeriods.find(s => s.dates.includes(date));

                if (sp) subId = sp.id;

            } else if (timeFilter === 'annually') {

                const sp = subPeriods.find(s => s.dates.includes(date));

                if (sp) subId = sp.id;

            }



            rows.forEach(row => {

                if (row.isSummary) return;

                const name = row.vendedor.toUpperCase();

                if (!vendorData[name]) vendorData[name] = { totalShots: 0, totalVentas: 0 };

                if (!vendorData[name][subId]) vendorData[name][subId] = { shots: 0, ventas: 0 };

                

                vendorData[name][subId].shots += (parseInt(row.shots) || 0);

                vendorData[name][subId].ventas += (parseInt(row.ventas) || 0);

                vendorData[name].totalShots += (parseInt(row.shots) || 0);

                vendorData[name].totalVentas += (parseInt(row.ventas) || 0);

            });

        });

    });



    // 3. Sort vendors (e.g. by Total Ventas descending)

    const sortedVendors = Object.keys(vendorData).sort((a, b) => vendorData[b].totalVentas - vendorData[a].totalVentas);



    // 4. Build HTML Table

    let tableHtml = \<table style="border-collapse: collapse; width: max-content; font-family: Arial, sans-serif; font-size: 12px; border: 2px solid black;">\;

    

    // Header Row 1 (Sub-periods)

    tableHtml += \<tr style="background-color: #0070c0; color: white; text-align: center; font-weight: bold;">\;

    tableHtml += \<th rowspan="2" style="border: 1px solid black; padding: 8px; min-width: 150px;">\</th>\;

    

    subPeriods.forEach(sp => {

        tableHtml += \<th colspan="2" style="border: 1px solid black; padding: 8px;">\</th>\;

    });

    tableHtml += \<th rowspan="2" style="border: 1px solid black; padding: 8px;">SHOTS</th>\;

    tableHtml += \<th rowspan="2" style="border: 1px solid black; padding: 8px;">VENTAS</th>\;

    tableHtml += \<th rowspan="2" style="border: 1px solid black; padding: 8px;">% CIERRE</th>\;

    tableHtml += \</tr>\;



    // Header Row 2 (Shots / Ventas)

    tableHtml += \<tr style="background-color: #00b0f0; color: white; text-align: center; font-weight: bold;">\;

    subPeriods.forEach(sp => {

        tableHtml += \<th style="border: 1px solid black; padding: 4px 8px;">SHOTS</th>\;

        tableHtml += \<th style="border: 1px solid black; padding: 4px 8px;">VENTAS</th>\;

    });

    tableHtml += \</tr>\;



    // Data Rows

    let grandTotalShots = 0;

    let grandTotalVentas = 0;

    let subTotals = {};

    subPeriods.forEach(sp => subTotals[sp.id] = { shots: 0, ventas: 0 });



    sortedVendors.forEach((v, index) => {

        const d = vendorData[v];

        const rowBg = index % 2 === 0 ? '#eaebf2' : '#d4d5e3';

        

        tableHtml += \<tr style="background-color: \; text-align: center;">\;

        tableHtml += \<td style="border: 1px solid black; padding: 4px 8px; text-align: left; font-weight: bold;">\</td>\;

        

        subPeriods.forEach(sp => {

            const spData = d[sp.id] || { shots: 0, ventas: 0 };

            tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

            tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

            

            subTotals[sp.id].shots += spData.shots;

            subTotals[sp.id].ventas += spData.ventas;

        });



        tableHtml += \<td style="border: 1px solid black; padding: 4px 8px; font-weight: bold;">\</td>\;

        tableHtml += \<td style="border: 1px solid black; padding: 4px 8px; font-weight: bold;">\</td>\;

        

        const pct = d.totalShots > 0 ? ((d.totalVentas / d.totalShots) * 100).toFixed(2) + '%' : '0.00%';

        tableHtml += \<td style="border: 1px solid black; padding: 4px 8px; font-weight: bold;">\</td>\;

        tableHtml += \</tr>\;

        

        grandTotalShots += d.totalShots;

        grandTotalVentas += d.totalVentas;

    });



    // Totals Row

    tableHtml += \<tr style="background-color: white; text-align: center; font-weight: bold;">\;

    tableHtml += \<td style="border: 1px solid black; padding: 4px 8px; text-align: left;">TOTALES</td>\;

    subPeriods.forEach(sp => {

        tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

        tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

    });

    tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

    tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

    

    const grandPct = grandTotalShots > 0 ? ((grandTotalVentas / grandTotalShots) * 100).toFixed(2) + '%' : '0.00%';

    tableHtml += \<td style="border: 1px solid black; padding: 4px 8px;">\</td>\;

    tableHtml += \</tr>\;

    

    tableHtml += \</table>\;

    

    // Header Info

    const reportTitle = \<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; font-family: Arial;">

        <div>

            <h2 style="margin: 0; color: #0070c0;">POWERLINE MVG</h2>

            <h3 style="margin: 5px 0 0 0; color: #333;">Reporte \ - \</h3>

        </div>

        <div style="text-align: right;">

            <p style="margin: 0; font-weight: bold; font-size: 24px;">\</p>

            <p style="margin: 0; color: #666;">Ventas Totales</p>

        </div>

    </div>\;



    container.innerHTML = \<div style="background: white; padding: 30px; border-radius: 8px; display: inline-block;">\\</div>\;



    // 5. Render to Canvas

    setTimeout(() => {

        html2canvas(container.children[0], { scale: 2, backgroundColor: '#ffffff' }).then(canvas => {

            const link = document.createElement('a');

            link.download = \Reporte_\_\.png\;

            link.href = canvas.toDataURL("image/png");

            link.click();

            container.innerHTML = ''; // Cleanup

        }).catch(err => {

            console.error("Error generating report:", err);

            alert("Hubo un error al generar el reporte.");

            container.innerHTML = '';

        });

    }, 500);

};

