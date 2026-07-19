const https = require('https');
const dbUrl = 'powerline-mvg-default-rtdb.firebaseio.com';

https.get(`https://${dbUrl}/users.json`, (res) => {
    let data = '';
    res.on('data', chunk => { data += chunk; });
    res.on('end', () => {
        const users = JSON.parse(data);
        if (!users) {
            console.log("No users found.");
            return;
        }
        
        const updates = {};
        let count = 0;
        Object.keys(users).forEach(uid => {
            if (users[uid].role === 'mod') {
                updates[`${uid}/role`] = 'admin';
                count++;
            }
        });
        
        if (count === 0) {
            console.log("No 'mod' users found to migrate.");
            return;
        }
        
        const reqData = JSON.stringify(updates);
        const options = {
            hostname: dbUrl,
            path: '/users.json',
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': reqData.length
            }
        };
        
        const req = https.requestá(options, (patchRes) => {
            patchRes.on('data', () => {});
            patchRes.on('end', () => {
                console.log(`Successfully migrated ${count} users from 'mod' to 'admin'.`);
            });
        });
        
        req.write(reqData);
        req.end();
    });
});
