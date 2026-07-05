import re

with open("app.ts", "r", encoding="utf-8") as f:
    content = f.read()

# The block to replace:
# const timestamp = Date.now();
# ...
# db.ref('history_sessions/' + historyKey).set(historyPayload)

pattern = re.compile(r'// 1\) Generar registro histórico en "history_sessions/".*?\.set\(historyPayload\)', re.DOTALL)

replacement = r"""// 1) Generar registro histórico para el Dashboard (Panel Supervisor)
                            const historicoPayload = mainData.filter(r => r.name !== '');
                            db.ref('historico/' + currentLobby + '/' + todayStr).set(historicoPayload)
                                .catch(err => console.error('[Firebase] Error archiving mainData:', err));
                            
                            if (typeof linksData !== 'undefined') {
                                db.ref('historico_links/' + currentLobby + '/' + todayStr).set(linksData)
                                    .catch(err => console.error('[Firebase] Error archiving links:', err));
                            }
                            if (typeof reportsData !== 'undefined') {
                                db.ref('historico_reports/' + currentLobby + '/' + todayStr).set(reportsData)
                                    .catch(err => console.error('[Firebase] Error archiving reports:', err));
                            }
                            if (typeof diamantesData !== 'undefined') {
                                db.ref('historico_diamantes/' + currentLobby + '/' + todayStr).set(diamantesData)
                                    .catch(err => console.error('[Firebase] Error archiving diamantes:', err));
                            }
                            if (typeof peticionesData !== 'undefined') {
                                db.ref('historico_peticiones/' + currentLobby + '/' + todayStr).set(peticionesData)
                                    .catch(err => console.error('[Firebase] Error archiving peticiones:', err));
                            }
                            
                            // Fake a resolved promise to continue the chain
                            Promise.resolve()"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    with open("app.ts", "w", encoding="utf-8") as f:
        f.write(content)
    print("Replaced history_sessions with historico correctly.")
else:
    print("Could not find the history_sessions block to replace.")
