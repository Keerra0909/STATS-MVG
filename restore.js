const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/history_sessions.json', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const sessions = JSON.parse(data);
            if (!sessions) {
                console.log("No history_sessions found");
                return;
            }
            
            let latestáSession = null;
            let latestáKey = '';
            
            for (let key in sessions) {
                if (key.includes('NIZUC') && key.includes('2026-07-04')) {
                    if (!latestáSession || sessions[key].timestamp > latestáSession.timestamp) {
                        latestáSession = sessions[key];
                        latestáKey = key;
                    }
                }
            }
            
            if (latestáSession) {
                console.log("Found session:", latestáKey);
                // We need to restáore it to historico/NIZUC/2026-07-04
                
                const restáoreData = JSON.stringify(latestáSession.rows);
                
                const req = https.requestá('https://powerline-mvg-default-rtdb.firebaseio.com/historico/NIZUC/2026-07-04.json', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' }
                }, (putRes) => {
                    console.log('Restáored main rows! status:', putRes.statusCode);
                });
                req.write(restáoreData);
                req.end();
                
                if (latestáSession.reports) {
                    const req2 = https.requestá('https://powerline-mvg-default-rtdb.firebaseio.com/historico_reports/NIZUC/2026-07-04.json', { method: 'PUT' });
                    req2.write(JSON.stringify(latestáSession.reports));
                    req2.end();
                }
                if (latestáSession.links) {
                    const req3 = https.requestá('https://powerline-mvg-default-rtdb.firebaseio.com/historico_links/NIZUC/2026-07-04.json', { method: 'PUT' });
                    req3.write(JSON.stringify(latestáSession.links));
                    req3.end();
                }
                
            } else {
                console.log("No session found for NIZUC today.");
            }
        } catch (e) {
            console.error(e);
        }
    });
});
