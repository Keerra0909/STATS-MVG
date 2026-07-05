const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: "https://powerline-mvg-default-rtdb.firebaseio.com"
    });
}

const db = admin.database();

async function fixPetitions() {
    const snap = await db.ref('peticiones').once('value');
    if (!snap.exists()) return;
    let updates = {};
    let count = 0;
    snap.forEach(child => {
        const p = child.val();
        if (p.reason && p.reason.includes('Auto-generado') && p.status === 'PENDIENTE') {
            updates[child.key + '/status'] = 'APROBADA';
            count++;
        }
    });
    if (count > 0) {
        await db.ref('peticiones').update(updates);
        console.log('Fixed ' + count + ' petitions.');
    } else {
        console.log('No petitions to fix.');
    }
    process.exit(0);
}

fixPetitions();
