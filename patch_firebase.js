const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/users.json', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const users = JSON.parse(data);
        const updates = {};
        
        for (let uid in users) {
            const u = users[uid];
            if (!u.wallet) {
                updates[uid + '/wallet/initialized'] = true;
            }
        }
        
        if (Object.keys(updates).length > 0) {
            const reqData = JSON.stringify(updates);
            const req = https.request({
                hostname: 'powerline-mvg-default-rtdb.firebaseio.com',
                path: '/users.json',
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
            console.log('All users already have wallets.');
        }
    });
});
