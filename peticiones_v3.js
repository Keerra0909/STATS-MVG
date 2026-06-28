/**
 * peticiones.js
 * Unified Requests (Peticiones) System
 * Replaces old Vacaciones and Estancias logic.
 */
var db = firebase.database();

// CALENDAR LOGIC (For Vendedores)
let petCurrentDate = new Date();
let currentMonth = petCurrentDate.getMonth();
let currentYear = petCurrentDate.getFullYear();
let selectedDatesSet = new Set();
let peticionesList = [];
let currentTabVendedor = 'activas';
let currentTabSupervisor = 'activas';
let editingPeticionId = null;

function formatDates(dates) {
    if (!dates) return '';
    return dates.map(d => {
        const parts = d.split('-');
        if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
        return d;
    }).join(', ');
}

const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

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
    
    if (selectedDatesSet.size === 0) {
        alert('Por favor selecciona al menos un día en el calendario.');
        return;
    }

    const datesArr = Array.from(selectedDatesSet).sort();
    
    const payload = {
        type: type, // 'dia_libre' o 'vacaciones'
        dates: datesArr,
        comment: comment,
        timestamp: Date.now()
    };

    if (window.loadingOverlay) window.loadingOverlay.style.display = 'flex';
    
    if (editingPeticionId) {
        db.ref('peticiones/' + editingPeticionId).update(payload).then(() => {
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            alert('Petición actualizada correctamente.');
            document.getElementById('reqComment').value = '';
            selectedDatesSet.clear();
            editingPeticionId = null;
            renderCalendar();
            updateDatesInput();
            const btnSpan = document.querySelector('.btn-primary span');
            if (btnSpan) btnSpan.textContent = 'Solicitar Petición';
            if (typeof isVendedoresPage !== 'undefined' && !isVendedoresPage) {
                const vView = document.getElementById('peticionesVendedorView');
                if (vView) vView.style.display = 'none';
            }
        }).catch(err => {
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            alert('Error al actualizar: ' + err.message);
        });
    } else {
        payload.name = window.currentUser;
        payload.uid = window.currentUserUid;
        payload.status = 'PENDIENTE';
        
        db.ref('peticiones').push(payload).then(() => {
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            alert('Petición enviada correctamente.');
            
            document.getElementById('reqComment').value = '';
            selectedDatesSet.clear();
            updateDatesInput();
            renderCalendar();
        }).catch(err => {
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            alert('Error al enviar: ' + err.message);
        });
    }
};

