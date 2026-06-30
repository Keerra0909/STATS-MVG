import re

with open('peticiones_v3.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace status in payload
old_payload = r'''        name: window.currentUser,
        uid: window.currentUserUid,
        status: 'PENDIENTE'
    \};'''

new_payload = r'''        name: window.currentUser,
        uid: window.currentUserUid,
        status: (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) ? 'PENDIENTE' : 'APROBADA'
    };'''
content = re.sub(old_payload, new_payload, content)

# Replace the push logic for newRef to auto-push exceptions if auto-approved
old_push = r'''        const newRef = db\.ref\('peticiones'\)\.push\(\);
        newRef\.set\(payload\)\.then\(\(\) => \{
            if \(window\.loadingOverlay\) window\.loadingOverlay\.style\.display = 'none';
            alert\('Petición enviada correctamente\.'\);
            closePeticionModal\(\);
        \}\)'''

new_push = r'''        const newRef = db.ref('peticiones').push();
        newRef.set(payload).then(() => {
            if (typeof isVendedoresPage === 'undefined' || !isVendedoresPage) {
                // Auto-approve and push exceptions for admins
                datesArr.forEach(dateStr => {
                    db.ref('horario_settings/excepciones').push().set({
                        vendorName: window.currentUser,
                        type: `Aprobado: ${type === 'dia_libre' ? 'Día Libre' : 'Vacaciones'}`,
                        rule: 'BLOQUEAR_DIA',
                        duration: 'temporal',
                        date: dateStr,
                        isActive: true
                    });
                });
                alert('Petición guardada y aprobada automáticamente.');
            } else {
                alert('Petición enviada correctamente.');
            }
            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';
            closePeticionModal();
        })'''
content = re.sub(old_push, new_push, content)

with open('peticiones_v3.js', 'w', encoding='utf-8') as f:
    f.write(content)
print("Peticiones auto-approve patched.")
