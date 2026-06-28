const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');

const replacement = \// SUBMIT REQUEST (Vendedor)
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
        alert('Por favor selecciona la fecha inicial.');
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
            datesArr.push(\\\\-\-\\\\);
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
        status: 'PENDIENTE'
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
            if (btnSpan) btnSpan.textContent = 'Enviar PeticiA3n';
        }).catch(err => {
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            alert('Error: ' + err.message);
        });
    } else {
        db.ref('peticiones').push(payload).then(() => {
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            document.getElementById('reqComment').value = '';
            document.getElementById('reqDateStart').value = '';
            document.getElementById('reqDateEnd').value = '';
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
        if (btnSpan) btnSpan.textContent = 'Actualizar PeticiA3n';

        document.getElementById('reqType').scrollIntoView({behavior: 'smooth'});
        return;
    }

    const title = document.getElementById('manualModalTitle');
    if (title) title.innerHTML = '&#x1F4DD; Editar PeticiA3n';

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
                const nameA = \\\\ \\\\.trim().toUpperCase();
                const nameB = \\\\ \\\\.trim().toUpperCase();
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
\;

let startIdx = content.indexOf('// SUBMIT REQUEST (Vendedor)');
let endIdx = content.indexOf('// FIREBASE LISTENER');
if (startIdx !== -1 && endIdx !== -1) {
    content = content.substring(0, startIdx) + replacement + content.substring(endIdx);
} else {
    console.log("Could not find replacement block for submitReq");
}

const replacementTable = \unction renderVendedorPeticiones() {
    const tbody = document.getElementById('vendedorPeticionesBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (!window.currentUser) return;
    
    const todayStr = new Date().toISOString().split('T')[0];
    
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
    
    // Filter active/archived
    myReqs = myReqs.filter(r => {
        const allDatesPast = r.dates.every(d => d < todayStr);
        return currentTabVendedor === 'activas' ? !allDatesPast : allDatesPast;
    });

    if (myReqs.length === 0) {
        tbody.innerHTML = \\\<tr><td colspan="5" style="text-align: center; color: #9ca3af; padding: 2rem;">No hay peticiones \</td></tr>\\\;
        return;
    }

    myReqs.forEach(req => {
        const isVac = req.type === 'vacaciones';
        const typeHtml = isVac 
            ? \\\<span style="background:rgba(139, 92, 246, 0.15); color:#a78bfa; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;"><i class="fa-solid fa-plane"></i> Vacaciones</span>\\\
            : \\\<span style="background:rgba(59, 130, 246, 0.15); color:#60a5fa; padding:6px 12px; border-radius:20px; font-size:0.8rem; font-weight:600;"><i class="fa-solid fa-umbrella-beach"></i> DA-a Libre</span>\\\;
            
        let statusHtml = '';
        if (req.status === 'APROBADA') {
            statusHtml = \\\<span style="background:rgba(16, 185, 129, 0.1); color:#10b981; border:1px solid rgba(16, 185, 129, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;">APROBADA</span>\\\;
        } else if (req.status === 'RECHAZADA') {
            statusHtml = \\\<span style="background:rgba(239, 68, 68, 0.1); color:#ef4444; border:1px solid rgba(239, 68, 68, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;">RECHAZADA</span>\\\;
        } else {
            statusHtml = \\\<span style="background:rgba(245, 158, 11, 0.1); color:#f59e0b; border:1px solid rgba(245, 158, 11, 0.3); padding:4px 10px; border-radius:6px; font-size:0.75rem; font-weight:bold; letter-spacing:1px;">PENDIENTE</span>\\\;
        }
        
        let datesStr = '';
        if (req.dates.length === 1) {
            datesStr = req.dates[0];
        } else if (req.dates.length > 1) {
            datesStr = \\\\ al \\\\;
        }
        
        const tr = document.createElement('tr');
        tr.style = "border-bottom:1px solid #334155; transition: background 0.2s;";
        
        let actionsHtml = \\\<span style="color:#475569; font-size:0.8rem; font-style:italic;">Inmodificable</span>\\\;
        if (req.status === 'PENDIENTE') {
            actionsHtml = \\\
                <button style="background:#3b82f6; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer; font-size:0.9rem; margin-right:5px; transition:0.2s;" onmouseover="this.style.background='#2563eb'" onmouseout="this.style.background='#3b82f6'" title="Editar" onclick="editPeticion('\')">??</button>
                <button style="background:#ef4444; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer; font-size:0.9rem; transition:0.2s;" onmouseover="this.style.background='#dc2626'" onmouseout="this.style.background='#ef4444'" title="Eliminar" onclick="deleteReq('\')">?</button>
            \\\;
        }
        
        tr.innerHTML = \\\
            <td style="padding:1rem 0.5rem;">\</td>
            <td style="padding:1rem 0.5rem; font-weight:600; color:#e2e8f0;">\</td>
            <td style="padding:1rem 0.5rem; color:#94a3b8;">\</td>
            <td style="padding:1rem 0.5rem; text-align:center;">\</td>
            <td style="padding:1rem 0.5rem; text-align:right;">\</td>
        \\\;
        tbody.appendChild(tr);
    });
}
\;

let startIdx2 = content.indexOf('function renderVendedorPeticiones() {');
let endIdx2 = content.indexOf('window.deleteReq = function(id) {');
if (startIdx2 !== -1 && endIdx2 !== -1) {
    content = content.substring(0, startIdx2) + replacementTable + "\n" + content.substring(endIdx2);
} else {
    console.log("Could not find replacement block for renderVendedorPeticiones");
}

fs.writeFileSync('peticiones_v3.js', content);
console.log("Done");
