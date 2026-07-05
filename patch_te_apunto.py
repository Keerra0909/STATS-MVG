import re

with open('app.ts', 'r', encoding='utf-8') as f:
    ts = f.read()

# 1. Insert askTeApunto function right before function checkAutoLock(idx)
ask_fn = """
function askTeApunto(repName, callback) {
    if (!repName) {
        if (callback) callback();
        return;
    }
    Swal.fire({
        title: '¿TE APUNTO?',
        text: '¿Deseas agregarte automáticamente al siguiente espacio disponible?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí',
        cancelButtonText: 'No',
        background: '#0A0A0A',
        color: '#f8fafc',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#ef4444'
    }).then((res) => {
        if (res.isConfirmed) {
            let found = false;
            for (let i = 0; i < MAIN_ROWS; i++) {
                if (mainData[i].name === '' && !mainData[i].locked) {
                    mainData[i].name = repName;
                    found = true;
                    saveRowToFirebase(i);
                    break;
                }
            }
            if (!found) {
                MAIN_ROWS++;
                let newRow = createEmptyRow();
                newRow.name = repName;
                mainData.push(newRow);
                saveRowToFirebase(mainData.length - 1);
            }
            renderMainTable();
        }
        if (callback) callback();
    });
}

function checkAutoLock(idx) {"""
ts = ts.replace("function checkAutoLock(idx) {", ask_fn)


# 2. Patch checkAutoLock EXP C modal
old_auto_exp = """        if (!row.exp) {
            Swal.fire({
                title: '¿FUE EXP. C.?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí',
                cancelButtonText: 'No',
                confirmButtonColor: '#10b981',
                cancelButtonColor: '#ef4444'
            }).then((result) => {
                if (result.isConfirmed) {
                    row.exp = true;
                    const expCheckbox = document.querySelector(`.input-exp[data-index="${idx}"]`);
                    if (expCheckbox) expCheckbox.checked = true;
                }
                finalizeAutoLock();
            });
        } else {
            finalizeAutoLock();
        }"""

new_auto_exp = """        if (!row.exp) {
            Swal.fire({
                title: '¿FUE EXP. C.?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí',
                cancelButtonText: 'No',
                background: '#0A0A0A',
                color: '#f8fafc',
                confirmButtonColor: '#10b981',
                cancelButtonColor: '#ef4444'
            }).then((result) => {
                if (result.isConfirmed) {
                    row.exp = true;
                    const expCheckbox = document.querySelector(`.input-exp[data-index="${idx}"]`);
                    if (expCheckbox) expCheckbox.checked = true;
                }
                askTeApunto(row.name, finalizeAutoLock);
            });
        } else {
            askTeApunto(row.name, finalizeAutoLock);
        }"""
ts = ts.replace(old_auto_exp.replace("¿", ""), new_auto_exp)

# 3. Patch manual lock EXP C modal
old_manual_exp = """            if (!mainData[idx].exp) {
                Swal.fire({
                    title: '¿FUE EXP. C.?',
                    icon: 'question',
                    showCancelButton: true,
                    confirmButtonText: 'Sí',
                    cancelButtonText: 'No',
                    confirmButtonColor: '#10b981',
                    cancelButtonColor: '#ef4444'
                }).then((result) => {
                    if (result.isConfirmed) {
                        mainData[idx].exp = true;
                        const expCheckbox = document.querySelector('.input-exp[data-index="' + idx + '"]');
                        if (expCheckbox) expCheckbox.checked = true;
                    }
                    finalizeLock();
                });
            } else {
                finalizeLock();
            }"""

new_manual_exp = """            if (!mainData[idx].exp) {
                Swal.fire({
                    title: '¿FUE EXP. C.?',
                    icon: 'question',
                    showCancelButton: true,
                    confirmButtonText: 'Sí',
                    cancelButtonText: 'No',
                    background: '#0A0A0A',
                    color: '#f8fafc',
                    confirmButtonColor: '#10b981',
                    cancelButtonColor: '#ef4444'
                }).then((result) => {
                    if (result.isConfirmed) {
                        mainData[idx].exp = true;
                        const expCheckbox = document.querySelector('.input-exp[data-index="' + idx + '"]');
                        if (expCheckbox) expCheckbox.checked = true;
                    }
                    askTeApunto(mainData[idx].name, finalizeLock);
                });
            } else {
                askTeApunto(mainData[idx].name, finalizeLock);
            }"""
ts = ts.replace(old_manual_exp.replace("¿", "").replace("Sí", "S"), new_manual_exp)

# Also fix the weird characters from previous replacements just in case
ts = ts.replace("FUE", "¿FUE")
ts = ts.replace("S", "Sí")

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(ts)
