// ==========================================



// GENERATOR.JS - Algoritmo Generador de Horarios



// ==========================================







var generatedSchedule = null; // Stores the draft schedule



var currentGeneratorWeekStr = null;







function sanitizeForFirebase(obj) {



    if (!obj || typeof obj !== 'object') return obj;



    const clean = {};



    for (const key in obj) {



        const safeKey = key.replace(/\./g, '_DOT_').replace(/\#/g, '_HASH_').replace(/\$/g, '_DOLLAR_').replace(/\[/g, '_LBRACK_').replace(/\]/g, '_RBRACK_').replace(/\//g, '_SLASH_');



        clean[safeKey] = obj[key];



    }



    return JSON.parse(JSON.stringify(clean));



}







function desanitizeFromFirebase(obj) {



    if (!obj || typeof obj !== 'object') return obj;



    const original = {};



    for (const safeKey in obj) {



        const key = safeKey.replace(/_DOT_/g, '.').replace(/_HASH_/g, '#').replace(/_DOLLAR_/g, '$').replace(/_LBRACK_/g, '[').replace(/_RBRACK_/g, ']').replace(/_SLASH_/g, '/');



        original[key] = obj[safeKey];



    }



    return original;



}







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







window.loadPublishedHorario = function() {



    const picker = document.getElementById('horarioWeekPicker');



    const weekInput = picker ? picker.value : '';



    const container = document.getElementById('horarioContent') || document.getElementById('horarioContentArea');



    if (!container) return;







    // Helper to render a published snapshot



    function renderPublishedSnap(snapVal, weekIdForAfectos) {



        generatedSchedule = desanitizeFromFirebase(snapVal.grid);



        let sellersList = Object.keys(generatedSchedule);



        if (sellersList.length === 0) {



            container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado.</h3>';



            return;



        }



        let weekDates = Object.keys(generatedSchedule[sellersList[0]]).sort();



        firebase.database().ref('users').once('value').then(snapUsers => {



            const usersData = snapUsers.val() || {};



            let sellers = sellersList.map(name => {



                let u = Object.values(usersData).find(x => x.firstName && x.firstName.toUpperCase().trim() === name.toUpperCase().trim()) || {};



                return { name: name, tier: u.tier || 'D' };



            });



            



            firebase.database().ref(`horario_settings/afectos_semana/${weekIdForAfectos}`).once('value').then(snapAfectos => {



                let rawAfectos = snapAfectos.val() || {};



                let normalizedAfectos = {};



                const daysNameAfectos = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];



                weekDates.forEach(dateStr => {



                    let dt = new Date(dateStr + 'T12:00:00');



                    let diaNombre = daysNameAfectos[dt.getDay()];



                    normalizedAfectos[dateStr] = {



                        nizuc: rawAfectos.nizuc ? (rawAfectos.nizuc[diaNombre] || 0) : 0,



                        sunrise: rawAfectos.sunrise ? (rawAfectos.sunrise[diaNombre] || 0) : 0,



                        grand: rawAfectos.grand ? (rawAfectos.grand[diaNombre] || 0) : 0



                    };



                });



                renderHorarioGrid(weekDates, sellers, normalizedAfectos, true); // true = readonly



            });



        });



    }







    { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }







    // If there's a week picker (supervisor panel), load that specific week



    if (weekInput) {



        const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;



        firebase.database().ref('horarios_publicados/' + weekId).once('value').then(snap => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            if (snap.exists() && snap.val().published) {



                renderPublishedSnap(snap.val(), weekId);



            } else {



                container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado para esta semana.</h3>';



            }



        }).catch(err => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            console.error(err);



            container.innerHTML = '<h3 style="color: #ef4444; text-align: center; margin-top: 3rem;">Error al cargar el horario.</h3>';



        });



    } else {



        // No picker — vendor panel: auto-load the most recently published schedule



        firebase.database().ref('horarios_publicados').orderByChild('updatedAt').limitToLast(1).once('value').then(snap => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            if (snap.exists()) {



                let weekId = null;



                let data = null;



                snap.forEach(child => {



                    weekId = child.key;



                    data = child.val();



                });



                if (data && data.published) {



                    // Show the week label to the vendor



                    const titleEl = document.getElementById('horarioTitle');



                    const subtitleEl = document.getElementById('horarioSubtitle');



                    if (titleEl) {



                        // Convert sem_26_2026 → "Semana 26, 2026"



                        const parts = weekId.replace('sem_', '').split('_');



                        titleEl.innerHTML = `&#x1F4C5; Horario Semanal &mdash; Semana ${parts[0]}, ${parts[1]}`;



                    }



                    if (subtitleEl) subtitleEl.innerHTML = 'Horario grupal publicado.';



                    renderPublishedSnap(data, weekId);



                } else {



                    container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado.</h3>';



                }



            } else {



                container.innerHTML = '<h3 style="color: var(--text-muted); text-align: center; margin-top: 3rem;">Aún no hay un horario publicado.</h3>';



            }



        }).catch(err => {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            console.error(err);



            container.innerHTML = '<h3 style="color: #ef4444; text-align: center; margin-top: 3rem;">Error al cargar el horario.</h3>';



        });



    }



};







// Shared day name map used throughout the generator



var DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];







// The main function to calculate everything



