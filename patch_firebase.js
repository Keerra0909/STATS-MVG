const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'app.js');
let code = fs.readFileSync(file, 'utf8');

const oldListener = `    // ── Main rows listener: fires on load + every time any user makes a change ─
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

        // Merge incoming data — iterate ALL keys Firebase returned, not just 0..MAIN_ROWS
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
    });`;

const newListener = `    // ✅ FASE 1: Optimización de Rendimiento (Modo Súper-Ligero)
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
            // Ignorar los que ya se cargaron en once('value')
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
    });`;

if (code.includes(oldListener)) {
    code = code.replace(oldListener, newListener);
    fs.writeFileSync(file, code, 'utf8');
    console.log("SUCCESS");
} else {
    console.log("FAILED to find oldListener string in app.js.");
}
