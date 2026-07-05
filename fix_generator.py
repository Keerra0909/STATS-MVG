import os

filepath = 'generator.js'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

# Manual precise replacement for generator.js
old_block = """    if (confirm('¿Deseas guardar y publicar este horario? Será visible para todos los vendedores.')) {
        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
        const overlay = document.getElementById('loadingOverlay');
        try {
            if (overlay) overlay.style.display = 'flex';
            firebase.database().ref('horarios_publicados/' + weekId).set({
                published: true,
                updatedAt: new Date().getTime(),
                grid: sanitizeForFirebase(generatedSchedule)
            }).then(() => {
                if (overlay) overlay.style.display = 'none';
                alert('✅ ¡Horario publicado exitosamente! Los vendedores ya pueden verlo.');
            }).catch(err => {
                if (overlay) overlay.style.display = 'none';
                console.error(err);
                alert('Error al publicar: ' + err.message);
            });
        } catch (syncErr) {"""

new_block = """    Swal.fire({
        title: '¿Deseas guardar y publicar este horario? Será visible para todos los vendedores.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, Publicar',
        cancelButtonText: 'Cancelar',
        background: 'var(--modal-bg)',
        color: 'var(--text-main)',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6B7280'
    }).then((result) => {
        if (result.isConfirmed) {
            const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
            const overlay = document.getElementById('loadingOverlay');
            try {
                if (overlay) overlay.style.display = 'flex';
                firebase.database().ref('horarios_publicados/' + weekId).set({
                    published: true,
                    updatedAt: new Date().getTime(),
                    grid: sanitizeForFirebase(generatedSchedule)
                }).then(() => {
                    if (overlay) overlay.style.display = 'none';
                    alert('✅ ¡Horario publicado exitosamente! Los vendedores ya pueden verlo.');
                }).catch(err => {
                    if (overlay) overlay.style.display = 'none';
                    console.error(err);
                    alert('Error al publicar: ' + err.message);
                });
            } catch (syncErr) {"""

# And add the closing brace properly
old_close = """            alert('Error al preparar publicación: ' + syncErr.message);
        }
    }"""
new_close = """            alert('Error al preparar publicación: ' + syncErr.message);
        }
    }
    });"""

if old_block in content and old_close in content:
    content = content.replace(old_block, new_block)
    content = content.replace(old_close, new_close)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Successfully patched generator.js")
else:
    print("Could not find the target block in generator.js")
