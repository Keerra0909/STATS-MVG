import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix autoApprove to set autoLocked = true
old_auto_approve = """                if (autoApprove) {
                    // Unlock immediately without request
                    mainData[idx].locked = false;
                    mainData[idx].autoLocked = false;
                    mainData[idx].editRequested = false;"""

new_auto_approve = """                if (autoApprove) {
                    // Unlock immediately without request
                    mainData[idx].locked = false;
                    mainData[idx].autoLocked = true; // MUST BE TRUE to prevent immediate re-lock by checkAutoLock
                    mainData[idx].editRequested = false;"""
content = content.replace(old_auto_approve, new_auto_approve)

# Fix checkAutoLock
old_check_auto_lock = """    if (!isComplete) {
        row.autoLocked = false;
    } else if (!row.autoLocked && !row.locked) {
        row.locked = true;
        row.autoLocked = true;
        
        // Regla para EXP. C y # habitaciA3n
        if (row.exp) {
            const hasSpecialRoom = row.rooms.some(r => {
                if (r === null || r === undefined) return false;
                const str = String(r).trim();
                return str.startsWith('0') || str.length === 3;
            });
            if (hasSpecialRoom) {
                alert('AEl HUA%SPED ENTREGA" LLAVE DE CARRITO?');
            }
        }
        
        // Actualizar la vista (DOM)
        const btnLock = document.querySelector(`.btn-lock[data-index="${idx}"]`);
        if (btnLock) {
            btnLock.textContent = row.editRequested ? '?3' : 'o?,?';
            btnLock.title = row.editRequested ? 'EdiciA3n Solicitada' : 'Editar';
            const tr = btnLock.closest('tr');
            if (tr) {
                tr.querySelectorAll('input, select, button:not(.btn-lock)').forEach(el => {
                    el.disabled = true;
                    el.style.opacity = '0.8';
                });
            }
        }
    }"""
# Need to use the exact correct characters for emoji and text from the original file!
# It's better to fetch the block directly with python regex and replace it.
