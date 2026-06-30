import sys

with open("generator.js", "r", encoding="utf-8") as f:
    c = f.read()

target = """    currentGeneratorWeekStr = weekInput; // ej: "2026-W24"
    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;
    
    { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }"""

insertion = """
    // Check for draft
    try {
        const snapDraft = await firebase.database().ref('horarios_borradores/' + weekId).once('value');
        if (snapDraft.exists() && snapDraft.val().grid) {
            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }
            const cargarBorrador = confirm('Existe un borrador guardado para esta semana.\\n\\n[OK] Cargar el borrador\\n[Cancelar] Generar un horario nuevo desde cero');
            if (cargarBorrador) {
                window.loadDraftHorario(weekId, weekInput);
                return;
            }
            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }
        }
    } catch (e) {
        console.error("Error checking for draft:", e);
    }
"""

if target in c:
    c = c.replace(target, target + insertion)
    with open("generator.js", "w", encoding="utf-8") as f:
        f.write(c)
    print("Injected draft check successfully.")
else:
    print("Could not find target block to inject draft check.")
