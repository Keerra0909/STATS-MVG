const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

const oldBlock = `    // \u2500\u2500 Main rows listener: fires on load + every time any user makes a change \u2500
    dbRef.on('value', (snapshot) => {
        const data = snapshot.val();

        if (!data) {
            // Firebase has no data (e.g., day was reset).
            // Empty our local board to reflect the true state of the server.
            mainData = [];
            for (let i = 0; i < MAIN_ROWS; i++) mainData.push(createEmptyRow());
            
            sanitizeMainData();
            // Render whatever we have (either restáored or empty)
            windowIsApplyingRemote = true;
            try {
                initTables();
                calculateAll();
            } finally {
                windowIsApplyingRemote = false;
            }
            return;
        }

        // Merge incoming data - iterate ALL keys Firebase returned, not just 0..MAIN_ROWS
        try {
            const firebaseKeys = Object.keys(data).map(k => parseInt(k, 10)).filter(k => !isNaN(k));
            const maxKey = firebaseKeys.length > 0 ? Math.max(...firebaseKeys) : -1;

            // Expand MAIN_ROWS and mainData if Firebase has more rows than we expect
            let expanded = false;
            if (maxKey >= MAIN_ROWS) {
                while (mainData.length <= maxKey) mainData.push(createEmptyRow());
                MAIN_ROWS = maxKey + 1;
                expanded = true;
            }

            windowIsApplyingRemote = true;
            if (expanded) {
                initTables();
            }
            for (const idx of firebaseKeys) {
                const row = data[idx];
                if (!row) continue;

                // Sanitize
                row.name          = row.name          || '';
                row.nameEnteredBy = row.nameEnteredBy  || '';
                if (Array.isArray(row.rooms)) {
                    // already an array
                } else if (typeof row.rooms === 'object' && row.rooms !== null) {
                    row.rooms = Object.values(row.rooms);
                } else {
                    row.rooms = [''];
                }
                if (row.rooms.length === 0) row.rooms = [''];
                row.agency             = row.agency             || '';
                row.arpon              = row.arpon              || '';
                row.arponEnteredBy     = row.arponEnteredBy     || '';
                row.arponVentas        = row.arponVentas        || 0;
                row.ventas             = row.ventas             !== undefined ? row.ventas : '';
                row.exp                = row.exp    || false;
                row.locked             = row.locked || false;
                row.autoLocked         = row.autoLocked || false;
                row.bb                 = row.bb     || false;
                row.editRequested      = row.editRequested      || false;
                row.editRequestedBy    = row.editRequestedBy    || '';
                row.editRequestedLobby = row.editRequestedLobby || '';

                // Merge Firebase row into mainData
                if (!mainData[idx]) mainData[idx] = createEmptyRow();
                mainData[idx] = Object.assign({}, mainData[idx], row);

                // Patch DOM (skip rows being actively edited)
                if (saveTimeouts[idx]) continue;
                patchRow(idx, row);
            }
            windowIsApplyingRemote = false; // release BEFORE calculateAll so saves aren't blocked
            calculateAll();
        } catch (err) {
            console.error('Firebase sync error:', err);
            windowIsApplyingRemote = false;
        }
    });
}`;

