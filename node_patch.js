const fs = require('fs');

let indexHtml = fs.readFileSync('index.html', 'utf8');
let appJs = fs.readFileSync('app.js', 'utf8');

// Phase 2: Live Locks CSS in index.html
const lockCss = `        /* Live Lock Styles */
        .live-locked {
            pointer-events: none !important;
            opacity: 0.6 !important;
            filter: grayscale(80%);
            transition: all 0.2s ease;
            position: relative;
        }
        .live-locked td:first-child::before {
            content: "🔒 " attr(data-locked-by);
            position: absolute;
            left: 10px;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(220, 38, 38, 0.95);
            color: white;
            padding: 4px 10px;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 700;
            z-index: 100;
            white-space: nowrap;
            box-shadow: 0 0 10px rgba(220, 38, 38, 0.5);
            animation: pulse-lock 1.5s infinite;
        }
        @keyframes pulse-lock {
            0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.7); }
            70% { box-shadow: 0 0 0 6px rgba(220, 38, 38, 0); }
            100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
</style>`;
indexHtml = indexHtml.replace('</style>', lockCss);

// Fix ARPON just in case it had bad encoding before
indexHtml = indexHtml.replace(/ARPÃ“N/g, 'ARPÓN');

fs.writeFileSync('index.html', indexHtml, 'utf8');

const regex = /dbRef\.on\('value', \(snapshot\) => \{[\s\S]*?console\.error\('Firebase sync error:', err\);\s*windowIsApplyingRemote = false;\s*\}\s*\}\s*\}\);/;

const newDbRefBlock = `    // ✅ FASE 1: Optimización de Rendimiento (Modo Súper-Ligero)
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
    });`;

if (!appJs.match(regex)) {
    console.error("Could not find dbRef block!");
}
appJs = appJs.replace(regex, newDbRefBlock);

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

const regexRow = /var btnAddMainRow = document\.getElementById\('btnAddMainRow'\);[\s\S]*?window\.scrollTo\(\{ top: document\.body\.scrollHeight, behavior: 'smooth' \}\);[ \t]*\/\/[ \t]*Scroll.*?\s*\}\);\s*\}/i;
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
if (!appJs.match(regexRow)) {
    console.error("Could not find btnAddMainRow block!");
}
appJs = appJs.replace(regexRow, newBtnRow);

const extras = `
// ✅ FASE 4: Caja Negra (Auditoría)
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

// ✅ FASE 2: Sistema Aúnti-Choques (Candados en Vivo)
function setupLiveLocks() {
    const mainTbody = document.getElementById('mainTbody');
    if (!mainTbody) return;

    mainTbody.addEventListener('focusin', (e) => {
        if (!db || typeof currentUserData === 'undefined' || !currentUserData || !currentUserData.name || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;
        const tr = e.target.closest�('tr');
        if (!tr || !tr.id || !tr.id.startsWith('row-')) return;
        const idx = parseInt(tr.id.replace('row-', ''), 10);
        if (isNaN(idx)) return;
        
        const lockPath = 'sessions/' + (GLOBAL_LOBBY === 'THE GRAND' ? 'THE GRAND V2' : GLOBAL_LOBBY) + '/locks/' + idx;
        db.ref(lockPath).set(currentUserData.name);
    });

    mainTbody.addEventListener('focusout', (e) => {
        if (!db || typeof currentUserData === 'undefined' || !currentUserData || !currentUserData.name || (typeof isHistoricMode !== 'undefined' && isHistoricMode)) return;
        const tr = e.target.closest�('tr');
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
console.log('Node patch done.');
