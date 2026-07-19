// Constantes

const MAIN_ROWS = 100; // Capacidad de hasta 100 parejas al día

const EARLY_ROWS = 5;



// DOM Elements

const mainTbody = document.getElementById('mainTableBody');

const topRTableBody = document.getElementById('topRightTableBody');

const lobbyTableBody = document.getElementById('lobbyTableBody');



const inputAfectas = document.getElementById('inputAfectas');

const statContactadas = document.getElementById('statContactadas');

const inputNoContables = document.getElementById('inputNoContables');

const statVentas = document.getElementById('statVentas');

const statCierre = document.getElementById('statCierre');



// VARIABLE GLOBAL DE LOBBY

let GLOBAL_LOBBY = localStorage.getItem('powerline_current_lobby') || "NIZUC";



// Auto-Save: Cargar datos guardados si existen, sino crear array vacío

let savedSession = localStorage.getItem('powerline_current_session_' + GLOBAL_LOBBY);

let mainData = savedSession ? JSON.parse(savedSession) : Array(MAIN_ROWS).fill(null).map(() => ({

    name: '',

    rooms: [''],

    agency: '',

    arpon: '',

    arponVentas: 0,

    ventas: 0,

    exp: false,

    locked: false,

    bb: false

}));

let noContables = 0;

let parejasAfectasManual = 0;

let linksData = [];

let reportsData = [];



// Inicialización de la Tabla Izquierda

