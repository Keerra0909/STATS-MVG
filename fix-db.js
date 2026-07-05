const fs = require('fs');
const DB_URL = 'https://powerline-mvg-default-rtdb.firebaseio.com';
async function fix() {
    const res = await fetch(DB_URL + '/peticiones.json');
    const pets = await res.json();
    let count = 0;
    for (let k in pets) {
        if (pets[k].reason && pets[k].reason.includes('Day Pass')) {
            if (pets[k].type !== 'dia_libre') {
                await fetch(DB_URL + '/peticiones/' + k + '.json', {
                    method: 'PATCH',
                    body: JSON.stringify({ type: 'dia_libre' })
                });
                count++;
            }
        } else if (pets[k].type === 'vacaciones') {
            // Also fix Michelle who has empty reason but is likely a day pass
            if (pets[k].name === 'MICHELLE' && pets[k].dates && pets[k].dates.length === 1) {
                await fetch(DB_URL + '/peticiones/' + k + '.json', {
                    method: 'PATCH',
                    body: JSON.stringify({ type: 'dia_libre' })
                });
                count++;
            }
        }
    }
    console.log('Fixed ' + count + ' records.');
}
fix();
