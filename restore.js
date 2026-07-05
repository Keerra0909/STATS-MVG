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
            
            let latestSession = null;
            let latestKey = '';
            
            for (let key in sessions) {
                if (key.includes('NIZUC') && key.includes('2026-07-04')) {
                    if (!latestSession || sessions[key].timestamp > latestSession.timestamp) {
                        latestSession = sessions[key];
                        latestKey = key;
                    }
                }
            }
            
            if (latestSession) {
                console.log("Found session:", latestKey);
                // We need to restore it to historico/NIZUC/2026-07-04
                
                const restoreData = JSON.stringify(latestSession.rows);
                
                const req = https.request('https://powerline-mvg-default-rtdb.firebaseio.com/historico/NIZUC/2026-07-04.json', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' }
                }, (putRes) => {
                    console.log('Restored main rows! status:', putRes.statusCode);
                });
                req.write(restoreData);
                req.end();
                
                if (latestSession.reports) {
                    const req2 = https.request('https://powerline-mvg-default-rtdb.firebaseio.com/historico_reports/NIZUC/2026-07-04.json', { method: 'PUT' });
                    req2.write(JSON.stringify(latestSession.reports));
                    req2.end();
                }
                if (latestSession.links) {
                    const req3 = https.request('https://powerline-mvg-default-rtdb.firebaseio.com/historico_links/NIZUC/2026-07-04.json', { method: 'PUT' });
                    req3.write(JSON.stringify(latestSession.links));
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
