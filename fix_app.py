import re
import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix 1: autoApprove autoLocked flag
content = content.replace("mainData[idx].autoLocked = false;", "mainData[idx].autoLocked = true; // MUST BE TRUE to prevent immediate re-lock")

# Fix 2: checkAutoLock rewrite
old_func_pattern = re.compile(r'function checkAutoLock\(idx\) \{.*?\n\}', re.DOTALL)

new_func = """function checkAutoLock(idx) {
    const row = mainData[idx];
    const isComplete = (row.name !== '' && row.rooms[0] !== '' && row.agency !== '' && row.ventas !== '');
    
    if (!isComplete) {
        row.autoLocked = false;
    } else if (!row.autoLocked && !row.locked) {
        row.autoLocked = true; // prevent infinite loop
        
        const finalizeAutoLock = () => {
            row.locked = true;
            
            // Regla para EXP. C y # habitaci\u00f3n
            if (row.exp) {
                const hasSpecialRoom = row.rooms.some(r => {
                    if (r === null || r === undefined) return false;
                    const str = String(r).trim();
                    return str.startsWith('0') || str.length === 3;
                });
                if (hasSpecialRoom) {
                    alert('\u00a1Atenci\u00f3n! Has seleccionado EXP. C con un n\u00famero de habitaci\u00f3n especial.');
                }
            }
            
            // Regla para SALIDA DE MA\u00d1ANA
            if (row.agency === 'SALIDA DE MA\u00d1ANA') {
                let roomsAdded = 0;
                row.rooms.forEach(r => {
                    if (r && String(r).trim() !== '') {
                        let roomStr = String(r).trim().toUpperCase();
                        if (!reportsData.some(rep => rep && rep.room === roomStr && rep.reason === 'SALIDA DE MA\u00d1ANA')) {
                            reportsData.push({ room: roomStr, reason: 'SALIDA DE MA\u00d1ANA' });
                            roomsAdded++;
                        }
                    }
                });
                if (roomsAdded > 0) {
                    saveReportsToFirebase();
                    renderReports();
                    alert('Recuerda mandar aviso en grupo Whatsapp');
                }
            }
            
            // Actualizar la vista (DOM)
            const btnLock = document.querySelector(`.btn-lock[data-index="${idx}"]`);
            if (btnLock) {
                btnLock.textContent = row.editRequested ? '\u23f3' : '\u270f\ufe0f';
                btnLock.title = row.editRequested ? 'Edici\u00f3n Solicitada' : 'Editar';
                const tr = btnLock.closest('tr');
                if (tr) {
                    tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                        el.disabled = true;
                        el.style.opacity = '0.8';
                    });
                }
            }
            saveRowToFirebase(idx);
        };

        if (!row.exp) {
            Swal.fire({
                title: '\u00bfFUE EXP. C.?',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'S\u00ed',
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
        }
    }
}"""

content = old_func_pattern.sub(new_func, content, count=1)

with codecs.open('app.js', 'w', encoding='utf-8') as f:
    f.write(content)

