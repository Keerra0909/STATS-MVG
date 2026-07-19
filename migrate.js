const fs = require('fs');
const DB_URL = 'https://powerline-mvg-default-rtdb.firebaseio.com';
async function migrate() {
    const res = await fetch(DB_URL + '/vacaciones.json');
    const oldVac = await res.json();
    if (!oldVac) { console.log('No old vacaciones to migrate.'); return; }
    
    let count = 0;
    for (let k in oldVac) {
        let v = oldVac[k];
        
        // Push to peticiones
        await fetch(DB_URL + '/peticiones/' + k + '.json', {
            method: 'PUT',
            body: JSON.stringify({
                name: v.name || 'Desconocido',
                type: 'dia_libre', // By default, old ones were often day passes or dia libre. Let's look at dates.length
                dates: [v.date],
                reason: v.reason || 'Migrado del sistema anterior',
                status: v.status || 'PENDIENTE',
                timestamp: v.timestamp || Date.now()
            })
        });
        count++;
    }
    console.log('Migrated ' + count + ' records.');
}
migrate();
