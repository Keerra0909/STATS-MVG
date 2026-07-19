const fs = require('fs');
let lines = fs.readFileSync('app.js', 'utf8').split(/\r?\n/);
const newListener = \    // ? FASE 1: Optimizacin de Rendimiento (Modo Sper-Ligero)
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

        // EVENTOS QUIRRGICOS POST-CARGA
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
            
            let expanded = false;
            if (idx >= MAIN_ROWS) {
                while (mainData.length <= idx) mainData.push(createEmptyRow());
                MAIN_ROWS = idx + 1;
                expanded = true;
                if (expanded) {
                    initTables();
                }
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
    });\;

lines.splice(423, 82, newListener);
fs.writeFileSync('app.js', lines.join('\\n'), 'utf8');
console.log('SUCCESS');