function initTables() {

    // Main Table

    for(let i = 0; i < MAIN_ROWS; i++) {

        const tr = document.createElement('tr');

        tr.innerHTML = `

            <td><input type="checkbox" class="input-exp" data-index="${i}" ${mainData[i].exp ? 'checked' : ''}></td>

            <td><input type="checkbox" class="input-bb" data-index="${i}" ${mainData[i].bb ? 'checked' : ''}></td>

            <td><input type="checkbox"></td>

            <td class="row-index">${i + 1}</td>

            <td><input type="text" class="input-name" data-index="${i}" value="${mainData[i].name}"></td>

            <td>

                <div class="room-cell">

                    <div class="room-inputs-container">

                        ${mainData[i].rooms.length > 0 ? mainData[i].rooms.map(r => `<input type="text" inputmode="numeric" pattern="[0-9]*" class="input-room" data-index="${i}" value="${r}">`).join('') : `<input type="text" inputmode="numeric" pattern="[0-9]*" class="input-room" data-index="${i}" value="">`}

                    </div>

                    <div class="room-actions">

                        <button class="btn-add-room" data-index="${i}" title="Añadir cuarto">+</button>

                        <button class="btn-remove-room" data-index="${i}" title="Quitar cuarto">-</button>

                    </div>

                </div>

            </td>

            <td>

                <select class="input-agency" data-index="${i}">

                    <option value="" ${mainData[i].agency === '' ? 'selected' : ''}>-</option>

                    <option value="AIR TRANSAT" ${mainData[i].agency === 'AIR TRANSAT' ? 'selected' : ''}>AIR TRANSAT</option>

                    <option value="BENEFICIARIO" ${mainData[i].agency === 'BENEFICIARIO' ? 'selected' : ''}>BENEFICIARIO</option>

                    <option value="BODA" ${mainData[i].agency === 'BODA' ? 'selected' : ''}>BODA</option>

                    <option value="BOOKING" ${mainData[i].agency === 'BOOKING' ? 'selected' : ''}>BOOKING</option>

                    <option value="CALLCENTER" ${mainData[i].agency === 'CALLCENTER' ? 'selected' : ''}>CALLCENTER</option>

                    <option value="CLASSIC VACATION" ${mainData[i].agency === 'CLASSIC VACATION' ? 'selected' : ''}>CLASSIC VACATION</option>

                    <option value="COSTCO" ${mainData[i].agency === 'COSTCO' ? 'selected' : ''}>COSTCO</option>

                    <option value="DELTA" ${mainData[i].agency === 'DELTA' ? 'selected' : ''}>DELTA</option>

                    <option value="EXPEDIA" ${mainData[i].agency === 'EXPEDIA' ? 'selected' : ''}>EXPEDIA</option>

                    <option value="GOM" ${mainData[i].agency === 'GOM' ? 'selected' : ''}>GOM</option>

                    <option value="GRUPO" ${mainData[i].agency === 'GRUPO' ? 'selected' : ''}>GRUPO</option>

                    <option value="HOTELBEDS" ${mainData[i].agency === 'HOTELBEDS' ? 'selected' : ''}>HOTELBEDS</option>

                    <option value="MVG SALA" ${mainData[i].agency === 'MVG SALA' ? 'selected' : ''}>MVG SALA</option>

                    <option value="PALACE PREMIER" ${mainData[i].agency === 'PALACE PREMIER' ? 'selected' : ''}>PALACE PREMIER</option>

                    <option value="PRICE TRAVEL" ${mainData[i].agency === 'PRICE TRAVEL' ? 'selected' : ''}>PRICE TRAVEL</option>

                    <option value="SUNWING" ${mainData[i].agency === 'SUNWING' ? 'selected' : ''}>SUNWING</option>

                    <option value="WEB" ${mainData[i].agency === 'WEB' ? 'selected' : ''}>WEB</option>

                    <option value="WESJET" ${mainData[i].agency === 'WESJET' ? 'selected' : ''}>WESJET</option>

                    <option value="OTHER" ${mainData[i].agency === 'OTHER' ? 'selected' : ''}>OTHER ...</option>

                    <option value="FREE SHOT" ${mainData[i].agency === 'FREE SHOT' ? 'selected' : ''}>FREE SHOT</option>

                    <option value="SALTO" ${mainData[i].agency === 'SALTO' ? 'selected' : ''}>SALTO</option>

                </select>

            </td>

            <td>

                <select class="input-ventas" data-index="${i}">

                    <option value="0" ${mainData[i].ventas == 0 ? 'selected' : ''}>-</option>

                    ${Array.from({length: 30}, (_, k) => `<option value="${k+1}" ${mainData[i].ventas == (k+1) ? 'selected' : ''}>${k+1}</option>`).join('')}

                </select>

            </td>

            <td>

                <div class="arpon-cell">

                    <button class="btn-arpon" data-index="${i}" title="Arponear Mesa">⚓</button>

                    <div class="arpon-inputs hidden" data-index="${i}">

                        <input type="text" class="input-arpon" value="${mainData[i].arpon}">

                        <div class="arpon-stepper" title="Ventas del Arponero">

                            <button class="btn-step-minus" data-index="${i}">-</button>

                            <span class="arpon-stepper-val" data-index="${i}">${mainData[i].arponVentas || 1}</span>

                            <button class="btn-step-plus" data-index="${i}">+</button>

                        </div>

                        <button class="btn-cancel-arpon" title="Cancelar Arpón">×</button>

                    </div>

                </div>

            </td>

            <td>

                <button class="btn-lock" data-index="${i}">${mainData[i].locked ? '✏️' : '\uD83D\uDCBE'}</button>

            </td>

        `;

        mainTbody.appendChild(tr);

    }



    // Event Listeners

    document.querySelectorAll('.input-name').forEach(input => {

        input.addEventListener('input', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].name = e.target.value.trim().toUpperCase();

            calculateAll();

        });



        input.addEventListener('blur', (e) => {

            let val = e.target.value.trim();

            if (val) {

                val = val.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

                e.target.value = val;

            }

        });

    });



    function updateRoomData(idx, container) {

        const inputs = container.querySelectorAll('.input-room');

        mainData[idx].rooms = Array.from(inputs).map(inp => inp.value.trim()).filter(val => val !== '');

    }



    document.querySelectorAll('.input-room').forEach(input => {

        input.addEventListener('input', (e) => {

            const idx = e.target.getAttribute('data-index');

            const container = e.target.closestá('.room-inputs-container');

            updateRoomData(idx, container);

            calculateAll();

        });

    });



    document.querySelectorAll('.btn-add-room').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const cell = e.target.closestá('.room-cell');

            const container = cell.querySelector('.room-inputs-container');

            

            const input = document.createElement('input');

            input.type = 'text';

            input.inputMode = 'numeric';

            input.pattern = '[0-9]*';

            input.className = 'input-room';

            input.setAttribute('data-index', idx);

            

            input.addEventListener('input', () => {

                updateRoomData(idx, container);

                calculateAll();

            });

            

            container.appendChild(input);

            input.focus();

        });

    });



    document.querySelectorAll('.btn-remove-room').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const cell = e.target.closestá('.room-cell');

            const container = cell.querySelector('.room-inputs-container');

            const inputs = container.querySelectorAll('.input-room');

            

            if (inputs.length > 1) {

                container.removeChild(inputs[inputs.length - 1]);

                updateRoomData(idx, container);

                calculateAll();

            }

        });

    });



    document.querySelectorAll('.input-agency').forEach(select => {

        select.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].agency = e.target.value;

            calculateAll();

        });

    });



    document.querySelectorAll('.btn-step-plus').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].arponVentas++;

            e.target.closestá('.arpon-stepper').querySelector('.arpon-stepper-val').textContent = mainData[idx].arponVentas;

            calculateAll();

        });

    });



    document.querySelectorAll('.btn-step-minus').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            if (mainData[idx].arponVentas > 1) {

                mainData[idx].arponVentas--;

                e.target.closestá('.arpon-stepper').querySelector('.arpon-stepper-val').textContent = mainData[idx].arponVentas;

                calculateAll();

            }

        });

    });



    document.querySelectorAll('.input-ventas').forEach(select => {

        select.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].ventas = parseInt(e.target.value);

            calculateAll();

        });

    });



    document.querySelectorAll('.input-exp').forEach(chk => {

        chk.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].exp = e.target.checked;

            calculateAll();

        });

    });



    document.querySelectorAll('.input-bb').forEach(chk => {

        chk.addEventListener('change', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].bb = e.target.checked;

            calculateAll();

        });

    });



    document.querySelectorAll('.btn-arpon').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            const cell = e.target.closestá('.arpon-cell');

            const inputsContainer = cell.querySelector('.arpon-inputs');

            

            e.target.classList.add('hidden');

            inputsContainer.classList.remove('hidden');

            

            inputsContainer.querySelector('.input-arpon').focus();

            

            mainData[idx].arponVentas = 1;

            inputsContainer.querySelector('.arpon-stepper-val').textContent = "1";

            calculateAll();

        });

    });



    document.querySelectorAll('.input-arpon').forEach(input => {

        input.addEventListener('blur', (e) => {

            let val = e.target.value.trim();

            if (val) {

                val = val.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

                e.target.value = val;

            }

            const idx = e.target.closestá('.arpon-inputs').getAttribute('data-index');

            mainData[idx].arpon = e.target.value.trim().toUpperCase();

            calculateAll();

        });

        input.addEventListener('keypress', (e) => {

            if(e.key === 'Enter') e.target.blur();

        });

    });



    document.querySelectorAll('.btn-cancel-arpon').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const cell = e.target.closestá('.arpon-cell');

            const inputsContainer = cell.querySelector('.arpon-inputs');

            const arponBtn = cell.querySelector('.btn-arpon');

            const nameInput = inputsContainer.querySelector('.input-arpon');

            const idx = inputsContainer.getAttribute('data-index');

            

            inputsContainer.classList.add('hidden');

            arponBtn.classList.remove('hidden');

            

            nameInput.value = '';

            inputsContainer.querySelector('.arpon-stepper-val').textContent = '1';

            

            mainData[idx].arpon = '';

            mainData[idx].arponVentas = 0;

            calculateAll();

        });

    });



    document.querySelectorAll('.btn-lock').forEach(btn => {

        btn.addEventListener('click', (e) => {

            const idx = e.target.getAttribute('data-index');

            mainData[idx].locked = !mainData[idx].locked;

            const isLocked = mainData[idx].locked;

            

            const rowInputs = e.target.closestá('tr').querySelectorAll('input, select, button:not(.btn-lock)');

            rowInputs.forEach(input => {

                input.disabled = isLocked;

            });

            

            e.target.textContent = isLocked ? '✏️' : '\uD83D\uDCBE';

            e.target.title = isLocked ? 'Editar' : 'Guardar';

        });

    });



    inputNoContables.addEventListener('input', (e) => {

        noContables = parseInt(e.target.value) || 0;

        calculateAll();

    });



    inputAfectas.addEventListener('input', (e) => {

        parejasAfectasManual = parseInt(e.target.value) || 0;

        calculateAll();

    });

}



