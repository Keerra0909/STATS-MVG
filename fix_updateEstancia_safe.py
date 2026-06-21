# -*- coding: utf-8 -*-
import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"window\.updateEstanciaStatus = function\(id, newStatus\) \{.*?\}\);\n\s*\}\n\s*\};\n"
match = re.search(target_pattern, text, flags=re.DOTALL)
if not match:
    print('Failed to match target pattern.')
    exit(1)

target_str = match.group(0)

replacement = '''window.updateEstanciaStatus = function(id, newStatus) {
    if(confirm('\\u00bfCambiar estado a ' + newStatus + '?')) {
        if(loadingOverlay) loadingOverlay.style.display = 'flex';
        db.ref('estancias/' + id).update({ status: newStatus }).then(function() {
            var est = estanciasData[id];
            estanciasData[id].status = newStatus;

            // Helper to refund or burn passes
            function processPasses(statusAction) {
                const uid = est.employeeId;
                if (!uid || uid === 'SUPERVISOR' || est.paymentMethod === 'Tarifa') return;
                
                let passesToProcess = [];
                if (est.wonWeeks && Array.isArray(est.wonWeeks)) {
                    passesToProcess = est.wonWeeks;
                } else if (est.wonWeek) {
                    passesToProcess = [est.wonWeek];
                }
                
                if (passesToProcess.length === 0) return;
                
                passesToProcess.forEach(passId => {
                    if (passId.startsWith('-')) {
                        db.ref('users/' + uid + '/wallet/day_passes/' + passId).update({ status: statusAction });
                    } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {
                        db.ref('users/' + uid + '/wallet/day_passes').once('value').then(snap => {
                            if (snap.exists()) {
                                let foundPid = null;
                                snap.forEach(child => { if (child.val().id === passId) foundPid = child.key; });
                                if (foundPid) db.ref('users/' + uid + '/wallet/day_passes/' + foundPid).update({ status: statusAction });
                            }
                        });
                    }
                });
            }

            // If rejected, refund the passes
            if (newStatus === 'RECHAZADA' || newStatus === 'CANCELADA') {
                processPasses('disponible');
            }

            // If approved, burn the passes
            if (newStatus === 'APROBADA') {
                processPasses('usado');
            }

            if (newStatus === 'APROBADA' && !estanciasData[id].autoRequestGenerated) {
                var est = estanciasData[id];
                var isDayPass = est.type === 'Day Pass';
                var nights = 1;
                if (!isDayPass && est.dateStart && est.dateEnd) {
                    var msPerDay = 1000 * 60 * 60 * 24;
                    var dStart = new Date(est.dateStart + 'T00:00:00');
                    var dEnd   = new Date(est.dateEnd   + 'T00:00:00');
                    nights = Math.max(1, Math.round((dEnd - dStart) / msPerDay));
                }
                var reqType = nights < 3 ? 'D\\u00edas de descanso' : 'Vacaciones';
                var autoPayload = {
                    name: est.name,
                    start: est.dateStart || est.date || '',
                    end: est.dateEnd || est.dateStart || est.date || '',
                    reason: 'Auto-generado: aprobaci\\u00f3n de ' + est.type + ' en ' + (est.hotel || ''),
                    type: reqType,
                    status: 'PENDIENTE',
                    timestamp: Date.now(),
                    fromEstanciaId: id
                };
                db.ref('vacaciones').push(autoPayload).then(function() {
                    db.ref('estancias/' + id).update({ autoRequestGenerated: true });
                    estanciasData[id].autoRequestGenerated = true;
                });
            }

            renderEstancias();
            if(loadingOverlay) loadingOverlay.style.display = 'none';
        }).catch(function(err) {
            console.error(err);
            alert('Error al actualizar el estado: ' + err.message);
            if(loadingOverlay) loadingOverlay.style.display = 'none';
        });
    }
};
'''

text_new = text.replace(target_str, replacement)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text_new)

if text_new == text:
    print('Failed to replace.')
else:
    print('Successfully updated updateEstanciaStatus.')
