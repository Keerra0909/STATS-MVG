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

    const tabs = document.querySelectorAll('.pet-tab, .pill-tab');

    tabs.forEach(t => t.classList.remove('active'));

    if (window.event && window.event.target) window.event.target.classList.add('active');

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

            : '<span style="background:rgba(255, 255, 255, 0.1); color:#cbd5e1; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;"><i class="fa-solid fa-umbrella-beach"></i> Día Libre</span>';

            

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

    const tabs = document.querySelectorAll('.pet-tab, .pill-tab');

    tabs.forEach(t => t.classList.remove('active'));

    if (window.event && window.event.target) window.event.target.classList.add('active');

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

            <td style="white-space: nowrap; text-align: right;">

                ${!isResolved ? `

                    <div class="action-btn-group">

                        <button class="action-btn-sm edit" onclick="editPeticion('${req.id}')" title="Editar"><i class="fa-solid fa-pen"></i> Editar</button>

                        <button class="action-btn-sm approve" onclick="aproveReq('${req.id}')" title="Aprobar"><i class="fa-solid fa-check"></i> Aprobar</button>

                        <button class="action-btn-sm delete" onclick="rejectReq('${req.id}')" title="Rechazar"><i class="fa-solid fa-xmark"></i> Rechazar</button>

                        <button class="action-btn-sm delete" onclick="deleteReq('${req.id}')" title="Borrar"><i class="fa-solid fa-trash"></i> Borrar</button>

                    </div>

                ` : `

                    <div class="action-btn-group">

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

            let usersArr = Object.entries(usersObj).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '' && u.active !== false);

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

