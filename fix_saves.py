import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

pub_fn = '''window.saveAndPublishHorario = function() {
    if (!generatedSchedule || !currentGeneratorWeekStr) {
        alert('Primero genera el horario antes de publicarlo.');
        return;
    }
    if (confirm('\u00bfDeseas guardar y publicar este horario? Ser\u00e1 visible para todos los vendedores.')) {
        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
        const overlay = document.getElementById('loadingOverlay');
        try {
            if (overlay) overlay.style.display = 'flex';
            firebase.database().ref('horarios_publicados/' + weekId).set({
                published: true,
                updatedAt: new Date().getTime(),
                grid: JSON.parse(JSON.stringify(generatedSchedule))
            }).then(() => {
                if (overlay) overlay.style.display = 'none';
                alert('\u2705 \u00a1Horario publicado exitosamente! Los vendedores ya pueden verlo.');
            }).catch(err => {
                if (overlay) overlay.style.display = 'none';
                console.error(err);
                alert('Error al publicar (Firebase): ' + err.message);
            });
        } catch (syncErr) {
            if (overlay) overlay.style.display = 'none';
            console.error(syncErr);
            alert('Error al preparar publicaci\u00f3n: ' + syncErr.message);
        }
    }
};'''

draft_fn = '''window.saveDraftHorario = function() {
    if (!generatedSchedule || !currentGeneratorWeekStr) {
        alert('Primero genera el horario antes de guardarlo.');
        return;
    }
    const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
    const overlay = document.getElementById('loadingOverlay');
    try {
        if (overlay) overlay.style.display = 'flex';
        firebase.database().ref('horarios_borradores/' + weekId).set({
            published: false,
            savedAt: new Date().getTime(),
            weekStr: currentGeneratorWeekStr,
            grid: JSON.parse(JSON.stringify(generatedSchedule))
        }).then(() => {
            if (overlay) overlay.style.display = 'none';
            const btn = document.getElementById('btnGuardarBorrador');
            if (btn) {
                const original = btn.innerHTML;
                btn.innerHTML = '\u2705 Guardado';
                btn.style.background = '#059669';
                setTimeout(() => { btn.innerHTML = original; btn.style.background = '#10b981'; }, 2500);
            }
        }).catch(err => {
            if (overlay) overlay.style.display = 'none';
            console.error(err);
            alert('Error al guardar borrador (Firebase): ' + err.message);
        });
    } catch (syncErr) {
        if (overlay) overlay.style.display = 'none';
        console.error(syncErr);
        alert('Error al preparar borrador: ' + syncErr.message);
    }
};'''

content = re.sub(r'window\.saveAndPublishHorario\s*=\s*function\(\)\s*\{.*?\};(?=\s*// ── GUARDAR BORRADOR)', pub_fn, content, flags=re.DOTALL)
content = re.sub(r'window\.saveDraftHorario\s*=\s*function\(\)\s*\{.*?\};(?=\s*window\.loadDraftHorario)', draft_fn, content, flags=re.DOTALL)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
