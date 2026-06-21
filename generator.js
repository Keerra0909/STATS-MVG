// ==========================================
// GENERATOR.JS - Algoritmo Generador de Horarios
// ==========================================

let generatedSchedule = null; // Stores the draft schedule
let currentGeneratorWeekStr = null;

document.addEventListener('DOMContentLoaded', () => {
    const btnGen = document.getElementById('btnGenerarHorario');
    if (btnGen) {
        btnGen.addEventListener('click', () => {
            if (typeof window.generateHorarioSemanal === 'function') {
                window.generateHorarioSemanal();
            }
        });
    }
});

// Main function to load published horario for Vendedores
window.loadPublishedHorario = function() {
    const weekInput = document.getElementById('premiosWeekInput') ? document.getElementById('premiosWeekInput').value : '';
    const container = document.getElementById('horarioContent') || document.getElementById('horarioContentArea');
    if (!container) return;
    
    if (!weekInput) {
        container.innerHTML = '<h3 style="color: #9ca3af; text-align: center; margin-top: 3rem;">Selecciona una semana en la parte superior.</h3>';
        return;
    }

    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;
    
    if (loadingOverlay) loadingOverlay.style.display = 'flex';
    db.ref('horarios_publicados/' + weekId).once('value').then(snap => {
        if (loadingOverlay) loadingOverlay.style.display = 'none';
        if (snap.exists() && snap.val().published) {
            const data = snap.val();
            generatedSchedule = data.grid;
            
            // Extract dates from the grid to render
            let sellersList = Object.keys(generatedSchedule);
            if(sellersList.length === 0) return;
            let weekDates = Object.keys(generatedSchedule[sellersList[0]]).sort();
            
            // Re-create sellers array with pseudo-tiers if needed, or just alphabetical
            let sellers = sellersList.map(name => ({name: name, tier: ''}));
            
            renderHorarioGrid(weekDates, sellers, true); // true = readonly
        } else {
            container.innerHTML = '<h3 style="color: #9ca3af; text-align: center; margin-top: 3rem;">Aún no hay un horario publicado para esta semana.</h3>';
        }
    }).catch(err => {
        if (loadingOverlay) loadingOverlay.style.display = 'none';
        console.error(err);
        container.innerHTML = '<h3 style="color: #ef4444; text-align: center; margin-top: 3rem;">Error al cargar el horario.</h3>';
    });
};

