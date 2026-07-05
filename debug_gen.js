const fs = require('fs');
const DB_URL = 'https://powerline-mvg-default-rtdb.firebaseio.com';

async function fetchAll() {
    const [users, limites, afectos, excepciones, historico, supDescanso, peticiones] = await Promise.all([
        fetch(DB_URL + '/users.json').then(r=>r.json()),
        fetch(DB_URL + '/horario_settings/limites.json').then(r=>r.json()),
        fetch(DB_URL + '/horario_settings/afectos_semana/2026-W26.json').then(r=>r.json()), // mock week
        fetch(DB_URL + '/horario_settings/excepciones.json').then(r=>r.json()),
        fetch(DB_URL + '/historico.json').then(r=>r.json()),
        fetch(DB_URL + '/horario_settings/sup_descanso/2026-W26.json').then(r=>r.json()),
        fetch(DB_URL + '/peticiones.json').then(r=>r.json())
    ]);
    return {users, limites, afectos, excepciones, historico, supDescanso, peticiones};
}

fetchAll().then(data => {
    // Mock the code
    let code = fs.readFileSync('generator.js', 'utf8');
    
    // We only care about up to FASE 1.5 to see if it crashes.
    // Let's just run FASE 1.5 isolated.
    const weekDates = ['2026-06-22', '2026-06-23', '2026-06-24', '2026-06-25', '2026-06-26', '2026-06-27', '2026-06-28'];
    const generatedSchedule = {};
    const stats = {};
    if(data.users) {
        Object.values(data.users).forEach(u => {
            if(u.role==='Vendedor') {
                generatedSchedule[u.name] = {};
                stats[u.name] = {daysOffAssigned: 0};
                weekDates.forEach(d => generatedSchedule[u.name][d] = {role: 'Trabajando'});
            }
        });
    }

    // FASE 1.5
    try {
        Object.values(data.peticiones || {}).forEach(pet => {
            if(pet.status === 'APROBADA' && pet.dates && Array.isArray(pet.dates)) {
                let sName = pet.name.toUpperCase().trim();
                let matchedName = Object.keys(generatedSchedule).find(k => k.toUpperCase().trim() === sName);
                if (matchedName) {
                    pet.dates.forEach(dStr => {
                        if (weekDates.includes(dStr)) {
                            let roleStr = pet.type === 'vacaciones' ? 'Vacaciones' : 'Descanso';
                            generatedSchedule[matchedName][dStr] = { 
                                lobby: null, 
                                role: roleStr,
                                isOff: true, 
                                isException: true 
                            };
                            stats[matchedName].daysOffAssigned++;
                        }
                    });
                }
            }
        });
        console.log('FASE 1.5 SUCCESS');
    } catch(e) {
        console.log('FASE 1.5 CRASH:', e.message);
    }
});