// Variables Globales de Exportación

let GLOBAL_REP_MAP = {};

let GLOBAL_AGENCY_MAP = {};



// Motor de Cálculo Principal

function calculateAll() {

    let topRRows = [];

    let lobbyMap = {}; 

    let agencyMap = {}; 

    let totalContactadas = 0;

    let totalVentas = 0;



    const roomCounts = {};

    mainData.forEach(row => {

        if (row.rooms && row.rooms.length > 0) {

            row.rooms.forEach(r => {

                roomCounts[r] = (roomCounts[r] || 0) + 1;

            });

        }

    });



    mainData.forEach((row, idx) => {

        const tr = mainTbody.children[idx];

        const rowIndexCell = tr.querySelector('.row-index');

        const nameInput = tr.querySelector('.input-name');

        const roomInputs = tr.querySelectorAll('.input-room');



        if (row.bb) {

            nameInput.classList.add('highlight-bb');

            roomInputs.forEach(inp => inp.classList.add('highlight-bb'));

        } else {

            nameInput.classList.remove('highlight-bb');

            roomInputs.forEach(inp => inp.classList.remove('highlight-bb'));

        }



        roomInputs.forEach(inp => {

            const val = inp.value.trim();

            if (val && roomCounts[val] > 1) {

                inp.classList.add('duplicate-room');

                inp.title = "¡ALERTA! Habitación Duplicada";

            } else {

                inp.classList.remove('duplicate-room');

                inp.title = "";

            }

        });



        if (!row.name) {

            rowIndexCell.textContent = idx + 1;

            return;

        }



        const name = row.name;

        const agency = row.agency || 'S/A';

        

        if (!lobbyMap[name]) lobbyMap[name] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0 };

        if (!agencyMap[agency]) agencyMap[agency] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0 };



        const isFreeShot = (row.agency === 'FREE SHOT' || row.agency === 'BENEFICIARIO');

        const isSalto = (row.agency === 'SALTO');

        

        const isArpon = (row.arpon !== '' || row.arponVentas > 0);

        const hasSale = (row.ventas > 0 || row.arponVentas > 0);



        const countsAsShot = (!isFreeShot && !isSalto) || (isFreeShot && hasSale);



        if (isSalto) {

            tr.classList.add('salto-row');

        } else {

            tr.classList.remove('salto-row');

        }



        if (countsAsShot) {

            rowIndexCell.textContent = idx + 1;

            let multiplier = (row.rooms && row.rooms.length > 0) ? row.rooms.length : 1;

            lobbyMap[name].shots += multiplier;

            agencyMap[agency].shots += multiplier;

            totalContactadas += multiplier;

        } else {

            rowIndexCell.innerHTML = `${idx + 1} <span style="color:red; font-size: 0.8rem">❌</span>`;

        }



        if (row.ventas > 0) {

            totalVentas += row.ventas;

            lobbyMap[name].ventas += row.ventas;

            agencyMap[agency].ventas += row.ventas;

            

            if (row.ventas > 1) {

                lobbyMap[name].ads += (row.ventas - 1);

                agencyMap[agency].ads += (row.ventas - 1);

            }



            if (row.bb) {

                lobbyMap[name].bb += row.ventas;

                agencyMap[agency].bb += row.ventas;

            }



            for (let v = 0; v < row.ventas; v++) {

                const isAds = (v > 0);

                topRRows.push({

                    name: name,

                    isAds: isAds,

                    isArpon: false,

                    exp: row.exp

                });

            }

        }



        if (isArpon && row.arponVentas > 0) {

            totalVentas += row.arponVentas;

            const arponName = row.arpon || "PENDIENTE...";



            if (!lobbyMap[arponName]) {

                lobbyMap[arponName] = { shots: 0, ventas: 0, ads: 0, bb: 0, arpon: 0, isArpon: true };

            }



            lobbyMap[arponName].ventas += row.arponVentas;

            lobbyMap[arponName].arpon += row.arponVentas; 

            

            agencyMap[agency].ventas += row.arponVentas;

            agencyMap[agency].arpon += row.arponVentas;

            

            if (row.arponVentas > 1) {

                lobbyMap[arponName].ads += (row.arponVentas - 1);

                agencyMap[agency].ads += (row.arponVentas - 1);

            }



            if (row.bb) {

                lobbyMap[arponName].bb += row.arponVentas;

                agencyMap[agency].bb += row.arponVentas;

            }



            lobbyMap[arponName].isArpon = true;



            for (let v = 0; v < row.arponVentas; v++) {

                const isAds = (v > 0);

                topRRows.push({

                    name: arponName,

                    isAds: isAds,

                    isArpon: true,

                    exp: row.exp

                });

            }

        }

    });



    linksData.forEach(link => {

        totalVentas += link.amount;

        

        if (!lobbyMap[link.name]) {

            lobbyMap[link.name] = { shots: 0, ventas: 0, ads: 0, isArpon: false };

        }



        lobbyMap[link.name].ventas += link.amount;

        if (link.amount > 1) {

            lobbyMap[link.name].ads += (link.amount - 1);

        }



        for (let v = 0; v < link.amount; v++) {

            const isAds = (v > 0);

            topRRows.push({

                name: link.name,

                isAds: isAds,

                isArpon: false,

                exp: false,

                isLink: true

            });

        }

    });



    renderTopRightTable(topRRows);

    renderLobbyTable(lobbyMap);

    renderStats(totalContactadas, totalVentas);

    // Auto-Save a LocalStorage especifico para el lobby

    localStorage.setItem('powerline_current_session_' + GLOBAL_LOBBY, JSON.stringify(mainData));

}



