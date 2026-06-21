# -*- coding: utf-8 -*-
with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix 1: deleteEstancia
old_delete_logic = '''if (est && est.type === 'Day Pass' && est.employeeId && est.employeeId !== 'SUPERVISOR' && est.wonWeek) {
                // Return pass regardless of whether it was PENDIENTE or APROBADA
                const passId = est.wonWeek;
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
            }'''

new_delete_logic = '''if (est && est.employeeId && est.employeeId !== 'SUPERVISOR' && est.paymentMethod !== 'Tarifa') {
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

text = text.replace(old_delete_logic, new_delete_logic)

# Fix 2: renderEstancias (strip reasons)
old_render_logic = '''let wonWeekStr = '';
        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {
            wonWeekStr = req.wonWeekLabels.join(', ');
        } else {
            wonWeekStr = req.wonWeekLabel || '';
            if (!wonWeekStr) {
                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {
                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');
                } else {
                    wonWeekStr = req.wonWeek || req.weeks || '';
                }
            }
        }'''

new_render_logic = '''let wonWeekStr = '';
        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {
            wonWeekStr = req.wonWeekLabels.map(label => {
                let parts = label.split(' - ');
                if (parts.length > 2) {
                    return parts[0] + ' - ' + parts[1];
                }
                return label;
            }).join(', ');
        } else {
            wonWeekStr = req.wonWeekLabel || '';
            if (!wonWeekStr) {
                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {
                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');
                } else {
                    wonWeekStr = req.wonWeek || req.weeks || '';
                }
            }
            let parts = wonWeekStr.split(' - ');
            if (parts.length > 2) {
                wonWeekStr = parts[0] + ' - ' + parts[1];
            }
        }'''

# Replace exactly 2 occurrences (renderEstancias and downloadEstanciaFormat)
text = text.replace(old_render_logic, new_render_logic)

# Fix 3: Remove the old string-splitting reason-strip logic in downloadEstanciaFormat
# Since I already updated both blocks to properly strip the reason during mapping/fallback,
# the old block if (wonWeekStr.includes(' - ')) { ... } inside downloadEstanciaFormat should be removed.
old_strip_logic = '''if (wonWeekStr.includes(' - ')) {
            const parts = wonWeekStr.split(' - ');
            if (parts.length > 1) {
                parts.pop(); // remove the reason (the last part)
                wonWeekStr = parts.join(' - ');
            } else {
                wonWeekStr = parts[0];
            }
        }'''

text = text.replace(old_strip_logic, '')

# Fix 4: Move formatWeekRange to format each item before joining in downloadEstanciaFormat
# BUT WAIT: Instead of moving formatWeekRange, we can simply apply it right before setting to the cell!
# But since we have multiple comma separated values, formatWeekRange fails if it's applied on the JOINED string.
# Let's fix formatWeekRange so that it splits by ', ', formats each, and re-joins!
old_format_call = '''ws.getCell('N10').value = formatWeekRange(wonWeekStr);'''
new_format_call = '''ws.getCell('N10').value = wonWeekStr.split(', ').map(part => formatWeekRange(part.trim())).join(', ');'''
text = text.replace(old_format_call, new_format_call)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text)

print('Successfully applied final fixes.')