// The main function to calculate everything
window.generateHorarioSemanal = async function() {
    const weekInput = document.getElementById('premiosWeekInput') ? document.getElementById('premiosWeekInput').value : '';
    if (!weekInput) return alert('Selecciona una semana en el panel superior.');
    
    currentGeneratorWeekStr = weekInput; // ej: "2026-W24"
    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;
    
    if (loadingOverlay) loadingOverlay.style.display = 'flex';
    
    try {
        // 1. Fetch Data
        const [snapUsers, snapLimites, snapAfectos, snapExcep, snapHist, snapSupDescanso] = await Promise.all([
            db.ref('users').once('value'),
            db.ref('horario_settings/limites').once('value'),
            db.ref(`horario_settings/afectos_semana/${weekId}`).once('value'),
            db.ref('horario_settings/excepciones').once('value'),
            db.ref('historico').once('value'),
            db.ref(`horario_settings/sup_descanso/${weekId}`).once('value')
        ]);

        const usersData = snapUsers.val() || {};
        const limites = snapLimites.val() || {};
        const afectos = snapAfectos.val() || {};
        const excepciones = snapExcep.val() || {};
        const historico = snapHist.val() || {};
        const supDescanso = snapSupDescanso.val() || {};

        // Mapa de día-nombre a índice ISO (Lunes=0, Martes=1...)
        const diasMap = {'Lunes':0,'Martes':1,'Mi\u00e9rcoles':2,'Jueves':3,'Viernes':4,'S\u00e1bado':5,'Domingo':6};
        // Función para saber si el sup de un lobby descansa un día dado (fecha ISO)
        // Ahora soporta múltiples días: supDescanso[lobbyKey].days = ['Lunes', 'Martes', ...]
        function supDescansaHoy(lobbyKey, dateStr) {
            const lobbyData = supDescanso[lobbyKey];
            if (!lobbyData) return false;
            const days = Array.isArray(lobbyData.days) ? lobbyData.days : (lobbyData.days ? [lobbyData.days] : []);
            if (days.length === 0) return false;
            const dayOfWeek = new Date(dateStr + 'T12:00:00').getDay(); // 0=Dom,1=Lun...
            const isoDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // convert to Mon=0
            return days.some(d => (diasMap[d] ?? -1) === isoDay);
        }

        // Calculate Days of the Week
        const year = parseInt(weekInput.substring(0, 4));
        const week = parseInt(weekInput.substring(6));
        const monday = getDateOfISOWeek(week, year);
        
        let weekDates = [];
        for(let i=0; i<7; i++){
            let d = new Date(monday);
            d.setDate(d.getDate() + i);
            weekDates.push(d.toISOString().split('T')[0]);
        }

        // Get active sellers
        let sellers = [];
        const now = new Date();
        Object.keys(usersData).forEach(uid => {
            const u = usersData[uid];
            if (u.role === 'supervisor') return;
            if (u.isActive === false) return;
            const name = (u.firstName || u.name || u.fullName || '').toUpperCase();
            if (!name) return;

            // Calcular antigüedad real al vuelo igual que en historico.js
            let baseAntiguedad = u.antiguedad !== undefined ? u.antiguedad : 0;
            let seniority = baseAntiguedad;
            if (u.antiguedadDate) {
                const savedDate = new Date(u.antiguedadDate);
                const monthsDiff = (now.getFullYear() - savedDate.getFullYear()) * 12 + (now.getMonth() - savedDate.getMonth());
                if (monthsDiff > 0) seniority += monthsDiff;
            }

            sellers.push({ uid, name, totalVentas: 0, totalCierre: 0, seniority });
        });

        // Helper to get dates
        function getDatesForWeek(w, y) {
            const m = getDateOfISOWeek(w, y);
            let dates = [];
            for(let i=0; i<7; i++){
                let d = new Date(m);
                d.setDate(d.getDate() + i);
                dates.push(d.toISOString().split('T')[0]);
            }
            return dates;
        }

        // Determine Previous Week to calculate immediate performance (for TOP assignment)
        const prevWeek = week === 1 ? 52 : week - 1;
        const prevYear = week === 1 ? year - 1 : year;
        const prevWeekDates = getDatesForWeek(prevWeek, prevYear);

        // Aggregate previous week's performance
        const lobbies = ['NIZUC', 'SUNRISE', 'THE GRAND'];
        lobbies.forEach(lobby => {
            if(!historico[lobby]) return;
            prevWeekDates.forEach(date => {
                if(!historico[lobby][date]) return;
                const rows = historico[lobby][date];
                Object.values(rows).forEach(r => {
                    if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;
                    let seller = sellers.find(s => s.name === r.name.toUpperCase());
                    if (seller) {
                        seller.totalVentas += (parseFloat(r.ventas) || 0) + (parseFloat(r.arpon) || 0);
                        seller.totalCierre += (parseFloat(r.cierre) || 0);
                    }
                });
            });
        });

        // Sort to determine Top and Bottom for the IMMEDIATE previous week
        sellers.sort((a,b) => {
            if (b.totalVentas !== a.totalVentas) return b.totalVentas - a.totalVentas;
            return b.totalCierre - a.totalCierre;
        });

        const limitTopN = parseInt(limites.topN) || 5;
        const limitBottomN = parseInt(limites.bottomN) || 5;
        
        sellers.forEach((s, index) => {
            s.ranking = index + 1;
            if (index < limitTopN) s.tier = 'TOP';
            else if (index >= sellers.length - limitBottomN) s.tier = 'BOTTOM';
            else s.tier = 'REGULAR';
        });

        // REGLA: Semanas consecutivas para Bottom
        const limitBottomWeeks = parseInt(limites.bottomWeeks) || 4;
        let pastWeeksData = [];
        let tempYear = year;
        let tempWeek = week;
        for(let w=1; w<=limitBottomWeeks; w++) {
            tempWeek--;
            if(tempWeek <= 0) { tempWeek = 52; tempYear--; }
            pastWeeksData.push({week: tempWeek, year: tempYear});
        }

        let consecutiveBottomCount = {};
        sellers.forEach(s => consecutiveBottomCount[s.name] = 0);

        pastWeeksData.forEach(pw => {
            let pwDates = getDatesForWeek(pw.week, pw.year);
            let pwSellers = sellers.map(s => ({name: s.name, ventas: 0, cierre: 0}));
            lobbies.forEach(lobby => {
                if(!historico[lobby]) return;
                pwDates.forEach(date => {
                    if(!historico[lobby][date]) return;
                    const rows = historico[lobby][date];
                    Object.values(rows).forEach(r => {
                        if(!r.name || r.name === 'VACIO' || r.name === 'DESCANSO') return;
                        let seller = pwSellers.find(s => s.name === r.name.toUpperCase());
                        if (seller) {
                            seller.ventas += (parseFloat(r.ventas) || 0) + (parseFloat(r.arpon) || 0);
                            seller.cierre += (parseFloat(r.cierre) || 0);
                        }
                    });
                });
            });
            pwSellers.sort((a,b) => {
                if (b.ventas !== a.ventas) return b.ventas - a.ventas;
                return b.cierre - a.cierre;
            });
            for(let i = pwSellers.length - limitBottomN; i < pwSellers.length; i++) {
                if(i >= 0 && i < pwSellers.length) {
                    consecutiveBottomCount[pwSellers[i].name]++;
                }
            }
        });

        // Initialize Schedule Grid
        generatedSchedule = {};
        let stats = {};
        sellers.forEach(s => {
            generatedSchedule[s.name] = {};
            weekDates.forEach(d => {
                generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };
            });
            let finalTierForOffs = s.tier;
            if (finalTierForOffs === 'BOTTOM' && consecutiveBottomCount[s.name] < limitBottomWeeks) {
                finalTierForOffs = 'REGULAR'; // Salvado por la regla de semanas consecutivas
            }
            stats[s.name] = {
                daysOffNeeded: (finalTierForOffs === 'TOP' ? parseInt(limites.offTop||1) : (finalTierForOffs === 'REGULAR' ? parseInt(limites.offReg||2) : parseInt(limites.offBottom||3))),
                daysOffAssigned: 0,
                daysWorked: 0,
                roles: { '6am': 0, 'Cierre': 0, 'E': 0, 'EA': 0 },
                lobbies: { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 }
            };
        });

        // FASE 1: Procesar Excepciones (Reglas Globales)
        let vendorRules = {};
        Object.values(excepciones).forEach(exc => {
            if (!exc.vendorName || !exc.rule || exc.isActive === false) return;
            let sName = exc.vendorName.toUpperCase();
            if (!vendorRules[sName]) vendorRules[sName] = [];
            vendorRules[sName].push(exc);
        });

        // FASE 2: Balanceo de Descansos (Day Offs)
        let dailyVolume = {};
        weekDates.forEach(d => {
            dailyVolume[d] = 0;
            if(afectos[d]) {
                dailyVolume[d] += (parseInt(afectos[d].nizuc) || 0) + (parseInt(afectos[d].sunrise) || 0) + (parseInt(afectos[d].grand) || 0);
            }
        });
        
        let daysSortedByVolume = [...weekDates].sort((a,b) => dailyVolume[a] - dailyVolume[b]);

        sellers.forEach(s => {
            let st = stats[s.name];
            let remainingOffs = st.daysOffNeeded - st.daysOffAssigned;
            if (remainingOffs > 0) {
                // Determine days. We want consecutive if remainingOffs > 1.
                // Find a window of `remainingOffs` consecutive days with the lowest combined volume.
                let bestWindow = [];
                let bestVol = Infinity;
                if (remainingOffs === 1) {
                    for(let j = 0; j < daysSortedByVolume.length; j++) {
                        let c = daysSortedByVolume[j];
                        if (!generatedSchedule[s.name][c].isException && !generatedSchedule[s.name][c].isOff) {
                            bestWindow = [c];
                            break;
                        }
                    }
                } else {
                    // Window search
                    for (let i = 0; i <= weekDates.length - remainingOffs; i++) {
                        let windowDays = weekDates.slice(i, i + remainingOffs);
                        let canUse = windowDays.every(d => !generatedSchedule[s.name][d].isException && !generatedSchedule[s.name][d].isOff);
                        if (canUse) {
                            let volSum = windowDays.reduce((sum, d) => sum + dailyVolume[d], 0);
                            if (volSum < bestVol) {
                                bestVol = volSum;
                                bestWindow = windowDays;
                            }
                        }
                    }
                    // Fallback to greedy if no consecutive window is possible
                    if (bestWindow.length === 0) {
                        for(let j = 0; j < daysSortedByVolume.length && bestWindow.length < remainingOffs; j++) {
                            let c = daysSortedByVolume[j];
                            if (!generatedSchedule[s.name][c].isException && !generatedSchedule[s.name][c].isOff) {
                                bestWindow.push(c);
                            }
                        }
                    }
                }

                bestWindow.forEach(d => {
                    generatedSchedule[s.name][d] = { lobby: null, role: 'Descanso', isOff: true, isException: false };
                    st.daysOffAssigned++;
                });
            }
        });

        // Count working days
        sellers.forEach(s => {
            weekDates.forEach(d => {
                if(!generatedSchedule[s.name][d].isOff) stats[s.name].daysWorked++;
            });
        });

        // FASE 3: Asignar Lobbies a Top Performers
        const topSellers = sellers.filter(s => s.tier === 'TOP');
        topSellers.sort((a,b) => b.seniority - a.seniority); // Ordenar por antigüedad para equilibrar
        topSellers.forEach(s => {
            let targetGrand = parseInt(limites.topGrand) || 3;
            let targetSunrise = parseInt(limites.topSunrise) || 2;
            let targetNizuc = parseInt(limites.topNizuc) || 1;
            
            targetGrand -= stats[s.name].lobbies['THE GRAND'];
            targetSunrise -= stats[s.name].lobbies['SUNRISE'];
            targetNizuc -= stats[s.name].lobbies['NIZUC'];

            weekDates.forEach(d => {
                if (!generatedSchedule[s.name][d].isOff && !generatedSchedule[s.name][d].lobby) {
                    if (targetGrand > 0) { generatedSchedule[s.name][d].lobby = 'THE GRAND'; targetGrand--; stats[s.name].lobbies['THE GRAND']++; }
                    else if (targetSunrise > 0) { generatedSchedule[s.name][d].lobby = 'SUNRISE'; targetSunrise--; stats[s.name].lobbies['SUNRISE']++; }
                    else if (targetNizuc > 0) { generatedSchedule[s.name][d].lobby = 'NIZUC'; targetNizuc--; stats[s.name].lobbies['NIZUC']++; }
                    else { generatedSchedule[s.name][d].lobby = 'NIZUC'; } 
                }
            });
        });

        // FASE 4: Distribuir Resto de Vendedores por Volumen y Jerarquía (Equilibrio de Antigüedad)
        const umbral = parseInt(limites.umbral) || 40;
        const restSellers = sellers.filter(s => s.tier !== 'TOP');

        weekDates.forEach(d => {
            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};
            let buffer = parseInt(limites.bufferShots) || 0;
            let vols = {
                'NIZUC': Math.max(0, (parseInt(dVol.nizuc) || 0) - buffer),
                'SUNRISE': Math.max(0, (parseInt(dVol.sunrise) || 0) - buffer),
                'THE GRAND': Math.max(0, (parseInt(dVol.grand) || 0) - buffer)
            };
            let totalDVol = vols['NIZUC'] + vols['SUNRISE'] + vols['THE GRAND'];
            if(totalDVol === 0) totalDVol = 1; 

            let availableWorkers = restSellers.filter(s => !generatedSchedule[s.name][d].isOff && !generatedSchedule[s.name][d].lobby);
            
            // Ordenar por antigüedad para equilibrar (del más veterano al más nuevo)
            availableWorkers.sort((a,b) => b.seniority - a.seniority);

            let targetStaff = {};
            
            // Calcular necesidad por lobby, descontando al sup si trabaja ese día
            ['NIZUC', 'SUNRISE', 'THE GRAND'].forEach(l => {
                const lobbyKey = l === 'THE GRAND' ? 'grand' : l.toLowerCase();
                const baseVol = vols[l];
                const ratio = parseInt(limites.ratioSalidas) || 10;
                let needed = Math.ceil(baseVol / ratio * (parseInt(limites.ratioVendedores) || 1));
                
                // Si el sup NO descansa hoy en este lobby, él cubre un cupo → se necesita 1 menos
                if (!supDescansaHoy(lobbyKey, d)) {
                    needed = Math.max(0, needed - 1);
                }
                targetStaff[l] = needed;
            });
            
            // Ajustar proporciones para que sumen al total disponible
            let totalNeeded = Object.values(targetStaff).reduce((a,b) => a+b, 0);
            if (totalNeeded === 0) {
                targetStaff = {
                    'NIZUC': Math.round(availableWorkers.length * (vols['NIZUC'] / totalDVol)),
                    'SUNRISE': Math.round(availableWorkers.length * (vols['SUNRISE'] / totalDVol)),
                    'THE GRAND': Math.round(availableWorkers.length * (vols['THE GRAND'] / totalDVol))
                };
            } else {
                // Escalar al número real de disponibles
                const scale = availableWorkers.length / totalNeeded;
                ['NIZUC', 'SUNRISE', 'THE GRAND'].forEach(l => {
                    targetStaff[l] = Math.round(targetStaff[l] * scale);
                });
            }

            let lobbyPriority = ['THE GRAND', 'SUNRISE', 'NIZUC'];
            if ((vols['SUNRISE'] - vols['THE GRAND']) >= umbral) {
                lobbyPriority = ['SUNRISE', 'THE GRAND', 'NIZUC']; 
            }
            
            // NUEVA REGLA: Pre-asignar un mínimo estricto de 2 vendedores a cada lobby (o 1 si hay muy pocas salidas)
            let preAssigned = { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 };
            
            // Helper para validar si un vendedor puede estar en un lobby sin violar reglas SEPARAR
            function canBeInLobby(workerName, lobbyName, dayStr) {
                let peopleInLobby = sellers.filter(s => generatedSchedule[s.name][dayStr] && generatedSchedule[s.name][dayStr].lobby === lobbyName);
                
                // Revisar si el trabajador tiene conflicto con alguien ya en el lobby
                let wRules = vendorRules[workerName] || [];
                for (let r of wRules) {
                    if (r.rule === 'SEPARAR' && peopleInLobby.some(p => p.name === r.targetVendor.toUpperCase())) return false;
                }
                
                // Revisar si alguien en el lobby tiene conflicto con el trabajador
                for (let p of peopleInLobby) {
                    let pRules = vendorRules[p.name] || [];
                    for (let r of pRules) {
                        if (r.rule === 'SEPARAR' && r.targetVendor.toUpperCase() === workerName) return false;
                    }
                }
                return true;
            }

            for (let i = 0; i < lobbyPriority.length; i++) {
                let l = lobbyPriority[i];
                // Excepción: Si hay 10 o menos salidas, el mínimo es 1. Si hay más, el mínimo es 2.
                let minRequired = (vols[l] <= 10) ? 1 : 2;
                
                while (preAssigned[l] < minRequired && availableWorkers.length > 0) {
                    let sIndex = 0;
                    for (let j = 0; j < availableWorkers.length; j++) {
                        if (canBeInLobby(availableWorkers[j].name, l, d)) { sIndex = j; break; }
                    }
                    let s = availableWorkers.splice(sIndex, 1)[0];
                    generatedSchedule[s.name][d].lobby = l;
                    stats[s.name].lobbies[l]++;
                    preAssigned[l]++;
                    targetStaff[l]--; // Restamos de su necesidad para mantener la proporción matemática justa
                }
            }

            // Distribuir el resto (round-robin por prioridad de necesidad) para asegurar equilibrio
            while(availableWorkers.length > 0) {
                let chosenLobby = lobbyPriority[2];
                let highestNeed = -Infinity;
                for(let i=0; i<lobbyPriority.length; i++) {
                    let l = lobbyPriority[i];
                    if (targetStaff[l] > highestNeed) {
                        highestNeed = targetStaff[l];
                        chosenLobby = l;
                    }
                }
                
                let sIndex = 0;
                for (let j = 0; j < availableWorkers.length; j++) {
                    if (canBeInLobby(availableWorkers[j].name, chosenLobby, d)) { sIndex = j; break; }
                }
                let s = availableWorkers.splice(sIndex, 1)[0];
                targetStaff[chosenLobby]--;
                generatedSchedule[s.name][d].lobby = chosenLobby;
                stats[s.name].lobbies[chosenLobby]++;
            }
        });

        // FASE 5: Turnos Especiales
        let r6 = [{v: parseInt(limites.vol6am_3)||50, r: parseInt(limites.vol6am_3_reps)||3}, {v: parseInt(limites.vol6am_2)||30, r: parseInt(limites.vol6am_2_reps)||2}, {v: parseInt(limites.vol6am_1)||15, r: parseInt(limites.vol6am_1_reps)||1}];
        let r7 = [{v: parseInt(limites.vol7am_3)||50, r: parseInt(limites.vol7am_3_reps)||3}, {v: parseInt(limites.vol7am_2)||30, r: parseInt(limites.vol7am_2_reps)||2}, {v: parseInt(limites.vol7am_1)||15, r: parseInt(limites.vol7am_1_reps)||1}];
        let rC = [{v: parseInt(limites.volCierre_2)||120, r: parseInt(limites.volCierre_2_reps)||2}, {v: parseInt(limites.volCierre_1)||50, r: parseInt(limites.volCierre_1_reps)||1}];

        weekDates.forEach(d => {
            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};
            
            lobbies.forEach(lobby => {
                let volLobby = parseInt(dVol[lobby.toLowerCase().replace(' ', '')]) || 0; 
                if (lobby === 'THE GRAND') volLobby = parseInt(dVol.grand) || 0;
                
                let needed6am = 0; for(let r of r6) { if(volLobby >= r.v) { needed6am = r.r; break; } }
                let needed7am = 0; for(let r of r7) { if(volLobby >= r.v) { needed7am = r.r; break; } }
                let neededCierre = 0; for(let r of rC) { if(volLobby >= r.v) { neededCierre = r.r; break; } }
                let neededEncargado = 1; // Explicit rule: 1 Encargado per lobby

                let peopleToday = sellers.filter(s => generatedSchedule[s.name][d].lobby === lobby && !generatedSchedule[s.name][d].isOff && generatedSchedule[s.name][d].role === 'Normal');

                function assignRole(roleName, neededCount, maxLimitParam) {
                    let maxL = parseInt(limites[maxLimitParam]) || 2;
                    let excluirTopN = parseInt(limites.excluirTop6am) || 3;

                    peopleToday.sort((a,b) => stats[a.name].roles[roleName] - stats[b.name].roles[roleName]);
                    
                    let count = 0;
                    for(let i=0; i<peopleToday.length && count<neededCount; i++){
                        let candidate = peopleToday[i];
                        
                        // Exclusión para Top Sellers en turnos de apertura
                        if ((roleName === '6am' || roleName === 'E' || roleName === 'EA') && candidate.ranking <= excluirTopN) {
                            continue;
                        }

                        // NUEVA REGLA: Bloquear Turno Específico (BLOQUEAR_TURNO)
                        let cRules = vendorRules[candidate.name] || [];
                        let isBlocked = false;
                        for (let r of cRules) {
                            if (r.rule === 'BLOQUEAR_TURNO') {
                                const dayNamesMap = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
                                const todayStr = dayNamesMap[new Date(d + 'T12:00:00').getDay()];

                                // Considerar E y EA como apertura (equivalente a 6am)
                                let blockedShiftMatches = (roleName === r.shift);
                                if (r.shift === '6am' && (roleName === 'E' || roleName === 'EA')) {
                                    blockedShiftMatches = true; 
                                }

                                if (blockedShiftMatches && r.days && r.days.includes(todayStr)) {
                                    isBlocked = true;
                                    break;
                                }
                            }
                        }

                        if (isBlocked) {
                            continue; // Omitir este candidato para este turno hoy
                        }

                        if(stats[candidate.name].roles[roleName] < maxL) {
                            generatedSchedule[candidate.name][d].role = roleName;
                            stats[candidate.name].roles[roleName]++;
                            peopleToday.splice(i, 1);
                            i--;
                            count++;
                        }
                    }
                }

                assignRole('E', neededEncargado, 'maxE');
                assignRole('Cierre', neededCierre, 'maxCierre');
                assignRole('6am', needed6am, 'max6am');
                assignRole('7am', needed7am, 'max7am'); 
            });
        });

        // Resolve missing lobbies for Exception Turns (e.g. someone got an exception for "Cierre" but didn't have a hotel yet)
        sellers.forEach(s => {
            weekDates.forEach(d => {
                if (generatedSchedule[s.name][d].lobby === null && !generatedSchedule[s.name][d].isOff) {
                    generatedSchedule[s.name][d].lobby = 'THE GRAND'; // Default fallback
                }
            });
        });

        // FASE 6: Renderizar UI
        renderHorarioGrid(weekDates, sellers, false);

        if (loadingOverlay) loadingOverlay.style.display = 'none';

    } catch (e) {
        if (loadingOverlay) loadingOverlay.style.display = 'none';
        console.error(e);
        alert('Error al generar el horario: ' + e.message);
    }
};

