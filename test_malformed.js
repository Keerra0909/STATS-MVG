const https = require('https');
https.get('https://powerline-mvg-default-rtdb.firebaseio.com/users.json', (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const users = JSON.parse(data);
        for (let uid in users) {
            const u = users[uid];
            if (typeof u !== 'object' || u === null) {
                console.log('Malformed user:', uid, u);
            }
        }
        console.log('Done checking users');
    });
});