const newBlock = `    // \u2705 FASE 1: Optimización de Rendimiento (Modo Súper-Ligero)
    function sanitizeRowObject(row) {
        row.name          = row.name          || '';
        row.nameEnteredBy = row.nameEnteredBy  || '';
        if (Array.isArray(row.rooms)) {
        } else if (typeof row.rooms === 'object' && row.rooms !== null) {
            row.rooms = Object.values(row.rooms);
        } else {
            row.rooms = [''];
        }
        if (row.rooms.length === 0) row.rooms = [''];
        row.agency             = row.agency             || '';
        row.arpon              = row.arpon              || '';
        row.arponEnteredBy     = row.arponEnteredBy     || '';
        row.arponVentas        = row.arponVentas        || 0;
        row.ventas             = row.ventas             !== undefined ? row.ventas : '';
        row.exp                = row.exp    || false;
        row.locked             = row.locked || false;
        row.autoLocked         = row.autoLocked || false;
        row.bb                 = row.bb     || false;
        row.editRequested      = row.editRequested      || false;
        row.editRequestedBy    = row.editRequestedBy    || '';
        row.editRequestedLobby = row.editRequestedLobby || '';
    }

    dbRef.once('value', (snapshot) => {
        const data = snapshot.val();

        if (!data) {
            mainData = [];
            for (let i = 0; i < MAIN_ROWS; i++) mainData.push(createEmptyRow());
            sanitizeMainData();
            windowIsApplyingRemote = true;
            try {
                initTables();
                calculateAll();
            } finally {
                windowIsApplyingRemote = false;
            }
        } else {
            try {
                const firebaseKeys = Object.keys(data).map(k => parseInt(k, 10)).filter(k => !isNaN(k));
                const maxKey = firebaseKeys.length > 0 ? Math.max(...firebaseKeys) : -1;

                if (maxKey >= MAIN_ROWS) {
                    while (mainData.length <= maxKey) mainData.push(createEmptyRow());
                    MAIN_ROWS = maxKey + 1;
                }

                windowIsApplyingRemote = true;
                initTables(); // Siempre renderizar para refrescar IDs y expansiones SIEMPRE EN INITIAL LOAD
                for (const idx of firebaseKeys) {
                    const row = data[idx];
                    if (!row) continue;

                    sanitizeRowObject(row);
                    if (!mainData[idx]) mainData[idx] = createEmptyRow();
                    mainData[idx] = Object.assign({}, mainData[idx], row);

                    if (saveTimeouts[idx]) continue;
                    patchRow(idx, row);
                }
                windowIsApplyingRemote = false;
                calculateAll();
            } catch (err) {
                console.error('Firebase sync error:', err);
                windowIsApplyingRemote = false;
            }
        }

        if (typeof setupLiveLocks === 'function' && typeof liveLocksSetup === 'undefined') {
            window.liveLocksSetup = true;
            setupLiveLocks();
        }

        // EVENTOS QUIRÚRGICOS POST-CARGA
        dbRef.on('child_changed', (snap) => {
            const idx = parseInt(snap.key, 10);
            if (isNaN(idx)) return;
            const row = snap.val();
            if (!row) return;

            windowIsApplyingRemote = true;
            sanitizeRowObject(row);
            if (!mainData[idx]) mainData[idx] = createEmptyRow();
            mainData[idx] = Object.assign({}, mainData[idx], row);

            if (!saveTimeouts[idx]) {
                patchRow(idx, row);
            }
            windowIsApplyingRemote = false;
            calculateAll();
        });

        dbRef.on('child_added', (snap) => {
            const idx = parseInt(snap.key, 10);
            if (isNaN(idx)) return;
            if (idx < MAIN_ROWS) return; 

            const row = snap.val();
            if (!row) return;
            
            if (idx >= MAIN_ROWS) {
                while (mainData.length <= idx) mainData.push(createEmptyRow());
                MAIN_ROWS = idx + 1;
                initTables();
            }

            windowIsApplyingRemote = true;
            sanitizeRowObject(row);
            mainData[idx] = Object.assign({}, mainData[idx], row);

            if (!saveTimeouts[idx]) {
                patchRow(idx, row);
            }
            windowIsApplyingRemote = false;
            calculateAll();
        });
    });
}`;

let startIdx = appJs.indexOf("    // \u2500\u2500 Main rows listener:");
if (startIdx === -1) {
    console.error("Could not find start idx");
} else {
    let endIdx = appJs.indexOf("    });\n}", startIdx);
    if (endIdx === -1) endIdx = appJs.indexOf("    });\r\n}", startIdx);
    
    if (endIdx !== -1) {
        endIdx += 9;
        appJs = appJs.substring(0, startIdx) + newBlock + appJs.substring(endIdx);
        console.log("Replaced dbRef block successfully.");
    } else {
        console.error("Could not find end idx");
    }
}

appJs = appJs.replace(`rowRef.set(mainData[idx]).then(() => {`, `rowRef.update(mainData[idx]).then(() => {`);
appJs = appJs.replace(`method: 'PUT',`, `method: 'PATCH',`);

appJs = appJs.replace(`function saveRowToFirebase(idx, immediate = false) {
    // NOTE: We do NOT bail on windowIsApplyingRemote here.
    // User edits must ALWAYS be saved to Firebase, even during sync.
    checkAutoLock(idx);
    
    if (db) {`, `function saveRowToFirebase(idx, immediate = false) {
    // NOTE: We do NOT bail on windowIsApplyingRemote here.
    // User edits must ALWAYS be saved to Firebase, even during sync.
    checkAutoLock(idx);
    
    if (typeof window.logAuditAction === 'function' && mainData && mainData[idx]) {
        window.logAuditAction('SAVE_ROW', 'Fila ' + (idx + 1) + ' - Nombre: ' + (mainData[idx].name || ''));
    }
    
    if (db) {`);

appJs = appJs.replace(`const tr = document.createElement('tr');
        tr.innerHTML = \``, `const tr = document.createElement('tr');
        tr.id = 'row-' + i;
        tr.innerHTML = \``);