function renderHorarioGrid(weekDates, sellers, isReadonly) {
    const container = document.getElementById('horarioContent') || document.getElementById('horarioContentArea');
    if(!container) return;

    let html = `<div style="overflow-x: auto; padding-bottom: 1rem; border-radius: 8px; border: 1px solid #374151;">
        <table style="width: 100%; border-collapse: collapse; color: white; font-size: 0.85rem; text-align: center; min-width: 900px; background: #0f172a;">
        <thead>
            <tr>
                <th style="padding: 1rem; background: #1e293b; border: 1px solid #374151; position: sticky; left: 0; z-index: 10;">Vendedor</th>`;
    
    const daysName = ['Dom', 'Lun', 'Mar', 'Mi\u00e9', 'Jue', 'Vie', 'S\u00e1b'];
    weekDates.forEach(d => {
        let dt = new Date(d + 'T12:00:00'); // Use 12:00 PM to avoid timezone shifts
        html += `<th style="padding: 1rem; background: #1e293b; border: 1px solid #374151;">${daysName[dt.getDay()]}<br><span style="color:#9ca3af;font-size:0.75rem;">${d.split('-').reverse().slice(0,2).join('/')}</span></th>`;
    });
    html += `</tr></thead><tbody>`;

    sellers.forEach(s => {
        html += `<tr>
            <td style="padding: 0.8rem; border: 1px solid #374151; background: #1e293b; text-align: left; position: sticky; left: 0; z-index: 1;">
                <div style="font-weight: bold; color: #f8fafc;">${s.name}</div>
                ${s.tier ? `<div style="color: #64748b; font-size: 0.7rem; margin-top: 4px;">Tier: ${s.tier}</div>` : ''}
            </td>`;
        
        weekDates.forEach(d => {
            let cell = generatedSchedule[s.name][d];
            let bgColor = '#0f172a';
            let txt = '';
            if (cell.isOff) {
                bgColor = 'rgba(239, 68, 68, 0.05)';
                txt = '<span style="color: #ef4444; font-weight:bold;">Descanso</span>';
            } else {
                if(cell.lobby === 'NIZUC') bgColor = 'rgba(139, 92, 246, 0.15)'; 
                if(cell.lobby === 'SUNRISE') bgColor = 'rgba(16, 185, 129, 0.15)'; 
                if(cell.lobby === 'THE GRAND') bgColor = 'rgba(236, 72, 153, 0.15)'; 
                
                let lobbyShort = cell.lobby === 'THE GRAND' ? 'GRND' : (cell.lobby === 'SUNRISE' ? 'SUNR' : 'NZUC');
                let roleColor = cell.role !== 'Normal' ? '#f59e0b' : '#9ca3af';
                txt = `<div style="font-weight: bold; color: #f1f5f9;">${lobbyShort}</div><div style="color: ${roleColor}; font-size: 0.75rem; margin-top: 2px;">${cell.role}</div>`;
            }
            
            let borderStyle = cell.isException ? 'border: 2px solid #3b82f6;' : 'border: 1px solid #374151;';
            let clickAction = isReadonly ? '' : `onclick="editCell('${s.name}', '${d}')"`;
            let hoverAction = isReadonly ? '' : `onmouseover="this.style.opacity=0.8" onmouseout="this.style.opacity=1" cursor: pointer;`;
            
            html += `<td style="padding: 0.5rem; ${borderStyle} background: ${bgColor}; transition: 0.2s; ${hoverAction}" ${clickAction}>
                ${txt}
            </td>`;
        });
        
        html += `</tr>`;
    });
    
    html += `</tbody></table></div>`;
    
    // Add Save Button only if not readonly
    if (!isReadonly) {
        html += `<div style="margin-top: 2rem; display: flex; justify-content: flex-end;">
            <button onclick="saveAndPublishHorario()" class="btn btn-primary" style="background: #10b981; padding: 0.8rem 2rem; font-size: 1.1rem; border-radius: 8px;">
                &#x1F4BE; Guardar y Publicar Horario
            </button>
        </div>`;
    }

    container.innerHTML = html;
}

window.editCell = function(sellerName, date) {
    alert(`Editar celda de ${sellerName} el día ${date}. Próximamente se abrirá un modal aquí para cambiar el rol/lobby.`);
};

window.saveAndPublishHorario = function() {
    if (!generatedSchedule || !currentGeneratorWeekStr) return;
    if (confirm('¿Deseas guardar y publicar este horario? Será visible para los vendedores.')) {
        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;
        if (loadingOverlay) loadingOverlay.style.display = 'flex';
        db.ref('horarios_publicados/' + weekId).set({
            published: true,
            updatedAt: new Date().getTime(),
            grid: generatedSchedule
        }).then(() => {
            if (loadingOverlay) loadingOverlay.style.display = 'none';
            alert('¡Horario guardado y publicado exitosamente!');
        }).catch(err => {
            if (loadingOverlay) loadingOverlay.style.display = 'none';
            console.error(err);
            alert('Error al publicar: ' + err.message);
        });
    }
};

// Helper from historico.js
function getDateOfISOWeek(w, y) {
    var simple = new Date(y, 0, 1 + (w - 1) * 7);
    var dow = simple.getDay();
    var ISOweekStart = simple;
    if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
    else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
    return ISOweekStart;
}
