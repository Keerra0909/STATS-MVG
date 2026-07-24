const fs = require('fs');
let code = fs.readFileSync('generator.js', 'utf8');

// 1. Reemplazar la inicialización de generatedSchedule y stats
const initTarget = `        generatedSchedule = {};

        let stats = {};

        sellers.forEach(s => {

            generatedSchedule[s.name] = {};

            weekDates.forEach(d => {

                generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };

            });`;

const initReplacement = `        let stats = {};

        if (!onlyRoles) {
            generatedSchedule = {};

            sellers.forEach(s => {
                generatedSchedule[s.name] = {};
                weekDates.forEach(d => {
                    generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };
                });
            });
        } else {
            // BACKUP OF CURRENT WINDOW STATE
            generatedSchedule = JSON.parse(JSON.stringify(window.vendorSchedule || {}));
            sellers.forEach(s => {
                if (!generatedSchedule[s.name]) generatedSchedule[s.name] = {};
            });
        }

        sellers.forEach(s => {`;

code = code.replace(initTarget, initReplacement);

// 2. Modificar la recolección de stats
const statsTarget = `            stats[s.name] = {

                daysOffNeeded: needed,

                hasFixedDaysOff: false,

                daysOffAssigned: 0,

                daysWorked: 0,

                roles: { '6am': 0, '7am': 0, 'Cierre': 0, 'E': 0, 'EA': 0 },

                lobbies: { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 }

            };

        });`;

const statsReplacement = `            stats[s.name] = {
                daysOffNeeded: needed,
                hasFixedDaysOff: false,
                daysOffAssigned: 0,
                daysWorked: 0,
                roles: { '6am': 0, '7am': 0, 'Cierre': 0, 'E': 0, 'EA': 0, 'EA_Cierre': 0 },
                lobbies: { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 }
            };

            if (onlyRoles) {
                weekDates.forEach(d => {
                    let cell = generatedSchedule[s.name][d];
                    if (!cell) return;
                    if (cell.isOff) {
                        stats[s.name].daysOffAssigned++;
                    } else {
                        if (cell.lobby) {
                            stats[s.name].lobbies[cell.lobby] = (stats[s.name].lobbies[cell.lobby] || 0) + 1;
                        }
                        if (!cell.isException && cell.role !== 'Normal' && cell.role !== 'Descanso') {
                            cell.role = 'Normal'; // WIPE ROLES
                        }
                        if (cell.role !== 'Normal' && cell.role !== 'Descanso') {
                            stats[s.name].roles[cell.role] = (stats[s.name].roles[cell.role] || 0) + 1;
                        }
                    }
                });
            }
        });`;

code = code.replace(statsTarget, statsReplacement);

// 3. Envolver FASE 1 hasta FASE 4 en if (!onlyRoles)
const fase1Target = `        // FASE 1: Procesar Excepciones (Reglas Globales)`;
const fase1Replacement = `        if (!onlyRoles) {
        // FASE 1: Procesar Excepciones (Reglas Globales)`;
code = code.replace(fase1Target, fase1Replacement);

const fase5Target = `        // FASE 5: Turnos Especiales`;
const fase5Replacement = `        } // FIN DE if (!onlyRoles)
        
        // FASE 5: Turnos Especiales`;
code = code.replace(fase5Target, fase5Replacement);

// 4. Exponer window.autoFillRoles
const autoFillFunc = `

window.autoFillRoles = async function() {
    if (!window.vendorSchedule) return alert("Primero debes generar o cargar un horario.");
    if (!confirm("Esto borrará todos los encargados, earlys y cierres actuales y los volverá a repartir equitativamente basados en los descansos y lobbys que tienes configurados.\\n\\n¿Deseas continuar?")) return;
    
    // Mostramos overlay
    const _ov2 = document.getElementById('loadingOverlay'); 
    if (_ov2) _ov2.style.display = 'flex';
    
    setTimeout(async () => {
        // Ejecutamos generación parcial
        await window.generateHorarioSemanal(true);
    }, 100);
};
`;

code = code + autoFillFunc;

fs.writeFileSync('generator.js', code);
console.log('generator.js patched successfully!');