window.editPeticion = function(id) {
    const req = peticionesList.find(r => r.id === id);
    if (!req) return;
    
    editingPeticionId = id;
    const title = document.getElementById('manualModalTitle');
    if (title) title.innerHTML = '&#x1F4DD; Editar Petici�n';

    const sel = document.getElementById('manVendedor');
    if (sel) sel.innerHTML = '<option value="">Cargando vendedores...</option>';
    
    const mod = document.getElementById('manualModal');
    if (mod) mod.style.display = 'flex';
    
    const manType = document.getElementById('manType');
    if (manType) manType.value = req.type || 'dia_libre';
    const manDateStart = document.getElementById('manDateStart');
    const manDateEnd = document.getElementById('manDateEnd');
    if (manDateStart) manDateStart.value = '';
    if (manDateEnd) manDateEnd.value = '';
    const manReason = document.getElementById('manReason');
    if (manReason) manReason.value = req.reason || req.comment || '';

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
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Filter for current user
    let myReqs = peticionesList.filter(r => {
        if (r.uid && window.currentUserUid) {
            return r.uid === window.currentUserUid;
        }
        if (r.name && window.currentUser) {
            const rName = r.name.toUpperCase();
            const cName = window.currentUser.toUpperCase();
            return rName === cName || rName.startsWith(cName + ' ');
        }
        return false;
    });
    
    // Filter active/archived
    myReqs = myReqs.filter(r => {
        // A request is "archived" if all its dates are in the past
        const allDatesPast = r.dates.every(d => d < todayStr);
        if (currentTabVendedor === 'activas') {
            return !allDatesPast;
        } else {
            return allDatesPast;
        }
    });

    if (myReqs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #9ca3af; padding: 2rem;">No hay peticiones ${currentTabVendedor}</td></tr>`;
        return;
    }

    myReqs.forEach(req => {
        const typeStr = req.type === 'dia_libre' ? 'Día Libre' : 'Vacaciones';
        const typeBadge = req.type === 'dia_libre' ? 'badge-type-dl' : 'badge-type-vac';
        const typeIcon = req.type === 'dia_libre' ? 'fa-mug-hot' : 'fa-umbrella-beach';
        
        let statusBadge = 'badge-pending';
        let statusIcon = 'fa-hourglass-half';
        if (req.status === 'APROBADA') { statusBadge = 'badge-approved'; statusIcon = 'fa-check'; }
        if (req.status === 'RECHAZADA') { statusBadge = 'badge-rejected'; statusIcon = 'fa-xmark'; }
        
        const reqDate = new Date(req.timestamp).toLocaleDateString('es-MX', {day: '2-digit', month: 'short', year: 'numeric'});
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${reqDate}</td>
            <td><span class="badge ${typeBadge}"><i class="fa-solid ${typeIcon}"></i> ${typeStr}</span></td>
            <td><strong>${req.dates.join(', ')}</strong></td>
            <td>${req.reason || req.comment || '-'}</td>
            <td><span class="badge ${statusBadge}"><i class="fa-solid ${statusIcon}"></i> ${req.status}</span></td>
            <td>
                ${req.status === 'PENDIENTE' ? `
                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary" title="Editar" style="padding: 0.3rem 0.6rem; font-size: 0.8rem; background: #3b82f6; border: none;" onclick="editPeticion('${req.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-danger" title="Eliminar" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onclick="deleteReq('${req.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                ` : '-'}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

window.deleteReq = function(id) {
    if (confirm('¿Estás seguro de cancelar esta petición?')) {
        db.ref('peticiones/' + id).remove();
    }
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
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    let reqs = peticionesList.filter(r => {
        const allDatesPast = r.dates.every(d => d < todayStr);
        if (currentTabSupervisor === 'activas') {
            return !allDatesPast;
        } else {
            return allDatesPast;
        }
    });

    if (reqs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #9ca3af; padding: 2rem;">No hay peticiones ${currentTabSupervisor}</td></tr>`;
        return;
    }

    reqs.forEach(req => {
        const typeStr = req.type === 'dia_libre' ? 'Día Libre' : 'Vacaciones';
        const typeBadge = req.type === 'dia_libre' ? 'badge-type-dl' : 'badge-type-vac';
        const typeIcon = req.type === 'dia_libre' ? 'fa-mug-hot' : 'fa-umbrella-beach';
        
        let statusBadge = 'badge-pending';
        let statusIcon = 'fa-hourglass-half';
        if (req.status === 'APROBADA') { statusBadge = 'badge-approved'; statusIcon = 'fa-check'; }
        if (req.status === 'RECHAZADA') { statusBadge = 'badge-rejected'; statusIcon = 'fa-xmark'; }
        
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
                <div class="rep-info">
                    <div class="rep-avatar" style="background: #3b82f6;">${init}</div>
                    <strong>${reqName}</strong>
                </div>
            </td>
            <td><span class="badge ${typeBadge}"><i class="fa-solid ${typeIcon}"></i> ${typeStr}</span></td>
            <td><strong>${formatDates(req.dates)}</strong></td>
            <td>${req.reason || req.comment || '-'}</td>
            <td><span style="color:var(--text-muted); font-size: 0.85rem;">${reqDate}</span></td>
            <td><span class="badge ${statusBadge}"><i class="fa-solid ${statusIcon}"></i> ${req.status}</span></td>
            <td>
                ${!isResolved ? `
                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                        <button class="btn btn-primary" title="Editar" style="padding: 0.3rem 0.6rem; font-size: 0.85rem; background: #3b82f6; border: none;" onclick="editPeticion('${req.id}')"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-primary" title="Aprobar" style="padding: 0.3rem 0.6rem; font-size: 0.85rem; background: #10b981; border: none;" onclick="aproveReq('${req.id}')"><i class="fa-solid fa-check"></i></button>
                        <button class="btn btn-danger" title="Rechazar" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="rejectReq('${req.id}')"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                ` : `
                    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                        <button class="btn btn-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" onclick="revertReq('${req.id}')"><i class="fa-solid fa-rotate-left"></i> Revertir</button>
                        <button class="btn btn-primary" title="Editar" style="padding: 0.3rem 0.6rem; font-size: 0.85rem; background: #3b82f6; border: none;" onclick="editPeticion('${req.id}')"><i class="fa-solid fa-pen"></i> Editar</button>
                    </div>
                `}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

window.aproveReq = function(id, skipConfirm = false) {
    if (skipConfirm || confirm('¿Estás seguro de aprobar esta petición? Se registrarán las fechas como excepciones en el horario de este vendedor.')) {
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
    }
};

window.rejectReq = function(id) {
    if (confirm('¿Estás seguro de rechazar esta petición?')) {
        db.ref('peticiones/' + id).update({ status: 'RECHAZADA' });
    }
};

window.revertReq = function(id) {
    if (confirm('¿Revertir a estado PENDIENTE?')) {
        db.ref('peticiones/' + id).update({ status: 'PENDIENTE' });
    }
};

window.toggleAllSupervisorChecks = function(source) {
    const checkboxes = document.querySelectorAll('.pet-check');
    checkboxes.forEach(cb => cb.checked = source.checked);
};

window.approveSelectedRequests = function() {
    const checked = document.querySelectorAll('.pet-check:checked');
    if (checked.length === 0) {
        alert('Selecciona al menos una petición.');
        return;
    }
    if (confirm(`¿Aprobar ${checked.length} peticiones seleccionadas?`)) {
        checked.forEach(cb => {
            window.aproveReq(cb.value, true); // pass true to skip individual confirms if implemented, but for now we can just use the existing function or bypass confirm.
        });
    }
};

window.rejectSelectedRequests = function() {
    const checked = document.querySelectorAll('.pet-check:checked');
    if (checked.length === 0) {
        alert('Selecciona al menos una petición.');
        return;
    }
    if (confirm(`¿Rechazar ${checked.length} peticiones seleccionadas?`)) {
        checked.forEach(cb => {
            db.ref('peticiones/' + cb.value).update({ status: 'RECHAZADA' });
        });
    }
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
    if (title) title.innerHTML = '&#x1F4DD; Crear Petici�n Manual';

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
            alert('Petici�n actualizada con �xito.');
            document.getElementById('manualModal').style.display = 'none';
        }).catch(err => {
            console.error(err);
            alert('Error al actualizar la petici�n.');
        });
    } else {
        payload.status = 'PENDIENTE';
        payload.timestamp = firebase.database.ServerValue.TIMESTAMP;
        payload.isManual = true;
        
        db.ref('peticiones').push().set(payload).then(() => {
            alert('Petici�n manual creada con �xito.');
            document.getElementById('manualModal').style.display = 'none';
        }).catch(err => {
            console.error(err);
            alert('Error al crear la petici�n.');
        });
    }
};
