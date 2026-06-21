import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"(window\.deleteEstancia = function\(id\) \{.*?\n\s*if\(confirm\('Seguro que deseas eliminar esta solicitud de estancia\?'\)\) \{\n\s*if\(loadingOverlay\) loadingOverlay\.style\.display = 'flex';\n\s*db\.ref\('estancias/' \+ id\)\.remove\(\)\.then\(\(\) => \{\n\s*var est = estanciasData\[id\];\n\s*)(if \(est && est\.type === 'Day Pass' && est\.employeeId && est\.employeeId !== 'SUPERVISOR' && est\.wonWeek\) \{.*?\n\s*\})(\n\s*// Delete associated auto-generated vacation request if it exists)"

match = re.search(target_pattern, text, flags=re.DOTALL)
if match:
    replacement = '''if (est && est.employeeId && est.employeeId !== 'SUPERVISOR' && est.paymentMethod !== 'Tarifa') {
                let passesToProcess = [];
                if (est.wonWeeks && Array.isArray(est.wonWeeks)) {
                    passesToProcess = est.wonWeeks;
                } else if (est.wonWeek) {
                    passesToProcess = [est.wonWeek];
                }
                passesToProcess.forEach(passId => {
                    if (passId.startsWith('-')) {
                        db.ref('users/' + est.employeeId + '/wallet/day_passes/' + passId).update({ status: 'disponible' });
                    } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {
                        db.ref('users/' + est.employeeId + '/wallet/day_passes').once('value').then(snap => {
                            if (snap.exists()) {
                                let foundPid = null;
                                snap.forEach(child => { if (child.val().id === passId) foundPid = child.key; });
                                if (foundPid) db.ref('users/' + est.employeeId + '/wallet/day_passes/' + foundPid).update({ status: 'disponible' });
                            }
                        });
                    }
                });
            }'''
    
    new_text = text.replace(match.group(2), replacement)
    
    with open('historico.js', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print('Successfully updated deleteEstancia logic.')
else:
    print('Regex match failed.')