function renderTopRightTable(rows) {

    topRTableBody.innerHTML = '';

    for (let i = 0; i < 50; i++) {

        const row = rows[i];

        const tr = document.createElement('tr');

        if (row) {

            let arponCheck = row.isArpon ? "checked disabled" : "disabled";

            let linkCheck = row.isLink ? "checked disabled" : "";

            let deleteBtn = row.isLink ? `<button class="btn-cancel-arpon" onclick="removeLinkUnit('${row.name}')" style="font-size:0.8rem; float:right; margin-top:2px;" title="Borrar 1 Link">✖</button>` : '';

            

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td style="font-weight:600; color:var(--primary)">${row.name} ${deleteBtn}</td>

                <td><input type="checkbox" ${row.isAds ? 'checked disabled' : 'disabled'}></td>

                <td><input type="checkbox" ${linkCheck}></td>

                <td><input type="checkbox" ${row.exp ? 'checked disabled' : 'disabled'}></td>

                <td><input type="checkbox" ${arponCheck}></td>

            `;

        } else {

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td></td><td></td><td></td><td></td><td></td>

            `;

        }

        topRTableBody.appendChild(tr);

    }

}



function renderLobbyTable(lobbyMap) {

    lobbyTableBody.innerHTML = '';

    const sellers = Object.keys(lobbyMap);

    

    for (let i = 0; i < 15; i++) {

        const sellerName = sellers[i];

        const tr = document.createElement('tr');

        

        if (sellerName) {

            const data = lobbyMap[sellerName];

            let arponHtml = data.isArpon ? '<input type="checkbox" checked disabled>' : '<input type="checkbox">';

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td style="font-weight:bold">${sellerName}</td>

                <td>${data.shots}</td>

                <td>${data.ventas}</td>

                <td>${data.ads}</td>

                <td>${arponHtml}</td>

            `;

        } else {

            tr.innerHTML = `

                <td class="row-index">${i + 1}</td>

                <td></td><td></td><td></td><td></td><td></td>

            `;

        }

        lobbyTableBody.appendChild(tr);

    }

}



function renderStats(totalContactadas, totalVentas) {

    statContactadas.textContent = totalContactadas;

    statVentas.textContent = totalVentas;



    let cierre = 0;

    if (totalContactadas > 0) {

        cierre = (totalVentas / totalContactadas) * 100;

    }

    

    statCierre.textContent = cierre.toFixed(2) + '%';

}



const linkModal = document.getElementById('linkModal');

const inputLinkName = document.getElementById('inputLinkName');

const valLinkQty = document.getElementById('valLinkQty');

let currentLinkQty = 1;



document.getElementById('btnOpenLinkModal').addEventListener('click', () => {

    inputLinkName.value = '';

    currentLinkQty = 1;

    valLinkQty.textContent = currentLinkQty;

    linkModal.classList.remove('hidden');

    inputLinkName.focus();

});



document.getElementById('btnCancelLink').addEventListener('click', () => linkModal.classList.add('hidden'));



document.getElementById('btnLinkPlus').addEventListener('click', () => {

    currentLinkQty++;

    valLinkQty.textContent = currentLinkQty;

});



document.getElementById('btnLinkMinus').addEventListener('click', () => {

    if(currentLinkQty > 1) {

        currentLinkQty--;

        valLinkQty.textContent = currentLinkQty;

    }

});



document.getElementById('btnSaveLink').addEventListener('click', () => {

    let name = inputLinkName.value.trim().toUpperCase();

    if (name) {

        linksData.push({ name: name, amount: currentLinkQty });

        linkModal.classList.add('hidden');

        calculateAll();

    }

});



const reportModal = document.getElementById('reportModal');

const inputReportRoom = document.getElementById('inputReportRoom');

const selectReportReason = document.getElementById('selectReportReason');



document.getElementById('btnOpenReportModal').addEventListener('click', () => {

    inputReportRoom.value = '';

    selectReportReason.value = '';

    reportModal.classList.remove('hidden');

    inputReportRoom.focus();

});



document.getElementById('btnCancelReport').addEventListener('click', () => reportModal.classList.add('hidden'));



document.getElementById('btnSaveReport').addEventListener('click', () => {

    let room = inputReportRoom.value.trim().toUpperCase();

    let reason = selectReportReason.value;

    if (room && reason) {

        reportsData.push({ room: room, reason: reason });

        reportModal.classList.add('hidden');

        renderReports();

    }

});



function renderReports() {

    const tbody = document.getElementById('reportsTableBody');

    tbody.innerHTML = '';

    reportsData.forEach((rep, idx) => {

        const tr = document.createElement('tr');

        tr.innerHTML = `

            <td class="row-index">${idx + 1}</td>

            <td style="font-weight:bold; color:var(--primary)">${rep.room}</td>

            <td>${rep.reason}</td>

            <td><button class="btn-cancel-arpon" onclick="deleteReport(${idx})" title="Eliminar Reporte">✖</button></td>

        `;

        tbody.appendChild(tr);

    });

}



window.deleteReport = function(idx) {

    reportsData.splice(idx, 1);

    renderReports();

};



window.removeLinkUnit = function(name) {

    let linkIdx = linksData.findIndex(l => l.name === name);

    if (linkIdx > -1) {

        linksData[linkIdx].amount--;

        if (linksData[linkIdx].amount <= 0) {

            linksData.splice(linkIdx, 1);

        }

        calculateAll();

    }

};



function initDate() {

    const dateDisplay = document.getElementById('currentDateDisplay');

    if(dateDisplay) {

        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };

        const today = new Date();

        let dateString = today.toLocaleDateString('es-MX', options);

        dateString = dateString.charAt(0).toUpperCase() + dateString.slice(1);

        dateDisplay.textContent = dateString;

    }

}



// Botón Panel de Control (Acceso Restáringido)

const btnAdminPanel = document.getElementById('btnAdminPanel');

if (btnAdminPanel) {

    btnAdminPanel.addEventListener('click', () => {

        let pin = prompt("🔒 ACCESO RESTRINGIDO A SUPERVISORES.\n\nPor favor ingresa el código de acceso:");

        if (pin === "1234") {

            window.location.href = "historico.html";

        } else if (pin !== null) {

            alert("❌ Código incorrecto. Acceso denegado.");

        }

    });

}



// Botón Empezar Nuevo Día

const btnNewDay = document.getElementById('btnNewDay');

if (btnNewDay) {

    btnNewDay.addEventListener('click', () => {

        let inputConfirm = document.getElementById('inputConfirmDone');

        let pwd = inputConfirm ? inputConfirm.value.trim().toUpperCase() : '';

        

        if (pwd === "DONE") {

            // --- GUARDADO DE HISTÓRICO LOCAL ---

            let history = JSON.parse(localStorage.getItem('powerline_history') || '[]');

            const todayStr = new Date().toISOString().split('T')[0]; // Ej: 2026-06-08

            

            const currentLobby = GLOBAL_LOBBY;



            let dayData = {

                date: todayStr,

                lobby: currentLobby,

                reps: GLOBAL_REP_MAP,

                agencies: GLOBAL_AGENCY_MAP 

            };

            

            // Reemplazamos si ya hay un guardado hoy para ESE MISMO lobby

            let existingIdx = history.findIndex(h => h.date === todayStr && h.lobby === currentLobby);

            if(existingIdx >= 0) {

                history[existingIdx] = dayData;

            } else {

                history.push(dayData);

            }

            localStorage.setItem('powerline_history', JSON.stringify(history));

            // -----------------------------------



            // --- GENERAR REPORTE FOTOGRÁFICO (HOJA DIGITAL) ---

            const dStrArr = new Date().toDateString().split(' ');

            document.getElementById('paper-date').textContent = `${dStrArr[2]}-${dStrArr[1].toUpperCase()}-${dStrArr[3].slice(2)}`;

            document.getElementById('paper-lobby').textContent = GLOBAL_LOBBY;

            

            // Llenar Filas Izquierda (50)

            let leftHtml = '';

            for(let i=0; i<50; i++) {

                let mData = mainData[i];

                if(mData && mData.name) {

                    let rList = mData.rooms.join(', ');

                    let check = mData.ventas > 0 ? '✓' : (mData.bb ? '' : 'X');

                    let color = mData.ventas > 0 ? 'paper-handwritten' : 'paper-handwritten-red';

                    let bbCol = mData.bb ? 'BB' : '';

                    let vCol = mData.ventas > 0 ? '✓' : '';

                    leftHtml += `<tr><td>${bbCol}</td><td class="${color}">${check}</td><td>${i+1}</td><td class="paper-handwritten">${mData.name}</td><td class="paper-handwritten">${rList}</td><td class="paper-handwritten">${mData.agency}</td><td class="paper-handwritten">${vCol}</td></tr>`;

                } else {

                    leftHtml += `<tr><td></td><td></td><td>${i+1}</td><td></td><td></td><td></td><td></td></tr>`;

                }

            }

            document.getElementById('paper-left-tbody').innerHTML = leftHtml;



            // Llenar Filas Derecha Top (30) - Lista de quienes tuvieron ADS

            let rightHtml = '';

            let rightCount = 1;

            mainData.forEach(mData => {

                if(mData && mData.name && rightCount <= 30) {

                    let adsMark = document.querySelector(`.input-ads[data-index="${mainData.indexOf(mData)}"]`)?.checked ? 'X' : '';

                    rightHtml += `<tr><td>${rightCount}</td><td class="paper-handwritten">${mData.name}</td><td class="paper-handwritten">${adsMark}</td><td></td><td></td></tr>`;

                    rightCount++;

                }

            });

            for(let i=rightCount; i<=30; i++) {

                rightHtml += `<tr><td>${i}</td><td></td><td></td><td></td><td></td></tr>`;

            }

            document.getElementById('paper-right-tbody').innerHTML = rightHtml;



            // Llenar LOBBY y Estadísticas

            let sortedReps = Object.keys(GLOBAL_REP_MAP).sort((a,b) => GLOBAL_REP_MAP[b].ventas - GLOBAL_REP_MAP[a].ventas);

            let lobbyHtml = '';

            let totalVentas = 0; let totalShots = 0; let totalAds = 0; let totalArpones = 0;

            

            sortedReps.forEach((rep, idx) => {

                let rd = GLOBAL_REP_MAP[rep];

                totalVentas += rd.ventas; totalShots += rd.shots; totalAds += rd.ads; totalArpones += rd.arpon;

                if(idx < 15) {

                    lobbyHtml += `<tr><td>${idx+1}</td><td class="paper-handwritten">${rep}</td><td class="paper-handwritten">${rd.shots}</td><td class="paper-handwritten">${rd.ventas}</td><td class="paper-handwritten">${rd.ads}</td><td class="paper-handwritten">${rd.arpon}</td></tr>`;

                }

            });

            for(let i=sortedReps.length+1; i<=15; i++) {

                lobbyHtml += `<tr><td>${i}</td><td></td><td></td><td></td><td></td><td></td></tr>`;

            }

            // Totales

            lobbyHtml += `<tr><td colspan="2" style="text-align:right; font-weight:bold; padding-right:5px; background:#e5e7eb;">TOTAL:</td><td class="paper-handwritten" style="color:black; font-weight:bold; background:#e5e7eb;">${totalShots}</td><td class="paper-handwritten" style="color:black; font-weight:bold; background:#e5e7eb;">${totalVentas}</td><td class="paper-handwritten" style="color:black; font-weight:bold; background:#e5e7eb;">${totalAds}</td><td class="paper-handwritten" style="color:black; font-weight:bold; background:#e5e7eb;">${totalArpones}</td></tr>`;

            

            document.getElementById('paper-lobby-tbody').innerHTML = lobbyHtml;



            // Estadísticas Generales

            let pAfectas = document.getElementById('inputAfectas').value || totalShots; // Por defecto usar shots

            let noCont = document.getElementById('inputNoContables').value || 0;

            document.getElementById('paper-afectas').textContent = pAfectas;

            document.getElementById('paper-contactadas').textContent = totalShots;

            document.getElementById('paper-nocontables').textContent = noCont;

            document.getElementById('paper-ventas').textContent = totalVentas;

            let pCierre = totalShots > 0 ? ((totalVentas/totalShots)*100).toFixed(1) : 0;

            document.getElementById('paper-cierre').textContent = pCierre + '%';



            // Mostrar Modal y Tomar Fotografía

            const wModal = document.getElementById('whatsappModal');

            if(wModal) {

                wModal.style.display = 'flex';

                document.getElementById('loadingCapture').style.display = 'block';

                document.getElementById('whatsappPreviewImg').style.display = 'none';

                document.getElementById('btnDownloadImage').style.display = 'none';



                setTimeout(() => {

                    html2canvas(document.getElementById('hoja-digital'), { scale: 2 }).then(canvas => {

                        let imgData = canvas.toDataURL("image/png");

                        document.getElementById('whatsappPreviewImg').src = imgData;

                        document.getElementById('whatsappPreviewImg').style.display = 'block';

                        document.getElementById('loadingCapture').style.display = 'none';

                        document.getElementById('btnDownloadImage').style.display = 'flex';



                        // Configurar botón Descargar

                        document.getElementById('btnDownloadImage').onclick = () => {

                            let a = document.createElement('a');

                            a.href = imgData;

                            a.download = `Reporte_${GLOBAL_LOBBY}_${todayStr}.png`;

                            a.click();

                        };

                    });

                }, 500); // Pequeña pausa para asegurar renderizado



                // Configurar botón Cerrar y Reiniciar

                document.getElementById('btnCloseWhatsapp').onclick = () => {

                    localStorage.removeItem('powerline_current_session_' + GLOBAL_LOBBY); // Limpiar sesión actual del lobby

                    localStorage.removeItem('powerline_current_lobby'); // Limpiar lobby para que al entrar pida elegir

                    alert("✅ Día archivado correctamente. La pantalla se ha reiniciado.");

                    location.reload();

                };

            } else {

                localStorage.removeItem('powerline_current_session_' + GLOBAL_LOBBY);

                localStorage.removeItem('powerline_current_lobby');

                alert("✅ Día finalizado correctamente.");

                location.reload();

            }



        } else {

            alert("❌ Debes escribir la palabra DONE en el cuadro de texto junto al botón para confirmar.");

        }

    });

}



// Inicialización de Bienvenida

const welcomeModal = document.getElementById('welcomeModal');

const lobbyBadge = document.getElementById('lobbyBadge');

const btnLobbySelects = document.querySelectorAll('.btn-lobby-select');



// Ocultar modal si ya hay un lobby elegido en esta sesión

if (localStorage.getItem('powerline_current_lobby') && welcomeModal) {

    welcomeModal.style.display = 'none';

    if (lobbyBadge) {

        lobbyBadge.innerHTML = `<span>📍 LOBBY ${GLOBAL_LOBBY}</span> <span style="font-size: 0.8rem; background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 4px; margin-left: 5px;">Cambiar</span>`;

        lobbyBadge.style.display = 'inline-flex';

        if(GLOBAL_LOBBY === 'NIZUC') lobbyBadge.style.background = 'var(--primary)';

        if(GLOBAL_LOBBY === 'SUNRISE') lobbyBadge.style.background = '#8b5cf6';

        if(GLOBAL_LOBBY === 'THE GRAND') lobbyBadge.style.background = '#ec4899';

        lobbyBadge.style.color = 'white';

        lobbyBadge.style.border = 'none';

    }

}



const btnCancelLobby = document.getElementById('btnCancelLobby');

if (btnCancelLobby) {

    btnCancelLobby.addEventListener('click', () => {

        welcomeModal.style.display = 'none';

    });

}



const btnAdminPanelWelcome = document.getElementById('btnAdminPanelWelcome');

if (btnAdminPanelWelcome) {

    btnAdminPanelWelcome.addEventListener('click', () => {

        let pin = prompt("🔒 ACCESO RESTRINGIDO A SUPERVISORES.\n\nPor favor ingresa el código de acceso:");

        if (pin === "1234") {

            window.location.href = "historico.html";

        } else if (pin !== null) {

            alert("❌ Código incorrecto. Acceso denegado.");

        }

    });

}



// Si el vendedor se equivocó, le pica al letrero para volver a elegir

if (lobbyBadge && welcomeModal) {

    lobbyBadge.addEventListener('click', () => {

        let confirmChange = confirm("Vas a cambiar de Lobby.\n\nCada Lobby tiene sus propios datos guardados por separado. ADeseas continuar?");

        if (confirmChange) {

            btnCancelLobby.style.display = 'block'; // Mostrar botón de cancelar porque ya tenían un lobby

            welcomeModal.style.display = 'flex';

        }

    });

}



if (welcomeModal) {

    btnLobbySelects.forEach(btn => {

        btn.addEventListener('click', (e) => {

            GLOBAL_LOBBY = e.target.getAttribute('data-lobby');

            localStorage.setItem('powerline_current_lobby', GLOBAL_LOBBY);

            

            // Recargar la página para cargar los datos del nuevo lobby elegido

            location.reload();

        });

    });

}



// Start

initDate();

initTables();

calculateAll();

renderReports();