const newBtnRow = `var btnAddMainRow = document.getElementById('btnAddMainRow');
if (btnAddMainRow) {
    btnAddMainRow.addEventListener('click', () => {
        if (!db) return;
        
        const oldText = btnAddMainRow.innerHTML;
        btnAddMainRow.innerHTML = '⏳ Agregando...';
        btnAddMainRow.disabled = true;

        const maxRowRef = db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/maxRowIndex');
        
        maxRowRef.transaction((currentMax) => {
            if (currentMax === null) {
                return Math.max(149, MAIN_ROWS - 1) + 1;
            }
            return Math.max(currentMax, MAIN_ROWS - 1) + 1;
        }, (error, committed, snapshot) => {
            btnAddMainRow.innerHTML = oldText;
            btnAddMainRow.disabled = false;
            
            if (error) {
                console.error("Transaction failed: ", error);
                alert("Error de conexión al agregar fila.");
            } else if (committed) {
                const newIdx = snapshot.val();
                const newRow = createEmptyRow();
                
                db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/rows/' + newIdx).set(newRow).then(() => {
                    setTimeout(() => {
                        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                    }, 500);
                });
            }
        });
    });
}`;

let startBtn = appJs.indexOf("var btnAddMainRow = document.getElementById('btnAddMainRow');");
if (startBtn !== -1) {
    let endBtn = appJs.indexOf("    });\n}", startBtn);
    if (endBtn === -1) endBtn = appJs.indexOf("    });\r\n}", startBtn);
    if (endBtn !== -1) {
        endBtn += 8;
        appJs = appJs.substring(0, startBtn) + newBtnRow + appJs.substring(endBtn);
        console.log("Replaced btnAddMainRow successfully.");
    }
} else {
    console.error("Could not find btnAddMainRow");
}

const extras = `
// \u2705 FASE 4: Caja Negra (Auditoría)
window.logAuditAction = function(action, details) {
    if (typeof db === 'undefined' || !db || typeof currentUserData === 'undefined' || !currentUserData || !currentUserData.name || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;
    
    const lobby = (typeof GLOBAL_LOBBY !== 'undefined' && GLOBAL_LOBBY === 'THE GRAND') ? 'THE GRAND V2' : (typeof GLOBAL_LOBBY !== 'undefined' ? GLOBAL_LOBBY : 'NIZUC');
    const auditRef = db.ref('sessions/' + lobby + '/audit_logs').push();
    auditRef.set({
        timestamp: firebase.database.ServerValue.TIMESTAMP,
        user: currentUserData.name,
        role: currentUserData.role || 'unknown',
        action: action,
        details: details
    }).catch(e => console.error("Audit log error:", e));
};

// \u2705 FASE 2: Sistema Aúnti-Choques (Candados en Vivo)
function setupLiveLocks() {
    const mainTbody = document.getElementById('mainTbody');
    if (!mainTbody) return;

    mainTbody.addEventListener('focusin', (e) => {
        if (!db || typeof currentUserData === 'undefined' || !currentUserData || !currentUserData.name || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;
        const tr = e.target.closestá('tr');
        if (!tr || !tr.id || !tr.id.startsWith('row-')) return;
        const idx = parseInt(tr.id.replace('row-', ''), 10);
        if (isNaN(idx)) return;
        
        const lockPath = 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks/' + idx;
        db.ref(lockPath).set(currentUserData.name);
    });

    mainTbody.addEventListener('focusout', (e) => {
        if (!db || typeof currentUserData === 'undefined' || !currentUserData || !currentUserData.name || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;
        const tr = e.target.closestá('tr');
        if (!tr || !tr.id || !tr.id.startsWith('row-')) return;
        
        if (e.relatedTarget && tr.contains(e.relatedTarget)) return;

        const idx = parseInt(tr.id.replace('row-', ''), 10);
        if (isNaN(idx)) return;
        
        const lockPath = 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks/' + idx;
        db.ref(lockPath).remove();
    });

    const locksRef = db.ref('sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks');
    locksRef.on('value', (snap) => {
        const locks = snap.val() || {};
        for (let i = 0; i < MAIN_ROWS; i++) {
            const tr = document.getElementById('row-' + i);
            if (!tr) continue;
            
            const lockUser = locks[i];
            if (lockUser && (typeof currentUserData === 'undefined' || !currentUserData || lockUser !== currentUserData.name)) {
                tr.classList.add('live-locked');
                tr.setAttribute('data-locked-by', lockUser);
            } else {
                tr.classList.remove('live-locked');
                tr.removeAttribute('data-locked-by');
            }
        }
    });
}
`;

appJs += extras;
fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Node patch app.js done.');
