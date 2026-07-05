    const title = document.getElementById('manualModalTitle');
    if (title) title.innerHTML = '&#x1F4DD; Editar Petici\u00f3n';

    const sel = document.getElementById('manVendedor');
    if (sel) sel.innerHTML = '<option value=\"\">Cargando vendedores...</option>';
    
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
        if (sel) sel.innerHTML = '<option value=\"\">Selecciona un vendedor...</option>';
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
        if (sel) sel.innerHTML = '<option value=\"\">Error al cargar vendedores</option>';
    });
};