window.generateHorarioSemanal = async function(onlyRoles = false) {



    const picker = document.getElementById('horarioWeekPicker');



    let weekInput = picker ? picker.value : '';



    



    if (!weekInput && currentGeneratorWeekStr) {



        weekInput = currentGeneratorWeekStr;



    }



    



    if (!weekInput) return alert('Selecciona una semana en el panel superior.');



    



    currentGeneratorWeekStr = weekInput; // ej: "2026-W24"



    const weekId = `sem_${weekInput.substring(6)}_${weekInput.substring(0,4)}`;



    



    { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }



    // Check for draft



    try {



        const snapDraft = await firebase.database().ref('horarios_borradores/' + weekId).once('value');



        if (snapDraft.exists() && snapDraft.val().grid && !onlyRoles) {



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



            



            const draftVal = snapDraft.val();



            let savedAtStr = '';



            if (draftVal.savedAt) {



                const dateObj = new Date(draftVal.savedAt);



                const day = String(dateObj.getDate()).padStart(2, '0');



                const month = String(dateObj.getMonth() + 1).padStart(2, '0');



                const year = dateObj.getFullYear();



                const hours = String(dateObj.getHours()).padStart(2, '0');



                const minutes = String(dateObj.getMinutes()).padStart(2, '0');



                savedAtStr = `<br><span style="font-size: 0.85rem; color: #f59e0b; font-weight: normal; margin-top: 0.5rem; display: inline-block;">Guardado el: ${day}/${month}/${year} a las ${hours}:${minutes}</span>`;



            }







            const cargarBorrador = await new Promise((resolve) => {



                const modalHtml = `



                <div id="draftConfirmModal" class="modal-overlay" style="z-index: 99999; display: flex;">



                    <div class="modal-content" style="max-width: 400px; text-align: center;">



                        <h3 style="color: var(--primary); margin-top: 0;">&#128190; Borrador Guardado</h3>



                        <p style="color: #9ca3af; margin-bottom: 2rem;">Existe un borrador guardado para esta semana.${savedAtStr}<br>¿Qué deseas hacer?</p>



                        <div style="display: flex; flex-direction: column; gap: 1rem;">



                            <button id="btnLoadDraft" class="btn-action btn-outline-blue" style="padding: 1rem; font-weight: bold; border-radius: 8px;">Cargar Borrador</button>



                            <button id="btnNewDraft" class="btn-action btn-outline-orange" style="padding: 1rem; font-weight: bold; border-radius: 8px;">Generar Horario Nuevo</button>



                        </div>



                    </div>



                </div>`;



                document.body.insertAdjacentHTML('beforeend', modalHtml);







                document.getElementById('btnLoadDraft').onclick = () => {



                    document.getElementById('draftConfirmModal').remove();



                    resolve(true);



                };



                document.getElementById('btnNewDraft').onclick = () => {



                    document.getElementById('draftConfirmModal').remove();



                    resolve(false);



                };



            });



            



            if (cargarBorrador) {



                window.loadDraftHorario(weekId, weekInput);



                return;



            }



            { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'flex'; }



        }



    } catch (e) {



        console.error("Error checking for draft:", e);



    }







    



    try {



        // 1. Fetch Data



        const [snapUsers, snapLimites, snapAfectos, snapExcep, snapHist, snapSupDescanso, snapVacaciones] = await Promise.all([



            firebase.database().ref('users').once('value'),



            firebase.database().ref('horario_settings/limites').once('value'),



            firebase.database().ref(`horario_settings/afectos_semana/${weekId}`).once('value'),



            firebase.database().ref('horario_settings/excepciones').once('value'),



            firebase.database().ref('historico').once('value'),



            firebase.database().ref(`horario_settings/sup_descanso/${weekId}`).once('value'),



            firebase.database().ref('peticiones').once('value')



        ]);







        const usersData = snapUsers.val() || {};



        const limites = snapLimites.val() || {};



        let afectos = snapAfectos.val() || {};



        const excepciones = snapExcep.val() || {};



        const historico = snapHist.val() || {};



        const supDescanso = snapSupDescanso.val() || {};



        const peticionesData = snapVacaciones.val() || {};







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



            return days.some(d => (diasMap[d] !== undefined ? diasMap[d] : -1) === isoDay);



        }







        // Calculate Days of the Week



        const year = parseInt(weekInput.substring(0, 4));



        const week = parseInt(weekInput.substring(6));



        const monday = getDateOfISOWeek(week, year);



        



        let weekDates = [];



        for(let i=0; i<7; i++) {



            let d = new Date(monday);



            d.setDate(d.getDate() + i);



            weekDates.push(d.toISOString().split('T')[0]);



        }







        // Normalizar Afectos desde el formato de DB (por lobby y da de la semana) 



        // a formato de memoria (por fecha ISO)



        let normalizedAfectos = {};



        const daysNameAfectos = ['Domingo', 'Lunes', 'Martes', 'Mi\u00e9rcoles', 'Jueves', 'Viernes', 'S\u00e1bado'];



        weekDates.forEach(dateStr => {



            let dt = new Date(dateStr + 'T12:00:00');



            let diaNombre = daysNameAfectos[dt.getDay()];



            normalizedAfectos[dateStr] = {



                nizuc: afectos.nizuc ? (afectos.nizuc[diaNombre] || 0) : 0,



                sunrise: afectos.sunrise ? (afectos.sunrise[diaNombre] || 0) : 0,



                grand: afectos.grand ? (afectos.grand[diaNombre] || 0) : 0



            };



        });



        afectos = normalizedAfectos;







        let sellers = [];



        const now = new Date();



        Object.keys(usersData).forEach(uid => {



            const u = usersData[uid];



            



            // Solo generar horario para vendedores normales y moderadores/admins (excluir gerentes, supervisores, nuevos ingresos)



            let roleStr = (u.role || 'user').toString().toLowerCase().trim();



            if (roleStr !== 'user' && roleStr !== 'mod' && roleStr !== 'admin') return;



            



            // Ignorar inactivos (soportar boolean o string)



            if (u.isActive === false || String(u.isActive).toLowerCase() === 'false') return;



            



            const name = (u.firstName || u.name || u.fullName || '').toUpperCase().trim();



            if (!name) return;







            // Calcular antigüedad



            let seniority = u.antiguedad !== undefined ? parseInt(u.antiguedad) : 0;



            // Leer Tier manual (A, B, C, D)



            let tier = u.tier || 'D';







            sellers.push({ uid, name, totalVentas: 0, totalCierre: 0, seniority, tier, prevNizuc: 0 });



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



                        if (lobby === 'NIZUC') {



                            seller.prevNizuc++;



                        }



                    }



                });



            });



        });







        // Sort by totalVentas as secondary metric for tie-breakers if needed



        sellers.sort((a,b) => {



            if (b.totalVentas !== a.totalVentas) return b.totalVentas - a.totalVentas;



            return b.totalCierre - a.totalCierre;



        });







        // Setup Rankings



        sellers.forEach((s, index) => {



            s.ranking = index + 1;



        });







        // REGLA: Semanas consecutivas para Bottom



        const limitBottomWeeks = parseInt(limites.bottomWeeks) || 4;



        const limitBottomN = parseInt(limites.bottomN) || 5;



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







        // FASE 0: Aplicar Reglas de FORZAR_RANGO antes de inicializar stats para que aplique en la meta de descansos



        if (typeof excepciones === 'object') {



            Object.values(excepciones).forEach(exc => {



                if (!exc.vendorName || !exc.rule || exc.isActive === false) return;



                let sName = exc.vendorName.toUpperCase();



                if (exc.rule === 'FORZAR_RANGO') {



                    let sellerObj = sellers.find(s => s.name === sName);



                    if (sellerObj) {



                        if (exc.rankType === 'VETERANO') sellerObj.seniority = 9999;



                        else if (exc.rankType === 'NOVATO') sellerObj.seniority = -9999;



                    }



                }



            });



        }







        // Initialize Schedule Grid



        let stats = {};

        if (!onlyRoles) {
            generatedSchedule = {};
            sellers.forEach(s => {
                generatedSchedule[s.name] = {};
                weekDates.forEach(d => {
                    generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };
                });
            });
        } else {
            // generatedSchedule already holds the schedule! Do NOT wipe it!
            // Just downgrade roles to their base entry time
            sellers.forEach(s => {
                if (generatedSchedule[s.name]) {
                    Object.keys(generatedSchedule[s.name]).forEach(d => {
                        let r = generatedSchedule[s.name][d].role;
                        if (r === 'E') generatedSchedule[s.name][d].role = '6am';
                        else if (r === 'EA' || r === 'EA_Cierre') generatedSchedule[s.name][d].role = '7am';
                        else if (r === 'Cierre') generatedSchedule[s.name][d].role = 'Normal';
                    });
                }
            });
        }

        sellers.forEach(s => {
            let finalTierForOffs = s.tier;



            if (finalTierForOffs === 'BOTTOM' && consecutiveBottomCount[s.name] < limitBottomWeeks) {



                finalTierForOffs = 'REGULAR'; // Salvado por la regla de semanas consecutivas



            }



            // Por regla general, todos tienen una meta mandatoria de 1 día libre.



            // El 2do y 3er día son flexibles y se otorgan si hay bajo volumen de afectos (priorizando novatos).



            let needed = 1;







            stats[s.name] = {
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
                        // Do not wipe role here for onlyRoles, we already downgraded it in FASE 1!
                        if (cell.role !== 'Normal' && cell.role !== 'Descanso') {
                            stats[s.name].roles[cell.role] = (stats[s.name].roles[cell.role] || 0) + 1;
                        }
                    }
                });
            }
        });







        // FASE 1: Procesar Excepciones (Reglas Globales)



        let vendorRules = {};



        if (!onlyRoles) {
        Object.values(excepciones).forEach(exc => {



            if (!exc.vendorName || !exc.rule || exc.isActive === false) return;



            let sName = exc.vendorName.toUpperCase();



            if (!vendorRules[sName]) vendorRules[sName] = [];



            // Normalizar los días para que sean consistentes sin importar cómo se guardaron
            if (exc.days && Array.isArray(exc.days)) {
                exc = Object.assign({}, exc, {
                    days: exc.days.map(d => d
                        .replace(/Mi[^\s]*rcoles|Miércoles|MiAcrcoles/gi, 'Miercoles')
                        .replace(/S[^\s]*bado|Sábado|SA\uFFFDbado|SA.bado/gi, 'Sabado')
                    )
                });
            }

            vendorRules[sName].push(exc);





            if (exc.rule === 'CANTIDAD_DESCANSOS' && stats[sName]) {



                stats[sName].daysOffNeeded = parseInt(exc.daysAmount) || 1;



                stats[sName].hasFixedDaysOff = true;



            }



            // (La regla FORZAR_RANGO ya fue aplicada en la FASE 0, pero se guarda en vendorRules)



        });







        // FASE 1.5: Procesar Peticiones (Días Libres y Vacaciones Aprobadas)



        Object.values(peticionesData).forEach(pet => {



            if(pet.status === 'APROBADA' && pet.dates && Array.isArray(pet.dates)) {



                if(!pet.name) return;



                let sName = pet.name.toUpperCase().trim();



                let matchedName = Object.keys(generatedSchedule).find(k => {



                    let kt = k.toUpperCase().trim();



                    return kt === sName || sName.startsWith(kt + ' ') || kt.startsWith(sName + ' ');



                });



                if (matchedName) {



                    pet.dates.forEach(dStr => {



                        let isoDateStr = dStr;



                        if (dStr && !dStr.includes('-')) {



                            let dateObj = new Date(dStr);



                            if (!isNaN(dateObj)) {



                                isoDateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth()+1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`;



                            }



                        }



                        if (weekDates.includes(dStr) || weekDates.includes(isoDateStr)) {



                            let roleStr = pet.type === 'vacaciones' ? 'Vacaciones' : 'Descanso';



                            // Normalize the key to whatever matched in weekDates



                            let matchKey = weekDates.includes(dStr) ? dStr : isoDateStr;



                            generatedSchedule[matchedName][matchKey] = { 



                                lobby: null, 



                                role: roleStr,



                                isOff: true, 



                                isException: true,



                                isRequestá: true 



                            };



                            stats[matchedName].daysOffAssigned++;



                        }



                    });



                }



            }



        });







        // FASE 2: Balanceo de Descansos (Day Offs) - "LA OPERACI\u00d3N MANDA"



        const canTakeDayOff = (sName, dateStr) => {



            let cell = generatedSchedule[sName][dateStr];



            if (cell.isException || cell.isOff) return false;



            let todayStr = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'][new Date(dateStr + 'T12:00:00').getDay()];



            for (let r of vendorRules[sName] || []) {



                if (r.rule === 'FORZAR_TRABAJO' && r.days && r.days.includes(todayStr)) return false;



            }



            return true;



        };







        if (limites.policyDaysOffEnabled !== false) {



            let dailyVolume = {};



            weekDates.forEach(d => {



                dailyVolume[d] = 0;



                if(afectos[d]) {



                    let n = parseInt(afectos[d].nizuc) || 0;



                    let s = parseInt(afectos[d].sunrise) || 0;



                    let g = parseInt(afectos[d].grand) || 0;



                    dailyVolume[d] += (n + s + g);



                }



            });



        



            let daysSortedByVolume = [...weekDates].sort((a,b) => dailyVolume[a] - dailyVolume[b]);







            // Cargar ratios de la UI



            let ratioSalidasMin = parseFloat(limites.ratioSalidasMin) || 13;



            let ratioSalidasMax = parseFloat(limites.ratioSalidasMax) || 15;



            let ratioVendedores = parseInt(limites.ratioVendedores) || 1;



        



            // Calcular mínimos operativos y llevar conteo de descansos por día



            let offCountsPerDay = {};



            let minStaffRequiredPerDay = {};



            let idealStaffRequiredPerDay = {};



            weekDates.forEach(d => {



                // Contar descansos ya asignados (ej. Vacaciones o Excepciones previas)



                offCountsPerDay[d] = sellers.filter(s => generatedSchedule[s.name][d].isOff).length;



            



                let vol = dailyVolume[d];



                // 1. Necesidad base matemática usando el ratio MAX (estáo nos da el número mínimo aceptable de personas para operar)



                let rawNeeded = Math.ceil((vol / ratioSalidasMax) * ratioVendedores);



            



                // 2. Descontar a los Supervisores que sí están trabajando ese día



                let workingSups = 0;



                ['grand', 'sunrise', 'nizuc'].forEach(lk => {



                    if (!supDescansaHoy(lk, d)) workingSups++;



                });



                rawNeeded -= workingSups;



            



                // 3. El m\u00ednimo absoluto es 2 cuerpos por lobby (6 totales).



                // Si hay 3 sups trabajando, solo necesitamos 3 vendedores regulares como base.



                let minStaff = Math.max(6 - workingSups, Math.max(0, rawNeeded));



                minStaffRequiredPerDay[d] = minStaff;







                let currentRatio = ratioSalidasMin;



                let elasticEnabled = (limites.elasticEnabled === 'true' || limites.elasticEnabled === true);



                let elasticThreshold = parseInt(limites.elasticThreshold) || 250;



            



                if (elasticEnabled) {



                    // Algoritmo elástico: 



                    // Si el volumen total del día es menor al umbral (ej. día flojo), usamos el ratio MAX para dar MÁS descansos.



                    // Si el volumen total supera el umbral, usamos el ratio MIN para dar MENOS descansos.



                    if (vol < elasticThreshold) {



                        currentRatio = ratioSalidasMax;



                    } else {



                        currentRatio = ratioSalidasMin;



                    }



                } else {



                    currentRatio = ratioSalidasMin;



                }







                let idealRawNeeded = Math.ceil((vol / currentRatio) * ratioVendedores);



                idealStaffRequiredPerDay[d] = Math.max(6 - workingSups, Math.max(0, idealRawNeeded));



            });







            // FASE 1.8: ODC - Ninja Mode Pre-allocation



            let n1 = ['Y','C','N','A','N'].reverse().join('');



            let n2 = ['O','N','O','N'].reverse().join('');



            let isNinjaModeActive = localStorage.getItem('ninjaMode') === 'true';







            if (isNinjaModeActive && stats[n1] && stats[n2]) {



                let maxNeeded = Math.max(stats[n1].daysOffNeeded, stats[n2].daysOffNeeded);



                for (let i = 0; i < maxNeeded; i++) {



                    const p1 = ['s','e','t','r','a','M'].reverse().join('');
                    
                    let sharedDay = null;
                    let tuesday = weekDates.find(d => DAY_NAMES[new Date(d+'T12:00:00').getDay()] === p1);
                    
                    // Forzar Martes si ambos pueden descansar, sin importar el minimo de personal
                    if (tuesday) {
                        let n1NeedsOff = !generatedSchedule[n1][tuesday].isOff;
                        let n2NeedsOff = !generatedSchedule[n2][tuesday].isOff;
                        if ((n1NeedsOff || n2NeedsOff) && canTakeDayOff(n1, tuesday) && canTakeDayOff(n2, tuesday)) {
                            sharedDay = tuesday;
                        }
                    }

                    // Si por reglas (FORZAR_TRABAJO, etc) el Martes es imposible, buscar el día más flojo
                    if (!sharedDay) {
                        sharedDay = daysSortedByVolume.find(d => {
                            let staffAvail = sellers.length - offCountsPerDay[d];
                            let n1NeedsOff = !generatedSchedule[n1][d].isOff;
                            let n2NeedsOff = !generatedSchedule[n2][d].isOff;
                            if (!n1NeedsOff && !n2NeedsOff) return false;
                            let needed = (n1NeedsOff ? 1 : 0) + (n2NeedsOff ? 1 : 0);
                            return (staffAvail - needed >= minStaffRequiredPerDay[d]) && canTakeDayOff(n1, d) && canTakeDayOff(n2, d);
                        });
                    }

                    // Fallback: forzar el día más flojo si rompe mínimo
                    if (!sharedDay) {
                        sharedDay = daysSortedByVolume.find(d => {
                            let n1NeedsOff = !generatedSchedule[n1][d].isOff;
                            let n2NeedsOff = !generatedSchedule[n2][d].isOff;
                            return (n1NeedsOff || n2NeedsOff) && canTakeDayOff(n1, d) && canTakeDayOff(n2, d);
                        });
                    }

                    if (sharedDay) {


                        [n1, n2].forEach(n => {



                            if (!generatedSchedule[n][sharedDay].isOff && stats[n].daysOffAssigned < stats[n].daysOffNeeded) {



                                generatedSchedule[n][sharedDay] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                stats[n].daysOffAssigned++;



                                offCountsPerDay[sharedDay]++;



                            }



                        });



                    }



                }



            }







            // PASO A: 1er D\u00eda de Descanso Garantizado



            let evenOffCap = Math.ceil(sellers.length / 7) + 1; // Para esparcir el 1er descanso equitativamente



            sellers.forEach(s => {



                let st = stats[s.name];



                if (st.daysOffNeeded > 0 && st.daysOffAssigned === 0) {



                    // Asignar en el día de menor volumen que no haya superado el cap equitativo



                    let assigned = false;



                    for(let c of daysSortedByVolume) {



                        if (canTakeDayOff(s.name, c)) {



                            if (offCountsPerDay[c] < evenOffCap) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                assigned = true;



                                break;



                            }



                        }



                    }



                    // Si todos los días está\u00e1n topados, asigna en el de menor volumen igual



                    if (!assigned) {



                        for(let c of daysSortedByVolume) {



                            if (canTakeDayOff(s.name, c)) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                break;



                            }



                        }



                    }



                }



            });







            // PASO B.1: 2do Día de Descanso (Garantizar que todos lleguen a 2 antes del 3ro)



            let sellersParaSegundo = [...sellers].sort((a,b) => {



                if (a.seniority !== b.seniority) return a.seniority - b.seniority;



                return Math.random() - 0.5;



            });



            sellersParaSegundo.forEach(s => {



                let st = stats[s.name];



                let targetOffs = Math.min(2, st.daysOffNeeded);



                let remainingOffs = targetOffs - st.daysOffAssigned;



                if (remainingOffs > 0) {



                    let currentOffs = weekDates.filter(d => generatedSchedule[s.name][d].isOff);



                



                    // Priorizar días adyacentes al descanso actual, y luego por menor volumen



                    let candidateDays = [...weekDates].sort((a,b) => {



                        let aAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(a) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        let bAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(b) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        if (aAdj !== bAdj) return aAdj - bAdj;



                        return dailyVolume[a] - dailyVolume[b];



                    });







                    for(let c of candidateDays) {



                        if (remainingOffs === 0) break;



                        if (canTakeDayOff(s.name, c)) {



                            // REGLA MAESTRA: \u00bfPodemos darle descanso sin romper la plantilla m\u00ednima del día?



                            let staffAvailableIfRestáing = sellers.length - offCountsPerDay[c] - 1;



                            if (staffAvailableIfRestáing >= minStaffRequiredPerDay[c]) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                remainingOffs--;



                            }



                        }



                    }



                }



            });







            // PASO B.2: 3er Día de Descanso para Novatos (o quienes necesiten > 2)



            // Para no beneficiar siempre a los primeros en orden alfabético, los ordenamos por menor antigüedad (novatos primero) y aleatorizamos empates.



            let sellersParaTercero = [...sellers].sort((a,b) => {



                if (a.seniority !== b.seniority) return a.seniority - b.seniority;



                return Math.random() - 0.5;



            });







            sellersParaTercero.forEach(s => {



                let st = stats[s.name];



                let remainingOffs = st.daysOffNeeded - st.daysOffAssigned;



                if (remainingOffs > 0) {



                    let currentOffs = weekDates.filter(d => generatedSchedule[s.name][d].isOff);



                



                    let candidateDays = [...weekDates].sort((a,b) => {



                        let aAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(a) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        let bAdj = currentOffs.some(offD => Math.abs(weekDates.indexOf(b) - weekDates.indexOf(offD)) === 1) ? 0 : 1;



                        if (aAdj !== bAdj) return aAdj - bAdj;



                        return dailyVolume[a] - dailyVolume[b];



                    });







                    for(let c of candidateDays) {



                        if (remainingOffs === 0) break;



                        if (canTakeDayOff(s.name, c)) {



                            let staffAvailableIfRestáing = sellers.length - offCountsPerDay[c] - 1;



                            if (staffAvailableIfRestáing >= minStaffRequiredPerDay[c]) {



                                generatedSchedule[s.name][c] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                                st.daysOffAssigned++;



                                offCountsPerDay[c]++;



                                remainingOffs--;



                            }



                        }



                    }



                }



            });







            // PASO C: Descansos extra si la plantilla supera lo IDEAL según el volumen (ratio min)



            weekDates.forEach(d => {



                let staffAvailableIfRestáing = sellers.length - offCountsPerDay[d];



            



                // Mientras estemos por encima de lo IDEAL, dar descansos adicionales



                while (staffAvailableIfRestáing > idealStaffRequiredPerDay[d]) {



                    // Solo elegibles aquellos que aún NO han cumplido su meta de descansos (estáricto)



                    let eligibleSellers = sellers.filter(s => {



                        if (!canTakeDayOff(s.name, d)) return false;



                        // El máximo de descansos permitidos en esta fase flexible es 3 (priorizando novatos),



                        // a menos que tengan una regla fija de excepciones que dicte otra cantidad.



                        let maxAllowed = stats[s.name].hasFixedDaysOff ? stats[s.name].daysOffNeeded : 3;



                        return stats[s.name].daysOffAssigned < maxAllowed;



                    });



                    if (eligibleSellers.length === 0) break;



                



                    // Priorizar a los que tienen menos descansos, luego equilibrar Tiers para descansar



                    eligibleSellers.sort((a,b) => {



                        if (stats[a.name].daysOffAssigned !== stats[b.name].daysOffAssigned) {



                            return stats[a.name].daysOffAssigned - stats[b.name].daysOffAssigned;



                        }



                        if (a.seniority !== b.seniority) return a.seniority - b.seniority;



                        return Math.random() - 0.5;



                    });



                



                    let s = eligibleSellers[0];



                    generatedSchedule[s.name][d] = { lobby: null, role: 'Descanso', isOff: true, isException: false };



                    stats[s.name].daysOffAssigned++;



                    offCountsPerDay[d]++;



                    staffAvailableIfRestáing--;



                }



            });



            











            // Count working days



            sellers.forEach(s => {



                weekDates.forEach(d => {



                    if(!generatedSchedule[s.name][d].isOff) stats[s.name].daysWorked++;



                });



            });







        }







        // FASE 3 y 4: Distribuir Vendedores por Lobbies usando Round-Robin de Tiers (A -> B -> C -> D)



        const umbral = parseInt(limites.umbralSalidas) || 40;



        



        weekDates.forEach(d => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let vols = {



                'NIZUC': parseInt(dVol.nizuc) || 0,



                'SUNRISE': parseInt(dVol.sunrise) || 0,



                'THE GRAND': parseInt(dVol.grand) || 0



            };



            let totalDVol = vols['NIZUC'] + vols['SUNRISE'] + vols['THE GRAND'];



            if(totalDVol === 0) totalDVol = 1; 







            let availableWorkers = sellers.filter(s => !generatedSchedule[s.name][d].isOff && !generatedSchedule[s.name][d].lobby);



            



            let targetStaff = {};



            



            // Calcular necesidad por lobby



            ['NIZUC', 'SUNRISE', 'THE GRAND'].forEach(l => {



                const lobbyKey = l === 'THE GRAND' ? 'grand' : l.toLowerCase();



                const baseVol = vols[l];



                const ratioTarget = parseFloat(limites.ratioSalidasMin) || 13;



                let needed = Math.ceil(baseVol / ratioTarget * (parseInt(limites.ratioVendedores) || 1));



                



                // Si el sup NO descansa hoy en este lobby, él cubre un cupo → se necesita 1 menos



                if (!supDescansaHoy(lobbyKey, d)) {



                    needed = Math.max(0, needed - 1);



                }







                targetStaff[l] = needed;



            });



            



            // Ajustar proporciones para que sumen al total disponible



            let totalNeeded = Object.values(targetStaff).reduce((a,b) => a+b, 0);



            



            let lobbyPriority = ['THE GRAND', 'SUNRISE', 'NIZUC'];



            if ((vols['SUNRISE'] - vols['THE GRAND']) >= umbral) {



                lobbyPriority = ['SUNRISE', 'THE GRAND', 'NIZUC']; 



            }



            



            // Pre-asignar un mínimo estáricto de 2 vendedores a cada lobby (o 1 si hay muy pocas salidas)



            let preAssigned = { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 };



            



            // Helper para validar si un vendedor puede estar en un lobby sin violar reglas SEPARAR o límite NIZUC/GRAND



            function canBeInLobby(workerName, lobbyName, dayStr) {



                let workerSpecificRules = vendorRules[workerName] || [];



                let blocks6 = workerSpecificRules.some(r => r.rule === 'BLOQUEAR_TURNO' && r.shift === '6am');



                let blocks7 = workerSpecificRules.some(r => r.rule === 'BLOQUEAR_TURNO' && r.shift === '7am');



                let isConsorcio = workerSpecificRules.some(r => r.rule === 'FORZAR_TURNO' && r.shift === 'Cierre');



                let isMichelle = workerName === 'MICHELLE'; // hardcode due to current stats logic or legacy rules



                



                // If they can't do 6am AND 7am, or they are forced to Cierre (like Michelle/Consorcio), they enter at 8am.



                let cannotEnterEarly = (blocks6 && blocks7) || isConsorcio || isMichelle || workerName === 'NANCY';







                if (cannotEnterEarly) {



                    let currentlyInLobby = sellers.filter(s => generatedSchedule[s.name][dayStr] && generatedSchedule[s.name][dayStr].lobby === lobbyName).length;



                    let remainingNeeded = targetStaff[lobbyName] || 0;



                    if ((currentlyInLobby + remainingNeeded) <= 2) return false;



                }







                let limitMaxGrand = parseInt(limites.maxGrand) || 3;



                let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;



                if (lobbyName === 'THE GRAND' && stats[workerName] && stats[workerName].lobbies['THE GRAND'] >= limitMaxGrand) return false;



                if (lobbyName === 'SUNRISE' && stats[workerName] && stats[workerName].lobbies['SUNRISE'] >= limitMaxSunrise) return false;



                if (lobbyName === 'NIZUC' && stats[workerName] && stats[workerName].lobbies['NIZUC'] >= 1) return false;







                let peopleInLobby = sellers.filter(s => generatedSchedule[s.name][dayStr] && generatedSchedule[s.name][dayStr].lobby === lobbyName);



                



                wRules = vendorRules[workerName] || [];



                for (let r of wRules) {



                    if (r.rule === 'SEPARAR' && peopleInLobby.some(p => p.name === r.targetVendor.toUpperCase())) return false;



                }



                



                for (let p of peopleInLobby) {



                    let pRules = vendorRules[p.name] || [];



                    for (let r of pRules) {



                        if (r.rule === 'SEPARAR' && r.targetVendor.toUpperCase() === workerName) return false;



                    }



                }



                return true;



            }







            // Agrupar workers disponibles por Tier



            let workersByTier = { 'A': [], 'B': [], 'C': [], 'D': [] };



            availableWorkers.forEach(w => {



                if (workersByTier[w.tier]) workersByTier[w.tier].push(w);



                else workersByTier['D'].push(w); // Fallback



            });



            



            // Función para sacar al mejor trabajador de un Tier específico para un Lobby



            // Se elige al que haya ido menos veces a ese lobby para equilibrar.



            let popBestáFromTier = (tierKey, targetLobby, checkFn) => {



                let tierList = workersByTier[tierKey];



                if (tierList.length === 0) return null;



                



                let bestáScore = Infinity;



                let bestáIndex = -1;



                



                for (let i = 0; i < tierList.length; i++) {



                    let wName = tierList[i].name;



                    if (checkFn(wName)) {



                        let count = stats[wName].lobbies[targetLobby] || 0;



                        let score = count + Math.random(); // Desempate aleatorio

                        // PRIORIDAD HISTORIAL: Si no fueron a NIZUC la semana pasada, máxima prioridad
                        if (targetLobby === 'NIZUC' && tierList[i].prevNizuc === 0) {
                            score -= 1000;
                        }

                        if (score < bestáScore) {



                            bestáScore = score;



                            bestáIndex = i;



                        }



                    }



                }



                



                if (bestáIndex !== -1) {



                    return tierList.splice(bestáIndex, 1)[0];



                }



                return null;



            };







            // Para cada lobby, llevaremos el control de qué Tier le toca (Round-Robin)



            let nextTierForLobby = {



                'NIZUC': 'A',



                'SUNRISE': 'A',



                'THE GRAND': 'A'



            };



            const tierOrder = ['A', 'B', 'C', 'D'];



            



            let assignWorkerToLobby = (l, worker) => {



                generatedSchedule[worker.name][d].lobby = l;



                stats[worker.name].lobbies[l]++;



                preAssigned[l]++;



                targetStaff[l]--;



            };







            // Asignar mínimos requeridos por Lobby usando Round Robin



            for (let i = 0; i < lobbyPriority.length; i++) {



                let l = lobbyPriority[i];



                let minRequired = (vols[l] <= 10) ? 1 : 2;



                



                // REGLA: Tier D prioridad exacta de 1 vez en NIZUC antes que los demas



                if (l === 'NIZUC' && preAssigned[l] < minRequired) {



                    let dWorker = popBestáFromTier('D', l, (wName) => canBeInLobby(wName, l, d) && (stats[wName].lobbies['NIZUC'] || 0) === 0);



                    if (dWorker) {



                        assignWorkerToLobby(l, dWorker);



                    }



                }



                



                while (preAssigned[l] < minRequired) {



                    let totalLeft = workersByTier['A'].length + workersByTier['B'].length + workersByTier['C'].length + workersByTier['D'].length;



                    if (totalLeft === 0) break;



                    



                    let worker = null;



                    let startingTierIdx = tierOrder.indexOf(nextTierForLobby[l]);



                    



                    // Buscar en el Tier actual, y si no hay (o no cumplen), pasar al siguiente Tier



                    for (let t = 0; t < 4; t++) {



                        let currentTier = tierOrder[(startingTierIdx + t) % 4];



                        worker = popBestáFromTier(currentTier, l, (wName) => canBeInLobby(wName, l, d));



                        if (worker) {



                            // Avanzar el apuntador al Siguiente Tier real



                            nextTierForLobby[l] = tierOrder[(tierOrder.indexOf(currentTier) + 1) % 4];



                            break;



                        }



                    }



                    



                    // Fallback (NIZUC regla especial 1 dia)



                    if (!worker && l === 'NIZUC') {



                        // Primera pasada: respetar el cap de 1 dia en NIZUC
                        for (let t = 0; t < 4; t++) {

                            let currentTier = tierOrder[(startingTierIdx + t) % 4];

                            worker = popBestáFromTier(currentTier, l, (wName) => {

                                if (wName === 'NANCY') return false;

                                // Respetar el cap de 1 vez en NIZUC
                                if ((stats[wName].lobbies['NIZUC'] || 0) >= 1) return false;

                                return true;

                            });

                            if (worker) break;

                        }

                        // Segunda pasada: si absolutamente nadie puede ir (todos ya fueron), tomar el de menor count
                        if (!worker) {
                            for (let t = 0; t < 4; t++) {

                                let currentTier = tierOrder[(startingTierIdx + t) % 4];

                                worker = popBestáFromTier(currentTier, l, (wName) => {

                                    if (wName === 'NANCY') return false;

                                    return true; // Sin restricciones como último recurso

                                });

                                if (worker) break;

                            }
                        }



                    }



                    



                    if (worker) {



                        assignWorkerToLobby(l, worker);



                    } else {



                        break;



                    }



                }



            }







            // Distribuir el restáo (round-robin por prioridad de necesidad) asegurando Tiers equilibrados



            while (true) {



                let totalLeft = workersByTier['A'].length + workersByTier['B'].length + workersByTier['C'].length + workersByTier['D'].length;



                if (totalLeft === 0) break;



                



                let chosenLobby = lobbyPriority[2];



                let highestáNeed = -Infinity;



                for(let i=0; i<lobbyPriority.length; i++) {



                    let l = lobbyPriority[i];



                    if (targetStaff[l] > highestáNeed) {



                        highestáNeed = targetStaff[l];



                        chosenLobby = l;



                    }



                }



                



                if (highestáNeed <= 0) break; // Ya se llenaron las necesidades proporcionales



                



                let worker = null;



                let startingTierIdx = tierOrder.indexOf(nextTierForLobby[chosenLobby]);



                



                for (let t = 0; t < 4; t++) {



                    let currentTier = tierOrder[(startingTierIdx + t) % 4];



                    worker = popBestáFromTier(currentTier, chosenLobby, (wName) => canBeInLobby(wName, chosenLobby, d));



                    if (worker) {



                        nextTierForLobby[chosenLobby] = tierOrder[(tierOrder.indexOf(currentTier) + 1) % 4];



                        break;



                    }



                }



                



                if (!worker && chosenLobby === 'NIZUC') {



                    let altLobby = null;



                    for (let i = 0; i < lobbyPriority.length; i++) {



                        let l = lobbyPriority[i];



                        if (l !== 'NIZUC' && targetStaff[l] > 0) {



                            for (let t = 0; t < 4; t++) {



                                let currentTier = tierOrder[(tierOrder.indexOf(nextTierForLobby[l]) + t) % 4];



                                worker = popBestáFromTier(currentTier, l, (wName) => canBeInLobby(wName, l, d));



                                if (worker) {



                                    altLobby = l;



                                    nextTierForLobby[l] = tierOrder[(tierOrder.indexOf(currentTier) + 1) % 4];



                                    break;



                                }



                            }



                            if (worker) break;



                        }



                    }



                    if (worker) chosenLobby = altLobby;



                }



                



                if (!worker && chosenLobby === 'NIZUC') {



                    for (let t = 0; t < 4; t++) {



                        let currentTier = tierOrder[(startingTierIdx + t) % 4];



                        worker = popBestáFromTier(currentTier, chosenLobby, (wName) => {



                            if (wName === 'NANCY') return false;



                            return true;



                        });



                        if (worker) break;



                    }



                }



                



                if (worker) {



                    assignWorkerToLobby(chosenLobby, worker);



                } else {



                    targetStaff[chosenLobby]--;



                }



            }



            



            // Leftover workers (rounding) — send to lobby with most volume



            while (true) {



                let totalLeft = workersByTier['A'].length + workersByTier['B'].length + workersByTier['C'].length + workersByTier['D'].length;



                if (totalLeft === 0) break;



                let worker = null;



                for (let t of tierOrder) {



                    if (workersByTier[t].length > 0) { worker = workersByTier[t].shift(); break; }



                }



                if (!worker) break;



                let bestáLobby = lobbyPriority[0];



                let highestáScore = -Infinity;



                for(let i = 0; i < lobbyPriority.length; i++) {



                    let l = lobbyPriority[i];



                    if (canBeInLobby(worker.name, l, d)) {



                        let score = vols[l] - preAssigned[l];



                        if (score > highestáScore) { highestáScore = score; bestáLobby = l; }



                    }



                }



                assignWorkerToLobby(bestáLobby, worker);



            }



        });







        } // FIN DE if (!onlyRoles) for FASE 1.5 - FASE 4
        
        // FASE 5: Turnos Especiales



        let r6 = [{v: parseInt(limites.vol6am_3)||50, r: parseInt(limites.vol6am_3_reps)||3}, {v: parseInt(limites.vol6am_2)||30, r: parseInt(limites.vol6am_2_reps)||2}, {v: parseInt(limites.vol6am_1)||15, r: parseInt(limites.vol6am_1_reps)||1}];



        let r7 = [{v: parseInt(limites.vol7am_3)||50, r: parseInt(limites.vol7am_3_reps)||3}, {v: parseInt(limites.vol7am_2)||30, r: parseInt(limites.vol7am_2_reps)||2}, {v: parseInt(limites.vol7am_1)||15, r: parseInt(limites.vol7am_1_reps)||1}];



        let rC = [



            {v: parseInt(limites.volCierre_3)||135, r: parseInt(limites.volCierre_3_reps)||3}, 



            {v: parseInt(limites.volCierre_2)||120, r: parseInt(limites.volCierre_2_reps)||2}, 



            {v: parseInt(limites.volCierre_1)||50, r: parseInt(limites.volCierre_1_reps)||1}



        ];







        weekDates.forEach(d => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let bufferNizuc = parseInt(limites.bufferNizuc) || 0;



            let bufferSunrise = parseInt(limites.bufferSunrise) || 0;



            let bufferGrand = parseInt(limites.bufferGrand) || 0;



            



            lobbies.forEach(lobby => {



                let volLobbyRaw = parseInt(dVol[lobby.toLowerCase().replace(' ', '')]) || 0; 



                let bufferLobby = 0;



                if (lobby === 'THE GRAND') { volLobbyRaw = parseInt(dVol.grand) || 0; bufferLobby = bufferGrand; }



                else if (lobby === 'NIZUC') { bufferLobby = bufferNizuc; }



                else if (lobby === 'SUNRISE') { bufferLobby = bufferSunrise; }



                



                let volLobby = Math.max(0, volLobbyRaw - bufferLobby);



                



                let needed6am = 0; for(let r of r6) { if(volLobby >= r.v) { needed6am = r.r; break; } }



                let needed7am = 0; for(let r of r7) { if(volLobby >= r.v) { needed7am = r.r; break; } }



                let neededCierre = 0; for(let r of rC) { if(volLobby >= r.v) { neededCierre = r.r; break; } }



                



                // REGLA CIERRE NIZUC: Forzar siempre 1 Cierre en Nizuc si no hay



                if (lobby === 'NIZUC') {



                    neededCierre = Math.max(1, neededCierre);



                }



                



                let neededEncargado = 1; // Explicit rule: 1 Encargado per lobby (entra a las 6am)



                let neededEA = 1;        // Explicit rule: 1 EA per lobby (entra a las 7am)



                



                // E entra a las 6am → resta del cupo de 6am



                // EA entra a las 7am → resta del cupo de 7am



                needed6am = Math.max(0, needed6am - neededEncargado);



                needed7am = Math.max(0, needed7am - neededEA);







                let peopleToday = sellers.filter(s => generatedSchedule[s.name][d].lobby === lobby && !generatedSchedule[s.name][d].isOff);







                function assignRole(roleName, neededCount, maxLimitParam) {



                    let maxL = parseInt(limites[maxLimitParam]) || 2;
                    let excluirTopN = limites.excluirTop6am !== undefined && !isNaN(parseInt(limites.excluirTop6am)) ? parseInt(limites.excluirTop6am) : 0;
                    
                    // Modificamos el maxL por vendedor más abajo, así que convertimos maxL en una función o aplicamos la regla dentro de attemptAssign







                    let count = 0;



                    



                    // First try assigning to 'Normal' (8am) people



                    const attemptAssign = (skipTop, enforceMaxL) => {
                        let targetBase = 'Normal';
                        if (onlyRoles) {
                            if (roleName === 'E') targetBase = '6am';
                            else if (roleName === 'EA' || roleName === 'EA_Cierre') targetBase = '7am';
                        }
                        let pool = peopleToday.filter(p => generatedSchedule[p.name][d].role === targetBase);



                        pool.sort((a,b) => {
                            const getScore = (pName) => {
                                let score = 0;
                                if (roleName === '6am' || roleName === 'E') {
                                    score = (stats[pName].roles['6am'] || 0) + (stats[pName].roles['E'] || 0);
                                } else if (roleName === '7am' || roleName === 'EA' || roleName === 'EA_Cierre') {
                                    score = (stats[pName].roles['7am'] || 0) + (stats[pName].roles['EA'] || 0) + (stats[pName].roles['EA_Cierre'] || 0);
                                } else {
                                    score = stats[pName].roles[roleName] || 0;
                                }

                                // REGLA: Dar preferencia a que abran lo menos posible los que no tienen descansos (trabajan 7 días)
                                if (stats[pName].daysOffAssigned === 0 && (roleName === '6am' || roleName === 'E' || roleName === '7am' || roleName === 'EA')) {
                                    score += 1.5;
                                }
                                return score;
                            };
                            return getScore(a.name) - getScore(b.name);
                        });



                        for(let i=0; i<pool.length && count<neededCount; i++){



                            let candidate = pool[i];



                            



                            if (skipTop && (roleName === '6am' || roleName === 'E' || roleName === 'EA' || roleName === '7am') && candidate.ranking <= excluirTopN) {



                                continue;



                            }







                            let cRules = vendorRules[candidate.name] || [];



                            let isBlocked = false;



                            for (let r of cRules) {



                                if (r.rule === 'BLOQUEAR_TURNO') {



                                    const todayStr = DAY_NAMES[new Date(d + 'T12:00:00').getDay()];







                                    let blockedShiftMatches = (roleName === r.shift);



                                    if (r.shift === '6am' && (roleName === 'E' || roleName === 'EA')) blockedShiftMatches = true; 







                                    if (blockedShiftMatches && r.days && r.days.includes(todayStr)) {



                                        isBlocked = true; break;



                                    }



                                }



                            }



                            if (isBlocked) continue; // BLOQUEAR_TURNO is never relaxed







                            // Límite máximo dinámico: si no tienen descansos, su límite baja en 1 para forzarlos a ser ignorados en Pasos 1 y 2
                            let currentMaxL = maxL;
                            if (stats[candidate.name].daysOffAssigned === 0 && (roleName === '6am' || roleName === 'E' || roleName === '7am' || roleName === 'EA')) {
                                currentMaxL = Math.max(0, maxL - 1);
                            }

                            let combinedCurrentScore = 0;
                            if (roleName === '6am' || roleName === 'E') {
                                combinedCurrentScore = (stats[candidate.name].roles['6am'] || 0) + (stats[candidate.name].roles['E'] || 0);
                            } else if (roleName === '7am' || roleName === 'EA' || roleName === 'EA_Cierre') {
                                combinedCurrentScore = (stats[candidate.name].roles['7am'] || 0) + (stats[candidate.name].roles['EA'] || 0) + (stats[candidate.name].roles['EA_Cierre'] || 0);
                            } else {
                                combinedCurrentScore = stats[candidate.name].roles[roleName] || 0;
                            }

                            if (!enforceMaxL || combinedCurrentScore < currentMaxL) {



                                generatedSchedule[candidate.name][d].role = roleName;



                                stats[candidate.name].roles[roleName]++;



                                count++;



                            }



                        }



                    };







                    attemptAssign(true, true);   // Pass 1: Strict



                    if (count < neededCount) attemptAssign(false, true);  // Pass 2: Allow top sellers



                    if (count < neededCount && roleName !== 'Cierre') attemptAssign(false, false); // Pass 3: Allow exceeding maxL limit per week (DISABLED FOR CIERRE)



                    



                    // REGLA CIERRE NIZUC EXTENDIDA: Si falló asignar Cierre a un 'Normal', intentar robárselo a alguien de 7am.



                    if (roleName === 'Cierre' && count < neededCount && lobby === 'NIZUC') {



                        let pool7am = peopleToday.filter(p => generatedSchedule[p.name][d].role === '7am' && (stats[p.name].roles['Cierre'] || 0) < maxL);



                        if (pool7am.length > 0) {



                            let candidate = pool7am[0];



                            generatedSchedule[candidate.name][d].role = roleName;



                            stats[candidate.name].roles['7am']--; // Restáore 7am stat



                            stats[candidate.name].roles[roleName]++;



                            count++;



                            needed7am++; // Because we stole a 7am, we increase 7am need!



                        }



                    }



                }







                assignRole('E', neededEncargado, 'maxE');



                assignRole('EA', neededEA, 'maxEA');



                assignRole('Cierre', neededCierre, 'maxCierre');



                if (!onlyRoles) {
                    assignRole('6am', needed6am, 'max6am');
                    assignRole('7am', needed7am, 'max7am');
                } 







                // REGLA: Si el lobby tiene exactamente 2 vendedores en total este día, 



                // el que tiene rol EA (Early) absorbe también el Cierre.



                let lobbyWorkers = sellers.filter(s => generatedSchedule[s.name][d].lobby === lobby && !generatedSchedule[s.name][d].isOff);



                if (lobbyWorkers.length === 2) {



                    let eaWorker = lobbyWorkers.find(s => generatedSchedule[s.name][d].role === 'EA');



                    if (eaWorker) {



                        generatedSchedule[eaWorker.name][d].role = 'EA_Cierre';



                        stats[eaWorker.name].roles['Cierre']++;



                    }



                }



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







        // ── STATS HELPERS ──────────────────────────────────────────────────



        const addRoleStats = (workerName, roleStr) => {



            if (roleStr === 'Normal' || roleStr === 'Descanso') return;



            if (roleStr === 'EA_Cierre') {



                stats[workerName].roles['EA'] = (stats[workerName].roles['EA'] || 0) + 1;



                stats[workerName].roles['Cierre'] = (stats[workerName].roles['Cierre'] || 0) + 1;



            } else {



                stats[workerName].roles[roleStr] = (stats[workerName].roles[roleStr] || 0) + 1;



            }



        };



        const removeRoleStats = (workerName, roleStr) => {



            if (roleStr === 'Normal' || roleStr === 'Descanso') return;



            if (roleStr === 'EA_Cierre') {



                if (stats[workerName].roles['EA']) stats[workerName].roles['EA']--;



                if (stats[workerName].roles['Cierre']) stats[workerName].roles['Cierre']--;



            } else {



                if (stats[workerName].roles[roleStr]) stats[workerName].roles[roleStr]--;



            }



        };







        if (!onlyRoles) {
        // ─── FASE 5.5: Distribuci\u00f3n equitativa de 6am ────────────────────────



        // REGLA DURA : no exceder el cap diario de 6am por lobby (E + rol 6am)



        // REGLA BLANDA: weekly max de rol puede ignorarse en este paso



        // SIN exclusiones (no hay stats todav\u00eda)



        // ─────────────────────────────────────────────────────────────────────







        // E entra a las 6am



        const getEffective6am = (name) => {
            let score = (stats[name].roles['6am'] || 0) + (stats[name].roles['E'] || 0);
            if (stats[name].daysOffAssigned === 0) {
                score += 1.5;
            }
            return score;
        };



        // Personas que f\u00edsicamente entran a las 6am en un lobby ese día



        const count6amInLobby = (lobby, d) =>



            sellers.filter(s => {



                let c = generatedSchedule[s.name][d];



                return !c.isOff && c.lobby === lobby && (c.role === '6am' || c.role === 'E');



            }).length;







        // Cap m\u00e1ximo por volumen ese día en ese lobby



        const getMax6amForDay = (lobby, d) => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let volRaw = 0, buffer = 0;



            if (lobby === 'THE GRAND')  { volRaw = parseInt(dVol.grand)   || 0; buffer = parseInt(limites.bufferGrand)   || 0; }



            else if (lobby === 'SUNRISE') { volRaw = parseInt(dVol.sunrise) || 0; buffer = parseInt(limites.bufferSunrise) || 0; }



            else if (lobby === 'NIZUC')   { volRaw = parseInt(dVol.nizuc)   || 0; buffer = parseInt(limites.bufferNizuc)   || 0; }



            let vol = Math.max(0, volRaw - buffer);



            let cap = 0;



            for (let r of r6) { if (vol >= r.v) { cap = r.r; break; } }



            return cap;



        };







        // Puede este vendedor recibir el rol '6am' ese día?



        const canTake6am = (s, d) => {

            let cell = generatedSchedule[s.name][d];

            if (cell.isOff) return false;

            if (cell.role === 'E') return false; // ya está\\u00e1 en 6am como Encargado

            

            // Los roles 'Cierre' y 'EA_Cierre' ya NO bloquean, se pueden intercambiar/sobrescribir

            

            // BLOQUEAR_TURNO



            const todayStr = DAY_NAMES[new Date(d + 'T12:00:00').getDay()];



            for (let r of vendorRules[s.name] || []) {



                if (r.rule === 'BLOQUEAR_TURNO' && r.shift === '6am' && r.days && r.days.includes(todayStr)) return false;



            }



            return true;



        };







        // ── PASO 1: Intercambio por pares (mayor cede a menor) ──────────────



        // Swap seg\u00faro: ambos cambian rol Y lobby ese día → el cap del lobby no cambia



        let swapping = true;



        let swapIter = 0;



        while (swapping && swapIter++ < 400) {



            swapping = false;







            let sorted = [...sellers].sort((a, b) => getEffective6am(a.name) - getEffective6am(b.name));



            



            // Si ya está\u00e1 balanceado (diff <= 1) y nadie tiene 0, terminamos



            if (getEffective6am(sorted[0].name) > 0 &&



                getEffective6am(sorted[sorted.length-1].name) - getEffective6am(sorted[0].name) <= 1) break;







            let made = false;



            // Iterar de mayor a menor buscando par v\u00e1lido



            for (let hi = sorted.length - 1; hi >= 0 && !made; hi--) {



                let sB = sorted[hi];



                // Puede donar si tiene >= 2 madrugadas en total (6am + E)



                if (getEffective6am(sB.name) < 2) continue;







                for (let lo = 0; lo < hi && !made; lo++) {



                    let sA = sorted[lo];



                    if (getEffective6am(sA.name) >= getEffective6am(sB.name)) break;







                    for (let d of weekDates) {



                        let cellB = generatedSchedule[sB.name][d];



                        let cellA = generatedSchedule[sA.name][d];







                        if (cellB.role !== '6am' && cellB.role !== 'E') continue;



                        if (!canTake6am(sA, d)) continue;







                        



                        let lobbyA = cellA.lobby, lobbyB = cellB.lobby;



                        if (lobbyA !== lobbyB) {



                            if (lobbyB === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                            if (lobbyA === 'NIZUC' && stats[sB.name].lobbies['NIZUC'] >= 1) continue;



                            



                            // NO ROMPER LIMITES DE ORO



                            let limitMaxGrand = parseInt(limites.maxGrand) || 3;



                            let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;



                            



                            if (lobbyB === 'THE GRAND' && stats[sA.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyB === 'SUNRISE' && stats[sA.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                            



                            if (lobbyA === 'THE GRAND' && stats[sB.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyA === 'SUNRISE' && stats[sB.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                        }











                        let oldRoleA = cellA.role;



                        let oldRoleB = cellB.role;







                        cellA.role = oldRoleB; cellA.lobby = lobbyB;



                        cellB.role = oldRoleA; cellB.lobby = lobbyA;







                        addRoleStats(sA.name, oldRoleB);



                        removeRoleStats(sA.name, oldRoleA);



                        removeRoleStats(sB.name, oldRoleB);



                        addRoleStats(sB.name, oldRoleA);







                        if (lobbyA !== lobbyB) {



                            stats[sA.name].lobbies[lobbyA]--; stats[sA.name].lobbies[lobbyB]++;



                            stats[sB.name].lobbies[lobbyB]--; stats[sB.name].lobbies[lobbyA]++;



                        }







                        swapping = true; made = true; break;



                    }



                }



            }



        }







        // ── PASO 2: Force-assign para quien sigue en 0 (respetando SOLO el cap) ─



        sellers.forEach(sA => {



            if (getEffective6am(sA.name) > 0) return;







            let assigned = false;



            for (let d of weekDates) {



                if (!canTake6am(sA, d)) continue;







                let cell = generatedSchedule[sA.name][d];



                let currentLobby = cell.lobby;







                // Buscar lobby con cupo: primero el actual, luego alternativos con m\u00e1s espacio



                let candidateLobbies = [...lobbies].sort((a, b) => {



                    if (a === currentLobby) return -1;



                    if (b === currentLobby) return 1;



                    return (getMax6amForDay(b, d) - count6amInLobby(b, d))



                         - (getMax6amForDay(a, d) - count6amInLobby(a, d));



                });







                for (let altLobby of candidateLobbies) {



                    if (altLobby === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                    if (count6amInLobby(altLobby, d) >= getMax6amForDay(altLobby, d)) continue;







                    let oldRole = cell.role;



                    if (altLobby !== currentLobby) {



                        stats[sA.name].lobbies[currentLobby]--;



                        stats[sA.name].lobbies[altLobby]++;



                        cell.lobby = altLobby;



                    }



                    cell.role = '6am';



                    addRoleStats(sA.name, '6am');



                    removeRoleStats(sA.name, oldRole);



                    



                    assigned = true;



                    break;



                }



                if (assigned) break;



            }



        });







        // ─── FASE 5.6: Distribuci\u00f3n equitativa de 7am ────────────────────────



        // EA y EA_Cierre entran a las 7am



        const getEffective7am = (name) => {
            let score = (stats[name].roles['7am'] || 0) + (stats[name].roles['EA'] || 0) + (stats[name].roles['EA_Cierre'] || 0);
            if (stats[name].daysOffAssigned === 0) {
                score += 1.5;
            }
            return score;
        };







        const count7amInLobby = (lobby, d) =>



            sellers.filter(s => {



                let c = generatedSchedule[s.name][d];



                return !c.isOff && c.lobby === lobby && (c.role === '7am' || c.role === 'EA' || c.role === 'EA_Cierre');



            }).length;







        const getMax7amForDay = (lobby, d) => {



            let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



            let volRaw = 0, buffer = 0;



            if (lobby === 'THE GRAND')  { volRaw = parseInt(dVol.grand)   || 0; buffer = parseInt(limites.bufferGrand)   || 0; }



            else if (lobby === 'SUNRISE') { volRaw = parseInt(dVol.sunrise) || 0; buffer = parseInt(limites.bufferSunrise) || 0; }



            else if (lobby === 'NIZUC')   { volRaw = parseInt(dVol.nizuc)   || 0; buffer = parseInt(limites.bufferNizuc)   || 0; }



            let vol = Math.max(0, volRaw - buffer);



            let cap = 0;



            for (let r of r7) { if (vol >= r.v) { cap = r.r; break; } }



            return cap;



        };







        const canTake7am = (s, d) => {



            let cell = generatedSchedule[s.name][d];



            if (cell.isOff) return false;



            if (cell.role === '6am' || cell.role === 'E') return false; 



            



            const todayStr = DAY_NAMES[new Date(d + 'T12:00:00').getDay()];



            for (let r of vendorRules[s.name] || []) {



                if (r.rule === 'BLOQUEAR_TURNO' && r.shift === '7am' && r.days && r.days.includes(todayStr)) return false;



            }



            return true;



        };







        let swapping7 = true;



        let swapIter7 = 0;



        while (swapping7 && swapIter7++ < 400) {



            swapping7 = false;



            let sorted = [...sellers].sort((a, b) => getEffective7am(a.name) - getEffective7am(b.name));



            if (getEffective7am(sorted[0].name) > 0 && getEffective7am(sorted[sorted.length-1].name) - getEffective7am(sorted[0].name) <= 1) break;







            let made = false;



            for (let hi = sorted.length - 1; hi >= 0 && !made; hi--) {



                let sB = sorted[hi];



                if (getEffective7am(sB.name) < 2) continue;







                for (let lo = 0; lo < hi && !made; lo++) {



                    let sA = sorted[lo];



                    if (getEffective7am(sA.name) >= getEffective7am(sB.name)) break;







                    for (let d of weekDates) {



                        let cellB = generatedSchedule[sB.name][d];



                        let cellA = generatedSchedule[sA.name][d];







                        if (cellB.role !== '7am' && cellB.role !== 'EA' && cellB.role !== 'EA_Cierre') continue;



                        if (!canTake7am(sA, d)) continue;







                        



                        let lobbyA = cellA.lobby, lobbyB = cellB.lobby;



                        if (lobbyA !== lobbyB) {



                            if (lobbyB === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                            if (lobbyA === 'NIZUC' && stats[sB.name].lobbies['NIZUC'] >= 1) continue;



                            



                            // NO ROMPER LIMITES DE ORO



                            let limitMaxGrand = parseInt(limites.maxGrand) || 3;



                            let limitMaxSunrise = parseInt(limites.maxSunrise) || 3;



                            



                            if (lobbyB === 'THE GRAND' && stats[sA.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyB === 'SUNRISE' && stats[sA.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                            



                            if (lobbyA === 'THE GRAND' && stats[sB.name].lobbies['THE GRAND'] >= limitMaxGrand) continue;



                            if (lobbyA === 'SUNRISE' && stats[sB.name].lobbies['SUNRISE'] >= limitMaxSunrise) continue;



                        }











                        let oldRoleA = cellA.role;



                        let oldRoleB = cellB.role;







                        cellA.role = oldRoleB; cellA.lobby = lobbyB;



                        cellB.role = oldRoleA; cellB.lobby = lobbyA;







                        addRoleStats(sA.name, oldRoleB);



                        removeRoleStats(sA.name, oldRoleA);



                        removeRoleStats(sB.name, oldRoleB);



                        addRoleStats(sB.name, oldRoleA);







                        if (lobbyA !== lobbyB) {



                            stats[sA.name].lobbies[lobbyA]--; stats[sA.name].lobbies[lobbyB]++;



                            stats[sB.name].lobbies[lobbyB]--; stats[sB.name].lobbies[lobbyA]++;



                        }







                        swapping7 = true; made = true; break;



                    }



                }



            }



        }







        sellers.forEach(sA => {



            if (getEffective7am(sA.name) > 0) return;



            let assigned = false;



            for (let d of weekDates) {



                if (!canTake7am(sA, d)) continue;



                let cell = generatedSchedule[sA.name][d];



                let currentLobby = cell.lobby;







                let candidateLobbies = [...lobbies].sort((a, b) => {



                    if (a === currentLobby) return -1;



                    if (b === currentLobby) return 1;



                    return (getMax7amForDay(b, d) - count7amInLobby(b, d))



                         - (getMax7amForDay(a, d) - count7amInLobby(a, d));



                });







                for (let altLobby of candidateLobbies) {



                    if (altLobby === 'NIZUC' && stats[sA.name].lobbies['NIZUC'] >= 1) continue;



                    if (count7amInLobby(altLobby, d) >= getMax7amForDay(altLobby, d)) continue;







                    let oldRole = cell.role;



                    if (altLobby !== currentLobby) {



                        stats[sA.name].lobbies[currentLobby]--;



                        stats[sA.name].lobbies[altLobby]++;



                        cell.lobby = altLobby;



                    }



                    cell.role = '7am';



                    addRoleStats(sA.name, '7am');



                    removeRoleStats(sA.name, oldRole);



                    assigned = true;



                    break;



                }



                if (assigned) break;



            }



        });















        } // FIN DE if (!onlyRoles) para FASE 5.5 y 5.6
        
        // FASE 6: Renderizar UI



        renderHorarioGrid(weekDates, sellers, afectos, false);







        // Show Save Draft button now that a schedule exists in memory



        const _btnDraft = document.getElementById('btnGuardarBorrador');



        if (_btnDraft) _btnDraft.style.display = 'block';
        if (document.getElementById('btnAutoFill')) document.getElementById('btnAutoFill').style.display = 'block';







        { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }







    } catch (e) {



        { const _ov2 = document.getElementById('loadingOverlay'); if (_ov2) _ov2.style.display = 'none'; }



        console.error(e);



        alert('Error al generar el horario: ' + e.message);



    }



};







var global_weekDates = [];



var global_sellers = [];



var global_afectos = {};



var global_isReadonly = false;







function renderHorarioGrid(weekDates, sellers, afectos, isReadonly) {



    global_weekDates = weekDates;



    global_sellers = sellers;



    global_afectos = afectos;



    global_isReadonly = isReadonly;







    let sellerStats = {};



    sellers.forEach(s => {



        let counts = { grand:0, sunrise:0, nizuc:0, r6:0, r7:0, cierre:0, off:0 };



        weekDates.forEach(d => {



            let cell = generatedSchedule[s.name] && generatedSchedule[s.name][d];



            if (cell) {



                if (cell.isOff) counts.off++;



                else {



                    if (cell.lobby === 'THE GRAND') counts.grand++;



                    if (cell.lobby === 'SUNRISE') counts.sunrise++;



                    if (cell.lobby === 'NIZUC') counts.nizuc++;



                    if (cell.role === '6am' || cell.role === 'E') counts.r6++;



                    if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') counts.r7++;



                    if (cell.role === 'Cierre' || cell.role === 'EA_Cierre') counts.cierre++;



                }



            }



        });



        let arr = [];



        arr.push(`G: ${counts.grand}`);



        arr.push(`S: ${counts.sunrise}`);



        arr.push(`N: ${counts.nizuc}`);



        arr.push(`6am: ${counts.r6}`);



        arr.push(`7am: ${counts.r7}`);



        arr.push(`C: ${counts.cierre}`);



        arr.push(`D: ${counts.off}`);



        



        sellerStats[s.name] = arr.length > 0 ? arr.join(' | ') : 'Sin turnos';



    });







    const container = document.getElementById('horarioContent') || document.getElementById('horarioContentArea');



    if(!container) return;







    const lobbies = {



        'THE GRAND': { class: 'grand', afectosKey: 'grand', display: 'G R A N D' },



        'SUNRISE': { class: 'sunrise', afectosKey: 'sunrise', display: 'S U N R I S E' },



        'NIZUC': { class: 'nizuc', afectosKey: 'nizuc', display: 'N I Z U C' }



    };



    const shifts = [



        { key: '6am', label: '6:00 a.m.' },



        { key: '7am', label: '7:00 a.m.' },



        { key: '8am', label: '8:00 a.m.' },



        { key: 'Arpon', label: 'Arpón 🔱' }



    ];







    let html = `



    <style>



        .matrix-table { --table-border: #94a3b8; width: 100%; border-collapse: collapse; text-align: center; min-width: 1100px; font-family: 'Outfit', sans-serif; background: var(--bg-main); color: var(--text-main); font-size: 0.85rem; }



        :root[data-theme="dark"] .matrix-table, [data-theme="dark"] .matrix-table { --table-border: #475569; }



        .matrix-table th { background: var(--bg-elevated); padding: 0.5rem; font-weight: 600; color: var(--text-main); text-transform: uppercase; font-size: 0.85rem; border: 1px solid var(--table-border); }



        .matrix-table .th-lobby { width: 30px; writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 2px; font-size: 1rem; font-weight: 700; position: sticky; left: 0; z-index: 10; background: var(--bg-elevated); border-right: 1px solid var(--table-border); }



        .matrix-table .th-shift { width: 70px; font-weight: 600; font-size: 0.85rem; color: var(--text-muted); position: sticky; left: 30px; z-index: 9; background: var(--bg-elevated); border-right: 1px solid var(--table-border); }



        .matrix-table td { padding: 0; border: 1px solid var(--table-border); vertical-align: top; background: var(--bg-card) !important; }



        .matrix-table tbody tr { border-bottom: 2px solid var(--table-border); }



        .matrix-table .afectos-row { background: var(--secondary) !important; font-weight: bold; font-size: 0.75rem; color: var(--secondary-text) !important; }



        .matrix-table .afectos-cell { padding: 0.2rem; border-bottom: 1px solid var(--table-border); }



        .matrix-table .names-container { display: flex; flex-direction: column; height: 100%; position: relative; padding-top: 1.5rem; }



        .matrix-table .headcount-badge { position: absolute; top: 4px; right: 4px; background: var(--border-color); color: var(--text-muted); font-size: 0.85rem; font-weight: 700; padding: 2px 6px; border-radius: 12px; letter-spacing: 0.5px; }



        .matrix-table .name-badge { padding: 0.4rem; font-size: 1rem; font-weight: bold; color: var(--text-main) !important; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; cursor: grab; }



        .matrix-table .name-badge:active { cursor: grabbing; }



        .matrix-table .name-badge:last-child { border-bottom: none; }



        .matrix-table .name-badge:hover { background: var(--border-color); }



        .matrix-table .drop-zone { min-height: 25px; transition: background 0.2s, border 0.2s; border: 1px dashed transparent; }



        .matrix-table .drag-over { background: rgba(56, 189, 248, 0.2) !important; border: 1px dashed #f8fafc !important; }



        .matrix-table .drag-over-top { border-top: 3px solid #f8fafc !important; border-top-left-radius: 0; border-top-right-radius: 0; }



        .matrix-table .icons-span { font-size: 0.85rem; display: flex; gap: 0.2rem; }



        



        .matrix-table .shift-6am .name-badge { border-left: 3px solid #10b981; padding-left: 0.6rem; background: rgba(16, 185, 129, 0.08); color: var(--text-main); }



        .matrix-table .shift-7am .name-badge { border-left: 3px solid #8b5cf6; padding-left: 0.6rem; background: rgba(139, 92, 246, 0.08); color: var(--text-main); }



        .matrix-table .shift-8am .name-badge { border-left: 3px solid #0ea5e9; padding-left: 0.6rem; background: rgba(14, 165, 233, 0.08); color: var(--text-main); }



          .matrix-table .shift-Arpon .name-badge { border-left: 3px solid #f97316; padding-left: 0.6rem; background: rgba(249, 115, 22, 0.08); color: #f97316 !important; font-weight: bold; }



        



        .matrix-table .row-grand .th-lobby { background: rgba(245, 158, 11, 0.12); color: #d97706; }



        .matrix-table .row-grand td { background: rgba(245, 158, 11, 0.04) !important; }



        .matrix-table .row-sunrise .th-lobby { background: rgba(236, 72, 153, 0.12); color: #db2777; }



        .matrix-table .row-sunrise td { background: rgba(236, 72, 153, 0.04) !important; }



        .matrix-table .row-nizuc .th-lobby { background: rgba(59, 130, 246, 0.12); color: #2563eb; }



        .matrix-table .row-nizuc td { background: rgba(59, 130, 246, 0.04) !important; }



        .matrix-table .row-off .th-lobby { background: var(--secondary); color: var(--text-muted); }



        .matrix-table .row-off td { background: var(--bg-card) !important; }



    </style>



    <div style="overflow-x: auto; padding-bottom: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">



        <table class="matrix-table">



            <thead>



                <tr>



                    <th colspan="2">HORARIO OPERATIVO</th>`;



    



    const daysName = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];



    weekDates.forEach(d => {



        let dt = new Date(d + 'T12:00:00');



        let dVol = afectos[d] || {nizuc:0, sunrise:0, grand:0};



        let totalShots = (parseInt(dVol.nizuc)||0) + (parseInt(dVol.sunrise)||0) + (parseInt(dVol.grand)||0);



        let shotsHtml = `<div style="color:#10b981; font-size:1rem; font-weight:800; margin-bottom:2px;">${totalShots} SHOTS</div>`;



        html += `<th>${shotsHtml}${daysName[dt.getDay()]}<br><span style="color: var(--text-muted);font-size:0.75rem;">${d.split('-').reverse().slice(0,2).join('/')}</span></th>`;



    });



    html += `</tr></thead><tbody>`;







    let matrix = {



        'THE GRAND': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} },



        'SUNRISE': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} },



        'NIZUC': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} }



    };



    let offMatrix = {};



    



    weekDates.forEach(d => {



        ['THE GRAND', 'SUNRISE', 'NIZUC'].forEach(l => {



            matrix[l]['6am'][d] = [];



            matrix[l]['7am'][d] = [];



            matrix[l]['8am'][d] = [];



            matrix[l]['Arpon'][d] = [];



        });



        offMatrix[d] = [];



    });







    sellers.forEach(s => {



        weekDates.forEach(d => {



            let cell = generatedSchedule[s.name][d];



            if (cell.isOff) {



                offMatrix[d].push({ name: s.name, isRequestá: cell.isRequestá || false, role: cell.role, tier: s.tier || '' });



            } else if (cell.lobby && matrix[cell.lobby]) {



                let rowKey = '8am'; 



                if (cell.role === '6am' || cell.role === 'E') rowKey = '6am';



                if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') rowKey = '7am';



                if (cell.role === 'Arpon') rowKey = 'Arpon';



                



                matrix[cell.lobby][rowKey][d].push({ name: s.name, role: cell.role, tier: s.tier || '' });



            }



        });



    });







    Object.keys(lobbies).forEach(lobbyName => {



        let lData = lobbies[lobbyName];



        



        



        html += `<tr class="row-${lData.class}">`;



        html += `<th class="th-lobby" rowspan="6">${lData.display}</th>`;



        html += `<td class="afectos-row th-shift">AFECTOS ZM</td>`;



        weekDates.forEach(d => {



            let vol = 0;



            if (afectos[d]) vol = parseInt(afectos[d][lData.afectosKey]) || 0;



            html += `<td class="afectos-row afectos-cell">${vol}</td>`;



        });



        html += `</tr>`;



        



        html += `<tr class="row-${lData.class}">`;



        html += `<td class="afectos-row th-shift" style="background: rgba(0,0,0,0.4); color: #f8fafc; font-size: 0.85rem;">VENDEDORES</td>`;



        weekDates.forEach(d => {



            let totalWorkers = 0;



            shifts.forEach(shiftObj => {



                totalWorkers += (matrix[lobbyName][shiftObj.key][d] || []).length;



            });



            html += `<td class="afectos-row afectos-cell" style="background: rgba(0,0,0,0.4); color: #f8fafc;">${totalWorkers}</td>`;



        });



        html += `</tr>`;



        



        shifts.forEach(shiftObj => {



            html += `<tr class="row-${lData.class} shift-${shiftObj.key}">`;



            html += `<td class="th-shift" style="border-bottom: 1px solid #475569;">${shiftObj.label}</td>`;



            weekDates.forEach(d => {



                let dropAttrs = isReadonly ? 'class="names-container"' : `class="names-container drop-zone" ondragover="window.allowDrop(event)" ondragleave="window.dragLeave(event)" ondrop="window.dropSeller(event, '${d}', '${lobbyName}', '${shiftObj.key}')"`;



                html += `<td><div ${dropAttrs}>`;



                



                let workers = matrix[lobbyName][shiftObj.key][d];



                if (workers && workers.length > 0) {



                    workers.sort((a, b) => {



                        let aCell = generatedSchedule[a.name][d] || {};



                        let bCell = generatedSchedule[b.name][d] || {};



                        



                        if (aCell.orderIndex !== undefined && bCell.orderIndex !== undefined) return aCell.orderIndex - bCell.orderIndex;



                        if (aCell.orderIndex !== undefined) return -1;



                        if (bCell.orderIndex !== undefined) return 1;







                        let aSpecial = (a.role === 'Cierre' || a.role === 'E' || a.role === 'EA' || a.role === 'EA_Cierre') ? 1 : 0;



                        let bSpecial = (b.role === 'Cierre' || b.role === 'E' || b.role === 'EA' || b.role === 'EA_Cierre') ? 1 : 0;



                        return bSpecial - aSpecial; // Special roles come first (1 comes before 0)



                    });



                    



                    workers.forEach(w => {



                        let suffix = "";



                        if (w.role === 'E') suffix = " <span style='font-weight:900; color:#10b981'>E</span>";



                        if (w.role === 'EA') suffix = " <span style='font-weight:900; color:#8b5cf6'>EA</span>";



                        if (w.role === 'Cierre') suffix = " <span style='font-weight:900; color:#eab308'>*</span>";



                        if (w.role === 'EA_Cierre') suffix = " <span style='font-weight:900; color:#8b5cf6'>EA</span> <span style='font-weight:900; color:#eab308'>*</span>";



                        if (w.role === 'Arpon') suffix = " <span style='font-size:1.1rem; margin-left: 4px;'> </span>";



                        



                        let clickAction = isReadonly ? '' : `onclick="if(window.isDragging) return; editCell('${w.name}', '${d}')" style="cursor:pointer;"`;



                        let dragAttrs = isReadonly ? '' : `draggable="true" ondragstart="window.dragStart(event, '${w.name}', '${d}', '${lobbyName}', '${shiftObj.key}')" ondragend="window.dragEnd(event)" ondragover="window.allowDropName(event)" ondragleave="window.dragLeaveName(event)" ondrop="window.dropOnName(event, '${w.name}', '${d}', '${lobbyName}', '${shiftObj.key}')"`;



                        let cleanName = w.name.replace(/VACACIONES/i, '').trim();



                        let badgeTitle = sellerStats[w.name] || '';



                        



                        let tierBadge = '';



                        let isVend = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage);



                        if (w.tier && !isVend) {



                            let tc = '#1e293b'; // dark slate for D



                            if(w.tier === 'A') tc = '#f59e0b';



                            if(w.tier === 'B') tc = '#3b82f6';



                            if(w.tier === 'C') tc = '#8b5cf6';



                            tierBadge = `<span data-html2canvas-ignore="true" style="display:inline-block; background:${tc}; color:#ffffff !important; font-size:0.65rem; font-weight:900; padding:1px 5px; border-radius:4px; margin-left:6px; line-height:1.5; flex-shrink:0; text-shadow: 0px 0px 2px rgba(0,0,0,0.5);">${w.tier}</span>`;



                        }



                        



                        html += `<div class="name-badge name-drop-zone" ${clickAction} ${dragAttrs} title="${badgeTitle}" style="display:flex; align-items:center; justify-content:space-between;">



                            <span>${cleanName}${suffix}</span>${tierBadge}



                        </div>`;



                    });



                } else {



                    html += `<div style="color: var(--text-muted); font-size: 0.8rem; font-style: italic; padding: 1rem 0;">- - -</div>`;



                }



                html += `</div></td>`;



            });



            html += `</tr>`;



        });



    });







    let hasVacations = false;



    weekDates.forEach(d => {



        if (offMatrix[d] && offMatrix[d].some(w => {



            if (!w.role) return false;



            let rLower = w.role.toLowerCase();



            return rLower !== 'descanso' && rLower !== 'normal' && !rLower.includes('descanso');



        })) {



            hasVacations = true;



        }



    });







    html += `<tr class="row-off">



        <th class="th-lobby" rowspan="${hasVacations ? 3 : 2}">O F F</th>



        <td class="afectos-row th-shift" colspan="8">DESCANSOS PROGRAMADOS</td>



    </tr>



    <tr class="row-off">



        <td class="th-shift">Día Libre</td>`;



    weekDates.forEach(d => {



        let dropAttrsOff = isReadonly ? '' : `ondragover="window.allowDrop(event)" ondragleave="window.dragLeave(event)" ondrop="window.dropOff(event, '${d}')"`;



        html += `<td ${dropAttrsOff}><div class="names-container drop-zone" style="padding-top: 1.5rem; min-height: 40px;">`;



        let offWorkers = offMatrix[d] || [];



        let regularOffs = offWorkers.filter(w => {



            if (!w.role) return true;



            let rLower = w.role.toLowerCase();



            return rLower === 'descanso' || rLower === 'normal' || rLower.includes('descanso');



        });



        regularOffs.sort((a, b) => {



            let aCell = generatedSchedule[a.name][d] || {};



            let bCell = generatedSchedule[b.name][d] || {};



            if (aCell.orderIndex !== undefined && bCell.orderIndex !== undefined) return aCell.orderIndex - bCell.orderIndex;



            if (aCell.orderIndex !== undefined) return -1;



            if (bCell.orderIndex !== undefined) return 1;



            



            let aReq = aCell.isRequestá ? 1 : 0;



            let bReq = bCell.isRequestá ? 1 : 0;



            if (aReq !== bReq) return aReq - bReq;



            return a.name.localeCompare(b.name);



        });



        



        if (regularOffs.length > 0) {



            html += `<div class="headcount-badge" style="grid-column: 1 / -1; justify-self: end; margin-bottom: 4px;">${regularOffs.length} off</div>`;



            regularOffs.forEach(w => {



                let offIndex = 1;



                for (let prevDay of weekDates) {



                    if (prevDay === d) break;



                    if (generatedSchedule[w.name] && generatedSchedule[w.name][prevDay] && generatedSchedule[w.name][prevDay].isOff) {



                        offIndex++;



                    }



                }



                let cleanName = w.name.replace(/VACACIONES/i, '').trim();



                let displayName = `${cleanName} (${offIndex})`;



                let clickAction = isReadonly ? '' : `onclick="if(window.isDragging) return; editCell('${w.name}', '${d}')" style="cursor:pointer;"`;



                let dragAttrs = isReadonly ? '' : `draggable="true" ondragstart="window.dragStart(event, '${w.name}', '${d}', 'OFF', 'OFF')" ondragend="window.dragEnd(event)" ondragover="window.allowDropName(event)" ondragleave="window.dragLeaveName(event)" ondrop="window.dropOnNameOff(event, '${w.name}', '${d}')"`;



                



                let isRequestáVisible = w.isRequestá && !isReadonly;



                let bgColor = isRequestáVisible ? 'rgba(56, 189, 248, 0.15) !important' : 'var(--bg-elevated)';



                let borderColor = isRequestáVisible ? 'var(--primary) !important' : 'var(--border-color)';



                let textColor = isRequestáVisible ? 'var(--text-main) !important' : 'var(--text-main)';



                let fontWeight = isRequestáVisible ? 'bold !important' : 'bold';



                let badgeTitle = sellerStats[w.name] ? `${displayName}&#10;${sellerStats[w.name]}` : displayName;



                



                let offTierBadge = '';



                let isVendOff = (typeof isVendedoresPage !== 'undefined' && isVendedoresPage);



                if (w.tier && !isVendOff) {



                    let tc = '#1e293b'; // dark slate for D



                    if(w.tier === 'A') tc = '#f59e0b';



                    if(w.tier === 'B') tc = '#3b82f6';



                    if(w.tier === 'C') tc = '#8b5cf6';



                    offTierBadge = `<span data-html2canvas-ignore="true" style="display:inline-block; background:${tc}; color:#ffffff !important; font-size:0.6rem; font-weight:900; padding:1px 4px; border-radius:4px; margin-left:4px; line-height:1.5; flex-shrink:0; text-shadow: 0px 0px 2px rgba(0,0,0,0.5);">${w.tier}</span>`;



                }



                



                html += `<div class="name-badge off-badge-name" style="display:flex; align-items:center; justify-content:space-between; padding: 0.2rem 0.4rem; background: ${bgColor}; color: ${textColor}; font-weight: ${fontWeight}; border-radius: 4px; font-size: 1rem; border: 1px solid ${borderColor}; overflow: hidden; white-space: nowrap; cursor: grab;" ${clickAction} ${dragAttrs} title="${badgeTitle}"><span style="overflow:hidden; text-overflow:ellipsis;">${displayName}</span>${offTierBadge}</div>`;



            });



        }



        html += `</div></td>`;



    });



    html += `</tr>`;







    if (hasVacations) {



        html += `<tr class="row-off" style="border-top: 1px dashed var(--border-color);">



            <td class="th-shift" style="color: var(--text-muted);">Ausencias / Vac.</td>`;



        weekDates.forEach(d => {



            html += `<td><div class="names-container" style="padding-top: 0.5rem; display: flex; flex-direction: column; gap: 4px; align-items: stretch; justify-items: stretch; padding-bottom: 0.5rem;">`;



            let offWorkers = offMatrix[d] || [];



            let vacOffs = offWorkers.filter(w => {



                if (!w.role) return false;



                let rLower = w.role.toLowerCase();



                return rLower !== 'descanso' && rLower !== 'normal' && !rLower.includes('descanso');



            });



            



            if (vacOffs.length > 0) {



                vacOffs.forEach(w => {



                    let displayName = w.name.replace(/VACACIONES/i, '').trim();



                    let vacType = w.role; // 'Vacaciones', 'Enfermedad', etc.



                    let clickAction = isReadonly ? '' : `onclick="editCell('${w.name}', '${d}')" style="cursor:pointer;"`;



                    



                    html += `<div class="name-badge off-badge-name" style="display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0.2rem 0.1rem; background: var(--secondary) !important; color: var(--text-muted) !important; font-weight: normal !important; border-radius: 4px; font-size: 1rem; border: 1px solid rgba(148, 163, 184, 0.3) !important; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" ${clickAction} title="${displayName} - ${vacType}">${displayName}</div>`;                });



            }



            html += `</div></td>`;



        });



        html += `</tr>`;



    }







    html += `</tbody></table></div>`;



    



    if (!isReadonly) {



    // Lista debug de todos los vendedores incluidos para confirmacin visual



        let sellerNamesList = sellers.map(s => s.name.replace(/VACACIONES/i, '').trim()).sort((a, b) => a.localeCompare(b)).join(', ');



        html += `<div style="margin-top: 1rem; padding: 1rem; background: var(--bg-main); border-radius: 8px; border: 1px dashed var(--border-color); color: var(--text-muted); font-size: 0.8rem; line-height: 1.4;">



            <strong>Total Vendedores Procesados (${sellers.length}):</strong> ${sellerNamesList}



        </div>`;



    



        // TABLA DE RESUMEN DE EQUIDAD



        html += `<div style="margin-top: 2rem; background: var(--bg-main); border-radius: 8px; border: 1px solid var(--border-color); overflow-x: auto;">



            <h4 style="color: var(--text-main); padding: 1rem; margin: 0; border-bottom: 1px solid #374151;">&#x1F4CA; Resumen de Equidad Semanal</h4>



            <table class="matrix-table" style="min-width: 800px; font-size: 0.85rem;">



                <thead>



                    <tr>



                        <th style="text-align: left; padding: 0.8rem;">Vendedor</th>



                        <th style="padding: 0.8rem;">THE GRAND</th>



                        <th style="padding: 0.8rem;">SUNRISE</th>



                        <th style="padding: 0.8rem;">NIZUC</th>



                        <th style="padding: 0.8rem;">6:00 a.m.</th>



                        <th style="padding: 0.8rem;">7:00 a.m.</th>



                        <th style="padding: 0.8rem;">Cierre</th>



                        <th style="padding: 0.8rem;">Descansos</th>



                    </tr>



                </thead>



                <tbody>`;



                



        // Ordenar vendedores alfabticamente para el resumen



        let sortedSellers = [...sellers].sort((a, b) => a.name.localeCompare(b.name));



        



        sortedSellers.forEach(s => {



            let counts = { grand:0, sunrise:0, nizuc:0, r6:0, r7:0, rC:0, off:0 };



            weekDates.forEach(d => {



                let cell = generatedSchedule[s.name][d];



                if (cell) {



                    if (cell.isOff) counts.off++;



                    else {



                        if (cell.lobby === 'THE GRAND') counts.grand++;



                        if (cell.lobby === 'SUNRISE') counts.sunrise++;



                        if (cell.lobby === 'NIZUC') counts.nizuc++;



                        



                        if (cell.role === '6am' || cell.role === 'E') counts.r6++;



                        if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') counts.r7++;



                        if (cell.role === 'Cierre' || cell.role === 'EA_Cierre') counts.rC++;



                    }



                }



            });



            



            // Highlight logic



            let nizucColor = counts.nizuc > 1 ? 'color: #f59e0b; font-weight: bold;' : '';



            let offColor = counts.off === 0 ? 'color: #ef4444; font-weight: bold;' : '';



            let grandColor = counts.grand === 0 ? 'color: #64748b;' : '';



            let sunColor = counts.sunrise === 0 ? 'color: #64748b;' : '';



            let r6Color = counts.r6 === 0 ? 'color: #64748b;' : '';



            let r7Color = counts.r7 === 0 ? 'color: #64748b;' : '';



            let rCColor = counts.rC === 0 ? 'color: #64748b;' : '';



            



            let excluirTopN = 0;



            if (typeof limites !== 'undefined' && limites && limites.excluirTop6am !== undefined) {



                excluirTopN = parseInt(limites.excluirTop6am);



            } else if (typeof window.lastLimites !== 'undefined' && window.lastLimites && window.lastLimites.excluirTop6am !== undefined) {



                excluirTopN = parseInt(window.lastLimites.excluirTop6am);



            }



            if (isNaN(excluirTopN)) excluirTopN = 0;



            



            let isTop = s.ranking <= excluirTopN;



            let displayName = isTop ? `${s.name} <span style="font-size: 0.85rem; color: #eab308; margin-left: 4px;">&#x1F451; Top</span>` : s.name;



            



            html += `<tr style="border-bottom: 1px solid var(--bg-elevated); font-weight: bold;">



                <td style="text-align: left; padding: 0.6rem 0.8rem; border-right: 1px solid #374151; font-weight: bold; background: var(--bg-main);">${displayName}</td>



                <td style="padding: 0.6rem 0.8rem; ${grandColor}">${counts.grand}</td>



                <td style="padding: 0.6rem 0.8rem; ${sunColor}">${counts.sunrise}</td>



                <td style="padding: 0.6rem 0.8rem; ${nizucColor} border-right: 1px solid #374151;">${counts.nizuc}</td>



                <td style="padding: 0.6rem 0.8rem; color: ${counts.r6 > 2 ? '#f8fafc' : (counts.r6 === 0 ? '#475569' : 'var(--text-main)')};">${counts.r6}</td>



                <td style="padding: 0.6rem 0.8rem; ${r7Color}">${counts.r7}</td>



                <td style="padding: 0.6rem 0.8rem; ${rCColor}">${counts.rC}</td>



                <td style="padding: 0.6rem 0.8rem; border-left: 1px dotted #374151; ${offColor}">${counts.off}</td>



            </tr>`;



        });



        



        html += `</tbody></table></div>`;



    }



    



    html += `</div>`;



    



    if (container && !isReadonly) {



        html += `<div style="margin-top: 2rem; display: flex; justify-content: flex-end;">



            <button onclick="saveAndPublishHorario()" class="btn btn-primary" style="background: transparent; padding: 0.8rem 2rem; font-size: 1.1rem; border-radius: 8px; border: 1px solid #10b981; color: #10b981">



                &#x1F4BE; Guardar y Publicar Horario



            </button>



        </div>`;



    }







    container.innerHTML = html;



}







function injectEditModal() {



    if (document.getElementById('editHorarioModal')) return;



    



    const html = `



    <div id="editHorarioModal" class="modal-overlay hidden" style="z-index: 9999; display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.8);">



        <div class="modal-content" style="max-width: 400px; padding: 2rem; background: var(--bg-elevated); border-radius: 12px; border: 1px solid var(--border-color);">



            <h3 style="color:var(--primary); margin-top:0;"> Editar Turno</h3>



            <div class="modal-body" style="display: flex; flex-direction: column; gap: 1rem;">



                <input type="hidden" id="editModalSellerName">



                <input type="hidden" id="editModalDate">



                



                <div id="editModalWarning" style="display: none; background: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; color: #10b981; padding: 0.8rem; border-radius: 8px; font-size: 0.85rem; display: flex; align-items: center; gap: 0.5rem;">



                    <span> </span>



                    <span><strong>Atención:</strong> Este es un día de descanso o vacaciones <strong>Aprobado</strong> por el supervisor en el panel de requestá. Cambiarlo a "Trabajando" anulará el permiso en el horario generado.</span>



                </div>



                



                <div style="background: var(--bg-elevated); padding: 1rem; border-radius: 8px;">



                    <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Estado</label>



                    <select id="editModalEstado" class="stat-input" style="width: 100%; cursor: pointer; background: #374151; color: var(--text-main); padding: 0.5rem; border-radius: 4px; border: 1px solid #4b5563;" onchange="toggleEditModalFields()">



                        <option value="activo">Trabajando</option>



                        <option value="off">Descanso (OFF)</option>



                    </select>



                </div>







                <div id="editModalWorkFields" style="display: flex; flex-direction: column; gap: 1rem;">



                    <div>



                        <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Lobby</label>



                        <select id="editModalLobby" class="stat-input" style="width: 100%; cursor: pointer; background: #374151; color: var(--text-main); padding: 0.5rem; border-radius: 4px; border: 1px solid #4b5563;">



                            <option value="THE GRAND">THE GRAND</option>



                            <option value="SUNRISE">SUNRISE</option>



                            <option value="NIZUC">NIZUC</option>



                        </select>



                    </div>







                    <div>



                        <label style="color: var(--text-muted); font-size: 0.9rem; display: block; margin-bottom: 0.5rem;">Turno / Rol</label>



                        <select id="editModalRole" class="stat-input" style="width: 100%; cursor: pointer; background: #374151; color: var(--text-main); padding: 0.5rem; border-radius: 4px; border: 1px solid #4b5563;">



                            <option value="6am">6:00 a.m.</option>



                            <option value="E">Encargado General (E)</option>



                            <option disabled>──────────</option>



                            <option value="7am">7:00 a.m.</option>



                            <option value="EA_Cierre">Early + Cierre (EA *)</option>



                            <option value="EA">Early Encargado (EA)</option>



                            <option disabled>──────────</option>



                            <option value="Normal">8:00 a.m. (Normal)</option>



                            <option value="Cierre">Cierre (*)</option>



                            <option disabled>──────────</option>



                            <option value="Arpon">Arpón 🔱</option>



                        </select>



                    </div>



                </div>



            </div>



            <div class="modal-footer" style="margin-top: 1.5rem; display: flex; gap: 1rem; justify-content: flex-end;">



                <button onclick="closeEditModal()" class="btn-modal btn-cancel" style="padding: 0.5rem 1rem; background: transparent; color: #4b5563; border: 1px solid #4b5563; border-radius: 4px; cursor: pointer">Cancelar</button>



                <button onclick="saveEditModal()" class="btn-modal btn-save" style="padding: 0.5rem 1rem; background: transparent; color: #10b981; border: 1px solid #10b981; border-radius: 4px; cursor: pointer">Guardar Cambios</button>



            </div>



        </div>



    </div>



    `;



    document.body.insertAdjacentHTML('beforeend', html);



}



window.isDragging = false;



window.dragStart = function(event, sellerName, fromDate, fromLobby, fromShift) {



    window.isDragging = true;



    event.dataTransfer.setData('text/plain', JSON.stringify({ sellerName, fromDate, fromLobby, fromShift }));



    event.dataTransfer.effectAllowed = 'move';



};







window.dragEnd = function(event) {



    setTimeout(() => { window.isDragging = false; }, 100);



    document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));



};







window.allowDropName = function(event) {



    event.preventDefault();



    event.stopPropagation();



    const dropZone = event.target.closest('.name-drop-zone');



    if (dropZone) dropZone.classList.add('drag-over-top');



};







window.dragLeaveName = function(event) {



    event.stopPropagation();



    const dropZone = event.target.closest('.name-drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over-top');



};







window.recalcOrderIndex = function(targetDate, targetLobby, targetShift, droppedSeller, targetSellerBefore = null) {



    let workers = [];



    if (targetLobby === 'OFF') {



        workers = Object.keys(generatedSchedule).filter(sName => {



            let c = generatedSchedule[sName][targetDate];



            return c && c.isOff;



        });



    } else {



        workers = Object.keys(generatedSchedule).filter(sName => {



            let c = generatedSchedule[sName][targetDate];



            if (!c || c.isOff || c.lobby !== targetLobby) return false;



            let sRole = c.role;



            let shift = 'Normal';



            if (sRole === '6am' || sRole === 'E') shift = '6am';



            if (sRole === '7am' || sRole === 'EA' || sRole === 'EA_Cierre') shift = '7am';



            if (sRole === 'Arpon') shift = 'Arpon';



            return shift === targetShift;



        });



    }



    



    // Sort current workers according to existing rules



    workers.sort((a, b) => {



        let aCell = generatedSchedule[a][targetDate];



        let bCell = generatedSchedule[b][targetDate];



        if (aCell.orderIndex !== undefined && bCell.orderIndex !== undefined) return aCell.orderIndex - bCell.orderIndex;



        if (aCell.orderIndex !== undefined) return -1;



        if (bCell.orderIndex !== undefined) return 1;



        



        let aRole = aCell.role || '';



        let bRole = bCell.role || '';



        let aSpecial = (aRole === 'Cierre' || aRole === 'E' || aRole === 'EA' || aRole === 'EA_Cierre') ? 1 : 0;



        let bSpecial = (bRole === 'Cierre' || bRole === 'E' || bRole === 'EA' || bRole === 'EA_Cierre') ? 1 : 0;



        if (bSpecial !== aSpecial) return bSpecial - aSpecial;



        return 0;



    });



    



    workers = workers.filter(s => s !== droppedSeller);



    



    if (targetSellerBefore) {



        let idx = workers.indexOf(targetSellerBefore);



        if (idx === -1) idx = workers.length;



        workers.splice(idx, 0, droppedSeller);



    } else {



        workers.push(droppedSeller);



    }



    



    workers.forEach((sName, index) => {



        generatedSchedule[sName][targetDate].orderIndex = index;



    });



};







window.allowDrop = function(event) {



    event.preventDefault();



    if (event.target.classList.contains('drop-zone')) {



        event.target.classList.add('drag-over');



    } else {



        const dropZone = event.target.closest('.drop-zone');



        if (dropZone) dropZone.classList.add('drag-over');



    }



};







window.dragLeave = function(event) {



    if (event.target.classList.contains('drop-zone')) {



        event.target.classList.remove('drag-over');



    } else {



        const dropZone = event.target.closest('.drop-zone');



        if (dropZone) dropZone.classList.remove('drag-over');



    }



};







window.dropSeller = function(event, toDate, toLobby, toShift) {



    event.preventDefault();



    const dropZone = event.target.closest('.drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby, fromShift } = data;



        



        if (!generatedSchedule[sellerName]) return;



        



        let targetCell = generatedSchedule[sellerName][toDate];



        let originalCell = generatedSchedule[sellerName][fromDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, toLobby, toShift, sellerName, null);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







window.dropOnName = function(event, targetSellerName, toDate, toLobby, toShift) {



    event.preventDefault();



    event.stopPropagation();



    const dropZone = event.target.closest('.name-drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over-top');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby, fromShift } = data;



        if (!generatedSchedule[sellerName]) return;



        



        let targetCell = generatedSchedule[sellerName][toDate];



        let originalCell = generatedSchedule[sellerName][fromDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = false;



            targetCell.lobby = toLobby;



            if (fromShift === toShift && fromLobby !== 'OFF') {



                targetCell.role = originalCell.role;



            } else {



                let newRole = 'Normal';



                if (toShift === '6am') newRole = '6am';



                if (toShift === '7am') newRole = '7am';



                if (toShift === 'Arpon') newRole = 'Arpon';



                targetCell.role = newRole;



            }



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, toLobby, toShift, sellerName, targetSellerName);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







window.dropOff = function(event, toDate) {



    event.preventDefault();



    const dropZone = event.target.closest('.drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby } = data;



        



        if (!generatedSchedule[sellerName]) return;



        



        let originalCell = generatedSchedule[sellerName][fromDate];



        let targetCell = generatedSchedule[sellerName][toDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, 'OFF', 'OFF', sellerName, null);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







window.dropOnNameOff = function(event, targetSellerName, toDate) {



    event.preventDefault();



    event.stopPropagation();



    const dropZone = event.target.closest('.name-drop-zone');



    if (dropZone) dropZone.classList.remove('drag-over-top');



    



    const dataStr = event.dataTransfer.getData('text/plain');



    if (!dataStr) return;



    try {



        const data = JSON.parse(dataStr);



        const { sellerName, fromDate, fromLobby } = data;



        if (!generatedSchedule[sellerName]) return;



        



        let originalCell = generatedSchedule[sellerName][fromDate];



        let targetCell = generatedSchedule[sellerName][toDate];



        



        if (fromDate === toDate) {



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



        } else {



            let tempIsOff = targetCell.isOff;



            let tempLobby = targetCell.lobby;



            let tempRole = targetCell.role;



            



            targetCell.isOff = true;



            targetCell.lobby = null;



            targetCell.role = null;



            targetCell.isException = true;



            



            originalCell.isOff = tempIsOff;



            originalCell.lobby = tempLobby;



            originalCell.role = tempRole;



            originalCell.isException = true;



        }



        



        window.recalcOrderIndex(toDate, 'OFF', 'OFF', sellerName, targetSellerName);



        renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



    } catch(e) { console.error('Drop error:', e); }



};







function editCell(sellerName, date) {



    injectEditModal();



    const cell = generatedSchedule[sellerName][date];



    



    document.getElementById('editModalSellerName').value = sellerName;



    document.getElementById('editModalDate').value = date;



    



    // Show warning if it's an authorized requestá



    const warningDiv = document.getElementById('editModalWarning');



    if (warningDiv) {



        warningDiv.style.display = (cell.isOff && cell.isRequestá) ? 'flex' : 'none';



    }



    



    if (cell.isOff) {



        document.getElementById('editModalEstado').value = 'off';



    } else {



        document.getElementById('editModalEstado').value = 'activo';



        document.getElementById('editModalLobby').value = cell.lobby || 'THE GRAND';



        document.getElementById('editModalRole').value = cell.role || 'Normal';



    }



    



    toggleEditModalFields();



    



    const modal = document.getElementById('editHorarioModal');



    modal.classList.remove('hidden');



    modal.style.display = 'flex';



}







function toggleEditModalFields() {



    const estado = document.getElementById('editModalEstado').value;



    const workFields = document.getElementById('editModalWorkFields');



    if (estado === 'off') {



        workFields.style.display = 'none';



    } else {



        workFields.style.display = 'flex';



    }



}







function closeEditModal() {



    const modal = document.getElementById('editHorarioModal');



    if(modal) {



        modal.classList.add('hidden');



        modal.style.display = 'none';



    }



}







function saveEditModal() {



    const sellerName = document.getElementById('editModalSellerName').value;



    const date = document.getElementById('editModalDate').value;



    const estado = document.getElementById('editModalEstado').value;



    



    if (!generatedSchedule[sellerName]) return closeEditModal();



    



    let cell = generatedSchedule[sellerName][date];



    



    if (estado === 'off') {



        cell.isOff = true;



        cell.lobby = null;



        cell.role = null;



    } else {



        cell.isOff = false;



        cell.lobby = document.getElementById('editModalLobby').value;



        cell.role = document.getElementById('editModalRole').value;



    }



    



    cell.isException = true; // Marcar como editado manualmente



    



    closeEditModal();



    



    // Re-render



    renderHorarioGrid(global_weekDates, global_sellers, global_afectos, global_isReadonly);



}







function exportarHorarioImagen() {



    if (typeof html2canvas === 'undefined') {



        alert("html2canvas no está cargado. Asegúrate de incluirlo en la vista.");



        return;



    }



    



    const tableContainer = document.querySelector('.matrix-table');



    if (!tableContainer) return alert("No hay tabla para exportar.");



    



    const originalBorder = tableContainer.style.border;



    tableContainer.style.border = 'none';



    



    // Temporarily hide "Requested" vacation highlights



    const badges = document.querySelectorAll('.off-badge-name');



    let originalStyles = [];



    badges.forEach(b => {



        originalStyles.push({



            el: b,



            color: b.style.color,



            fontWeight: b.style.fontWeight,



            borderColor: b.style.borderColor,



            background: b.style.background



        });



        b.style.setProperty('color', 'var(--text-main)', 'important');



        b.style.setProperty('font-weight', '600', 'important');



        b.style.setProperty('border-color', 'var(--border-color)', 'important');



        b.style.setProperty('background', 'var(--bg-elevated)', 'important');



    });



    



    html2canvas(tableContainer, {
        backgroundColor: null,
        scale: 1.5,
        useCORS: true
    }).then(async canvas => {
        tableContainer.style.border = originalBorder;



        



        // Restáore highlights



        originalStyles.forEach(item => {



            item.el.style.setProperty('color', item.color, 'important');



            item.el.style.setProperty('font-weight', item.fontWeight, 'important');



            item.el.style.setProperty('border-color', item.borderColor, 'important');



            item.el.style.setProperty('background', item.background, 'important');



        });



        



        let weekId = document.getElementById('weekSelect') ? document.getElementById('weekSelect').value : 'Semana';
        const filename = `Horario_${weekId}.jpg`;
        const dataUrl = canvas.toDataURL("image/jpeg", 0.95);

        try {
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const file = new File([blob], filename, { type: "image/jpeg" });
            
            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'Horario',
                    text: 'Horario generado.'
                });
            } else {
                let link = document.createElement('a');
                link.download = filename;
                link.href = dataUrl;
                link.click();
            }
        } catch (e) {
            console.error('Error sharing', e);
            let link = document.createElement('a');
            link.download = filename;
            link.href = dataUrl;
            link.click();
        }



    });



}







window.saveAndPublishHorario = function() {



    if (!generatedSchedule || !currentGeneratorWeekStr) {



        alert('Primero genera el horario antes de publicarlo.');



        return;



    }



    if (confirm('¿Deseas guardar y publicar este horario? Será visible para todos los vendedores.')) {



        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;



        const overlay = document.getElementById('loadingOverlay');



        try {



            if (overlay) overlay.style.display = 'flex';



            firebase.database().ref('horarios_publicados/' + weekId).set({



                published: true,



                updatedAt: new Date().getTime(),



                grid: sanitizeForFirebase(generatedSchedule)



            }).then(() => {



                if (overlay) overlay.style.display = 'none';



                alert('✅ ¡Horario publicado exitosamente! Los vendedores ya pueden verlo.');



            }).catch(err => {



                if (overlay) overlay.style.display = 'none';



                console.error(err);



                alert('Error al publicar: ' + err.message);



            });



        } catch (syncErr) {



            if (overlay) overlay.style.display = 'none';



            console.error(syncErr);



            alert('Error al preparar publicación: ' + syncErr.message);



        }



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











// ── GUARDAR BORRADOR ────────────────────────────────────────────



window.saveDraftHorario = function() {



    try {



        if (!generatedSchedule || !currentGeneratorWeekStr) {



            alert('Primero genera el horario antes de guardarlo.');



            return;



        }



        const weekId = `sem_${currentGeneratorWeekStr.substring(6)}_${currentGeneratorWeekStr.substring(0,4)}`;



        const overlay = document.getElementById('loadingOverlay');



        



        if (overlay) overlay.style.display = 'flex';



        firebase.database().ref('horarios_borradores/' + weekId).set({



            published: false,



            savedAt: new Date().getTime(),



            weekStr: currentGeneratorWeekStr,



            grid: sanitizeForFirebase(generatedSchedule)



        }).then(() => {



            if (overlay) overlay.style.display = 'none';



            const btn = document.getElementById('btnGuardarBorrador');



            if (btn) {



                const original = btn.innerHTML;



                btn.innerHTML = '✅ Guardado';



                btn.style.background = 'transparent'; btn.style.borderColor = '#059669'; btn.style.color = '#059669';



                setTimeout(() => { btn.innerHTML = original; btn.style.background = 'transparent'; btn.style.borderColor = '#10b981'; btn.style.color = '#10b981'; }, 2500);



            }



        }).catch(err => {



            if (overlay) overlay.style.display = 'none';



            console.error(err);



            alert('Error al guardar borrador (Firebase): ' + err.message);



        });



    } catch (syncErr) {



        const overlay = document.getElementById('loadingOverlay');



        if (overlay) overlay.style.display = 'none';



        console.error(syncErr);



        alert('Error al preparar borrador: ' + syncErr.message);



    }



};







window.loadDraftHorario = function(weekId, weekStr) {



    const overlay = document.getElementById('loadingOverlay');



    if (overlay) overlay.style.display = 'flex';



    return firebase.database().ref('horarios_borradores/' + weekId).once('value').then(snap => {



        if (overlay) overlay.style.display = 'none';



        if (snap.exists() && snap.val().grid) {



            const data = snap.val();



            generatedSchedule = desanitizeFromFirebase(data.grid);



            currentGeneratorWeekStr = weekStr;



            const sellersList = Object.keys(generatedSchedule);



            if (sellersList.length === 0) return false;



            const weekDates = Object.keys(generatedSchedule[sellersList[0]]).sort();



            return firebase.database().ref('users').once('value').then(snapUsers => {



                const usersData = snapUsers.val() || {};



                const sellers = sellersList.map(name => {



                    let u = Object.values(usersData).find(x => x.firstName && x.firstName.toUpperCase().trim() === name.toUpperCase().trim()) || {};



                    return { name: name, tier: u.tier || 'D' };



                });



                



                return firebase.database().ref(`horario_settings/afectos_semana/${weekId}`).once('value').then(snapAf => {



                    let rawAfectos = snapAf.val() || {};



                    let normalizedAfectos = {};



                    const daysNameAfectos = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];



                    weekDates.forEach(dateStr => {



                        let dt = new Date(dateStr + 'T12:00:00');



                        let diaNombre = daysNameAfectos[dt.getDay()];



                        normalizedAfectos[dateStr] = {



                            nizuc: rawAfectos.nizuc ? (rawAfectos.nizuc[diaNombre] || 0) : 0,



                            sunrise: rawAfectos.sunrise ? (rawAfectos.sunrise[diaNombre] || 0) : 0,



                            grand: rawAfectos.grand ? (rawAfectos.grand[diaNombre] || 0) : 0



                        };



                    });



                    renderHorarioGrid(weekDates, sellers, normalizedAfectos, false);



                    ['btnGuardarBorrador','btnPublicarHorario','btnDescargarHorario','btnAutoFill'].forEach(id => {



                        const el = document.getElementById(id);



                        if (el) el.style.display = 'block';



                    });



                    return true;



                });



            });



        }



        return false;



    }).catch(err => {



        if (overlay) overlay.style.display = 'none';



        console.error('Error cargando borrador:', err);



        return false;



    });



};







window.triggerNinjaMode = function(element) {



    if (!window._ninjaClicks) window._ninjaClicks = 0;



    window._ninjaClicks++;



    if (window._ninjaClicks >= 3) {



        const isNinja = localStorage.getItem('ninjaMode') === 'true';



        localStorage.setItem('ninjaMode', !isNinja ? 'true' : 'false');



        



        // Visual indicator



        element.style.filter = !isNinja ? 'hue-rotate(90deg)' : 'hue-rotate(-90deg)';



        



        let infoMsg = document.getElementById('ninjaStatusMsg');



        if (!infoMsg) {



            infoMsg = document.createElement('div');



            infoMsg.id = 'ninjaStatusMsg';



            infoMsg.style.cssText = "font-size: 0.75rem; font-weight: bold; margin-top: 0.5rem; text-align: center; transition: 0.3s; position: absolute; top: 100%; left: 50%; transform: translateX(-50%);";



            element.style.position = 'relative';



            element.appendChild(infoMsg);



        }



        infoMsg.innerText = !isNinja ? "ON" : "OFF";



        infoMsg.style.color = !isNinja ? '#10b981' : '#f43f5e';



        



        setTimeout(() => {



            if(infoMsg) infoMsg.remove();



            element.style.filter = '';



        }, 2500);



        window._ninjaClicks = 0;



    }



};




















window.autoFillRoles = async function() {
    if (typeof generatedSchedule === "undefined" || !generatedSchedule || Object.keys(generatedSchedule).length === 0) {
        if (typeof Swal !== 'undefined') {
            return Swal.fire({
                title: 'Atención',
                text: 'Primero debes generar o cargar un horario.',
                icon: 'info',
                background: 'var(--modal-bg)',
                color: 'var(--text-main)',
                confirmButtonColor: '#3b82f6'
            });
        } else {
            return alert('Primero debes generar o cargar un horario.');
        }
    }
    
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title: '¿Deseas continuar?',
            text: 'Esto borrará todos los encargados, earlys y cierres actuales y los volverá a repartir equitativamente basados en los descansos y lobbys que tienes configurados.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, rellenar',
            cancelButtonText: 'Cancelar',
            background: 'var(--modal-bg)',
            color: 'var(--text-main)',
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#6B7280'
        }).then((result) => {
            if (result.isConfirmed) {
                executeAutoFill();
            }
        });
    } else {
        if (!confirm('Esto borrará todos los encargados, earlys y cierres actuales y los volverá a repartir equitativamente basados en los descansos y lobbys que tienes configurados.\n\n\u00bfDeseas continuar?')) return;
        executeAutoFill();
    }
    
    function executeAutoFill() {
        const _ov2 = document.getElementById('loadingOverlay');
        if (_ov2) _ov2.style.display = 'flex';
        
        setTimeout(async () => {
            await window.generateHorarioSemanal(true);
        }, 100);
    }
};

// Inject Auto-Rellenar if it doesn't exist
setTimeout(() => {
    if (!document.getElementById('btnAutoFill')) {
        const btnGen = document.getElementById('btnGenerarHorario');
        if (btnGen) {
            const btnAutoFill = document.createElement('button');
            btnAutoFill.id = 'btnAutoFill';
            btnAutoFill.innerHTML = '&#x26A1; Auto-Rellenar';
            btnAutoFill.className = btnGen.className;
            btnAutoFill.style.cssText = 'background: transparent; border: 1px solid #3b82f6; color: #3b82f6; font-weight: bold; display: none; padding: 0.5rem 1rem; border-radius: 6px; margin-left: 0.5rem;';
            btnAutoFill.onclick = window.autoFillRoles;
            btnGen.parentNode.insertBefore(btnAutoFill, btnGen.nextSibling);
        }
    }
}, 500);
