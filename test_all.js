const https = require('https');
https.get('https://powerline-mvg-default-rtdb.firebaseio.com/users.json', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const users = JSON.parse(data);
        for (let uid in users) {
            const u = users[uid];
            if (u.wallet && u.wallet.day_passes) {
                const type = typeof u.wallet.day_passes;
                const isArray = Array.isArray(u.wallet.day_passes);
                console.log('UID:', uid, 'Name:', u.firstName, 'Type:', type, isArray ? 'Array' : '');
            }
        }
    });
});
