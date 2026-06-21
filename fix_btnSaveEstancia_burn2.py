import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"(// Create\n\s*db\.ref\('estancias'\)\.push\(payload\)\.then\(\(\) => \{\n\s*)(if \(payload\.type === 'Day Pass' && payload\.wonWeek && payload\.employeeId && payload\.employeeId !== 'SUPERVISOR'\) \{\n\s*if \(payload\.wonWeek\.startsWith\('-'\)\) \{\n\s*db\.ref\('users/' \+ payload\.employeeId \+ '/wallet/day_passes/' \+ payload\.wonWeek\)\.update\(\{ status: 'usado' \}\);\n\s*\} else if \(payload\.wonWeek\.startsWith\('sem_'\) \|\| payload\.wonWeek\.startsWith\('manual_'\)\) \{\n\s*db\.ref\('users/' \+ payload\.employeeId \+ '/wallet/day_passes'\)\.once\('value'\)\.then\(snap => \{\n\s*if \(snap\.exists\(\)\) \{\n\s*let foundPid = null;\n\s*snap\.forEach\(child => \{\n\s*if \(child\.val\(\)\.id === payload\.wonWeek\) foundPid = child\.key;\n\s*\}\);\n\s*if \(foundPid\) \{\n\s*db\.ref\('users/' \+ payload\.employeeId \+ '/wallet/day_passes/' \+ foundPid\)\.update\(\{ status: 'usado' \}\);\n\s*\}\n\s*\}\n\s*\}\);\n\s*\}\n\s*\})"

replacement = '''if (payload.paymentMethod === 'Premio' && payload.employeeId && payload.employeeId !== 'SUPERVISOR') {
                    let passesToProcess = [];
                    if (payload.wonWeeks && Array.isArray(payload.wonWeeks)) {
                        passesToProcess = payload.wonWeeks;
                    } else if (payload.wonWeek) {
                        passesToProcess = [payload.wonWeek];
                    }
                    passesToProcess.forEach(passId => {
                        if (passId.startsWith('-')) {
                            db.ref('users/' + payload.employeeId + '/wallet/day_passes/' + passId).update({ status: 'usado' });
                        } else if (passId.startsWith('sem_') || passId.startsWith('manual_')) {
                            db.ref('users/' + payload.employeeId + '/wallet/day_passes').once('value').then(snap => {
                                if (snap.exists()) {
                                    let foundPid = null;
                                    snap.forEach(child => {
                                        if (child.val().id === passId) foundPid = child.key;
                                    });
                                    if (foundPid) {
                                        db.ref('users/' + payload.employeeId + '/wallet/day_passes/' + foundPid).update({ status: 'usado' });
                                    }
                                }
                            });
                        }
                    });
                }'''

text_new = re.sub(target_pattern, r'\g<1>' + replacement, text, flags=re.DOTALL)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text_new)

if text_new == text:
    print('Failed to replace.')
else:
    print('Successfully updated btnSaveEstancia burn logic.')
