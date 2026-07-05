import re

with open('app.ts', 'r', encoding='utf-8') as f:
    ts = f.read()

ask_fn = """function askTeApunto(repName, callback) {
    if (!repName || repName.trim() === '') {
        if (callback) callback();
        return;
    }
    Swal.fire({
        title: '¿TE APUNTO?',
        text: '¿Deseas volver a anotarte en la lista?',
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
# In app.ts it has ¿FUE EXP. C.? (or 'AFUE EXP. C.?'). I will do a regex that specifically targets the auto lock swal block
auto_exp_re = re.compile(r"if \(\!row\.exp\) \{\s*Swal\.fire\(\{\s*title: '.*FUE EXP\. C\.\?',\s*icon: 'question',\s*showCancelButton: true,\s*confirmButtonText: '.*',\s*cancelButtonText: 'No',\s*confirmButtonColor: '#10b981',\s*cancelButtonColor: '#ef4444'\s*\}\)\.then\(\(result\) => \{\s*if \(result\.isConfirmed\) \{\s*row\.exp = true;\s*const expCheckbox = document\.querySelector\(\`\.input-exp\[data-index=\"\$\{idx\}\"\]\`\);\s*if \(expCheckbox\) expCheckbox\.checked = true;\s*\}\s*finalizeAutoLock\(\);\s*\}\);\s*\} else \{\s*finalizeAutoLock\(\);\s*\}")
ts = auto_exp_re.sub(new_auto_exp, ts)

old_manual_exp_re = re.compile(r"if \(\!mainData\[idx\]\.exp\) \{\s*Swal\.fire\(\{\s*title: '.*FUE EXP\. C\.\?',\s*icon: 'question',\s*showCancelButton: true,\s*confirmButtonText: '.*',\s*cancelButtonText: 'No',\s*confirmButtonColor: '#10b981',\s*cancelButtonColor: '#ef4444'\s*\}\)\.then\(\(result\) => \{\s*if \(result\.isConfirmed\) \{\s*mainData\[idx\]\.exp = true;\s*const expCheckbox = document\.querySelector\('\.input-exp\[data-index=\"' \+ idx \+ '\"\]'\);\s*if \(expCheckbox\) expCheckbox\.checked = true;\s*\}\s*finalizeLock\(\);\s*\}\);\s*\} else \{\s*finalizeLock\(\);\s*\}")
new_manual_exp = """if (!mainData[idx].exp) {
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
ts = old_manual_exp_re.sub(new_manual_exp, ts)

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(ts)
