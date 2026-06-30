import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the saveAndPublishHorario function
old_fn = '''window.saveAndPublishHorario = function() {
    if (!generatedSchedule || !currentGeneratorWeekStr) return;
    if (confirm('\u00bfDeseas guardar y publicar este horario? Ser\u00e1 visible para los vendedores.')) {
        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
        if (loadingOverlay) loadingOverlay.style.display = 'flex';
        db.ref('horarios_publicados/' + weekId).set({
            published: true,
            updatedAt: new Date().getTime(),
            grid: generatedSchedule
        }).then(() => {
            if (loadingOverlay) loadingOverlay.style.display = 'none';
            alert('\u00a1Horario guardado y publicado exitosamente!');
        }).catch(err => {
            if (loadingOverlay) loadingOverlay.style.display = 'none';
            console.error(err);
            alert('Error al publicar: ' + err.message);
        });
    }
};'''

new_fn = '''window.saveAndPublishHorario = function() {
    if (!generatedSchedule || !currentGeneratorWeekStr) {
        alert('Primero genera el horario antes de publicarlo.');
        return;
    }
    if (confirm('\u00bfDeseas guardar y publicar este horario? Ser\u00e1 visible para todos los vendedores.')) {
        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.style.display = 'flex';
        db.ref('horarios_publicados/' + weekId).set({
            published: true,
            updatedAt: new Date().getTime(),
            grid: generatedSchedule
        }).then(() => {
            if (overlay) overlay.style.display = 'none';
            alert('\u2705 \u00a1Horario publicado exitosamente! Los vendedores ya pueden verlo.');
        }).catch(err => {
            if (overlay) overlay.style.display = 'none';
            console.error(err);
            alert('Error al publicar: ' + err.message);
        });
    }
};'''

if old_fn in content:
    content = content.replace(old_fn, new_fn)
    print("saveAndPublishHorario replaced OK")
else:
    print("WARNING: old_fn not found - trying regex")
    # fallback: replace the bare loadingOverlay usages only in saveAndPublishHorario
    content = re.sub(
        r"window\.saveAndPublishHorario\s*=\s*function\(\).*?(?=\n// Helper|\nwindow\.|\Z)",
        new_fn + '\n',
        content,
        flags=re.DOTALL
    )
    print("saveAndPublishHorario replaced via regex")

# Fix all remaining bare `loadingOverlay` usages (outside the saveAndPublish fn) in generator.js
# These are in loadPublishedHorario and generateHorarioSemanal - replace with document.getElementById
# but avoid touching lines inside the now-fixed function
content = content.replace(
    "    if (loadingOverlay) loadingOverlay.style.display = 'flex';\n    db.ref",
    "    const _ov = document.getElementById('loadingOverlay');\n    if (_ov) _ov.style.display = 'flex';\n    db.ref"
)

# Replace all remaining bare loadingOverlay refs in the functions we didn't touch manually
# Use a targeted approach per-function to avoid corrupting the saveAndPublish block
def fix_overlay(text):
    # Replace patterns like: if (loadingOverlay) loadingOverlay.style.display = '...'
    return re.sub(
        r"\bif\s*\(loadingOverlay\)\s+loadingOverlay\.style\.display\s*=\s*'(none|flex)';",
        lambda m: f"{{ const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = '{m.group(1)}'; }}",
        text
    )

content = fix_overlay(content)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("Done.")
