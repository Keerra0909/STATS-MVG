const DB_URL = 'https://powerline-mvg-default-rtdb.firebaseio.com';
async function check() {
    const res = await fetch(DB_URL + '/peticiones.json');
    const pet = await res.json();
    for (const key in pet) {
        const p = pet[key];
        if (p.status === 'APROBADA') {
            if (!p.name || typeof p.name !== 'string') {
                console.log('BAD RECORD:', key, p);
            }
        }
    }
    console.log('check done');
}
check();
