const fs = require('fs');
let text = fs.readFileSync('users_dump.json', 'utf16le');
if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
const data = JSON.parse(text);

const currentPremiosUsers = data;
try {
    const sortedKeys = Object.keys(currentPremiosUsers).sort((a, b) => {
        const nameA = (currentPremiosUsers[a].fullName || currentPremiosUsers[a].firstName || '').toUpperCase();
        const nameB = (currentPremiosUsers[b].fullName || currentPremiosUsers[b].firstName || '').toUpperCase();
        return nameA.localeCompare(nameB);
    });
    console.log('Sort passed');
    
    sortedKeys.forEach(uid => {
        const user = currentPremiosUsers[uid];
        if(user.role === 'supervisor') return;
        
        const wallet = user.wallet || {};
        const passes = wallet.day_passes || {};
        
        let disponibles = 0;
        let usados = 0;
        let expirados = 0;
        const now = new Date().getTime();

        let needsUpdate = false;
        Object.keys(passes).forEach(pid => {
            const p = passes[pid];
            if (p.status === 'disponible' && now > p.expires_at) {
                p.status = 'expirado';
                needsUpdate = true;
            }
            if (p.status === 'disponible') disponibles++;
            else if (p.status === 'usado') usados++;
            else if (p.status === 'expirado') expirados++;
        });
    });
    console.log('forEach passed');
} catch(e) {
    console.error('ERROR:', e);
}
