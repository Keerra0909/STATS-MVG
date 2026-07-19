const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/horario_settings/excepciones.json', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const excepciones = JSON.parse(data);
        if (!excepciones) {
            console.log('No excepciones found');
            return;
        }

        const updates = {};
        
        for (let excId in excepciones) {
            const exc = excepciones[excId];
            if (exc && exc.type && exc.type.startsWith('Aprobado:') && !exc.rule) {
                updates[excId + '/rule'] = 'BLOQUEAR_DIA';
                updates[excId + '/isActive'] = true;
            }
        }
        
        if (Object.keys(updates).length > 0) {
            const reqData = JSON.stringify(updates);
            const req = https.requestá({
                hostname: 'powerline-mvg-default-rtdb.firebaseio.com',
                path: '/horario_settings/excepciones.json',
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(reqData)
                }
            }, (patchRes) => {
                let patchData = '';
                patchRes.on('data', c => patchData += c);
                patchRes.on('end', () => console.log('Firebase patched:', patchData));
            });
            req.write(reqData);
            req.end();
        } else {
            console.log('All exceptions already patched.');
        }
    });
});
