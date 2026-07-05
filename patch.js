const fs = require('fs');
let code = fs.readFileSync('generator.js', 'utf8');
const oldBlock = \        // FASE 1.5: Procesar Peticiones (Das Libres y Vacaciones Aprobadas)
        Object.values(peticionesData).forEach(pet => {
            if(pet.status === 'APROBADA' && pet.dates) {
                let sName = pet.name.toUpperCase().trim();
                let matchedName = Object.keys(generatedSchedule).find(k => k.toUpperCase().trim() === sName);
                if (matchedName && vac.start && vac.end) {
                    let startD = new Date(vac.start + 'T12:00:00');
                    let endD = new Date(vac.end + 'T12:00:00');
                    weekDates.forEach(d => {
                        let currentD = new Date(d + 'T12:00:00');
                        if (currentD >= startD && currentD <= endD) {
                            generatedSchedule[matchedName][d] = { 
                                lobby: null, 
                                role: vac.type || 'Descanso',
                                isOff: true, 
                                isException: true 
                            };
                            stats[matchedName].daysOffAssigned++;
                        }
                    });
                }
            }
        });\;

const newBlock = \        // FASE 1.5: Procesar Peticiones (Das Libres y Vacaciones Aprobadas)
        Object.values(peticionesData).forEach(pet => {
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
        });\;

// We have to be careful with encoding ( vs ). We will use regex to replace.
const regex = /\/\/ FASE 1\.5: Procesar Peticiones[\s\S]*?stats\[matchedName\]\.daysOffAssigned\+\+;\s*\}\s*\);\s*\}\s*\}\s*\);\s*\}/;
code = code.replace(regex, newBlock.trim());
fs.writeFileSync('generator.js', code);
console.log('patched generator.js');

