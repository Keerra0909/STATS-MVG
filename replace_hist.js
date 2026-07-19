const fs = require('fs');
let content = fs.readFileSync('app.ts', 'utf8');
const startStr = '// 1) Generar registro histórico en "history_sessions/"';
const endStr = "db.ref('history_sessions/' + historyKey).set(historyPayload)";

const startIdx = content.indexOf(startStr);
const endIdx = content.indexOf(endStr);

if (startIdx !== -1 && endIdx !== -1) {
    const before = content.substring(0, startIdx);
    const after = content.substring(endIdx + endStr.length);
    const replacement = `// 1) Generar registro histórico para el Dashboard
                            const historicoPayload = mainData.filter(r => r.name !== '');
                            db.ref('historico/' + currentLobby + '/' + todayStr).set(historicoPayload).catch(err => console.error(err));
                            
                            if (typeof linksData !== 'undefined') db.ref('historico_links/' + currentLobby + '/' + todayStr).set(linksData).catch(err => console.error(err));
                            if (typeof reportsData !== 'undefined') db.ref('historico_reports/' + currentLobby + '/' + todayStr).set(reportsData).catch(err => console.error(err));
                            if (typeof diamantesData !== 'undefined') db.ref('historico_diamantes/' + currentLobby + '/' + todayStr).set(diamantesData).catch(err => console.error(err));
                            if (typeof peticionesData !== 'undefined') db.ref('historico_peticiones/' + currentLobby + '/' + todayStr).set(peticionesData).catch(err => console.error(err));
                            
                            Promise.resolve()`;
                            
    fs.writeFileSync('app.ts', before + replacement + after, 'utf8');
    console.log('Replaced successfully');
} else {
    console.log('Could not find indices', startIdx, endIdx);
}
