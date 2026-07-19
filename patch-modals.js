const fs = require('fs');

let content = fs.readFileSync('peticiones_v2.js', 'utf8');



const editPeticionRegex = /window\.editPeticion = function\(id\) \{[\s\S]*?\};\s*(?=\/\/ FIREBASE LISTENER)/;

const populateRegex = /window\.populateManualModal = function\(\) \{[\s\S]*?\};\s*(?=window\.submitManualReq)/;



const newEdit = `window.editPeticion = function(id) {

    const req = peticionesList.find(r => r.id === id);

    if (!req) return;

    

    editingPeticionId = id;

    const title = document.getElementById('manualModalTitle');

    if (title) title.innerHTML = '&#x1F4DD; Editar Petición';



    const sel = document.getElementById('manVendedor');

    if (sel) sel.innerHTML = '<option value="">Cargando vendedores...</option>';

    

    const mod = document.getElementById('manualModal');

    if (mod) mod.style.display = 'flex';

    

    const manType = document.getElementById('manType');

    if (manType) manType.value = req.type || 'dia_libre';

    const manDates = document.getElementById('manDates');

    if (manDates) manDates.value = (req.dates || []).join(', ');

    const manReason = document.getElementById('manReason');

    if (manReason) manReason.value = req.reason || req.comment || '';



    db.ref('users').once('value').then(snap => {

        if (sel) sel.innerHTML = '<option value="">Selecciona un vendedor...</option>';

        if (snap.exists()) {

            const usersObj = snap.val();

            Object.entries(usersObj).forEach(([uid, u]) => {

                if (u.firstName && u.firstName.trim() !== '') {

                    const opt = document.createElement('option');

                    opt.value = u.firstName; 

                    opt.textContent = u.firstName + (u.lastName ? ' ' + u.lastName : '');

                    if (sel) sel.appendChild(opt);

                }

            });

        }

        if (sel) sel.value = req.name;

    }).catch(err => {

        console.error(err);

        if (sel) sel.innerHTML = '<option value="">Error al cargar vendedores</option>';

    });

};

`;



const newPopulate = `window.populateManualModal = function() {

    editingPeticionId = null;

    const title = document.getElementById('manualModalTitle');

    if (title) title.innerHTML = '&#x1F4DD; Crear Petición Manual';



    const manType = document.getElementById('manType');

    if (manType) manType.value = 'dia_libre';

    const manDates = document.getElementById('manDates');

    if (manDates) manDates.value = '';

    const manReason = document.getElementById('manReason');

    if (manReason) manReason.value = '';



    const sel = document.getElementById('manVendedor');

    if (sel) {

        sel.value = '';

        sel.innerHTML = '<option value="">Cargando vendedores...</option>';

    }

    

    const mod = document.getElementById('manualModal');

    if (mod) mod.style.display = 'flex';

    

    db.ref('users').once('value').then(snap => {

        if (sel) sel.innerHTML = '<option value="">Selecciona un vendedor...</option>';

        if (snap.exists()) {

            const usersObj = snap.val();

            Object.entries(usersObj).forEach(([uid, u]) => {

                if (u.firstName && u.firstName.trim() !== '') {

                    const opt = document.createElement('option');

                    opt.value = u.firstName; 

                    opt.textContent = u.firstName + (u.lastName ? ' ' + u.lastName : '');

                    if (sel) sel.appendChild(opt);

                }

            });

        }

    }).catch(err => {

        console.error(err);

        if (sel) sel.innerHTML = '<option value="">Error al cargar vendedores</option>';

    });

};

`;



const newSubmit = `window.submitManualReq = function() {

    const name = document.getElementById('manVendedor').value;

    const type = document.getElementById('manType').value;

    const datesStr = document.getElementById('manDates').value;

    const reason = document.getElementById('manReason').value;



    if (!name || !datesStr) {

        alert('Por favor selecciona un vendedor y las fechas.');

        return;

    }



    const datesArr = datesStr.split(',').map(d => d.trim()).filter(d => d !== '');

    if (datesArr.length === 0) {

        alert('Formato de fecha invlido.');

        return;

    }



    const payload = {

        name: name,

        type: type,

        dates: datesArr,

        reason: reason

    };



    if (editingPeticionId) {

        db.ref('peticiones/' + editingPeticionId).update(payload).then(() => {

            alert('Petición actualizada con xito.');

            document.getElementById('manualModal').style.display = 'none';

        }).catch(err => {

            console.error(err);

            alert('Error al actualizar la peticin.');

        });

    } else {

        payload.status = 'PENDIENTE';

        payload.timestamp = firebase.database.ServerValue.TIMESTAMP;

        payload.isManual = true;

        

        db.ref('peticiones').push().set(payload).then(() => {

            alert('Petición manual creada con xito.');

            document.getElementById('manualModal').style.display = 'none';

        }).catch(err => {

            console.error(err);

            alert('Error al crear la peticin.');

        });

    }

};

`;



let changes = 0;

if (editPeticionRegex.testá(content)) {

    content = content.replace(editPeticionRegex, newEdit);

    changes++;

} else {

    console.log("editPeticion NOT FOUND");

}



if (populateRegex.testá(content)) {

    content = content.replace(populateRegex, newPopulate);

    changes++;

} else {

    console.log("populateManualModal NOT FOUND");

}



const lastIdx = content.indexOf('window.submitManualReq = function()');

if (lastIdx !== -1) {

    content = content.substring(0, lastIdx) + newSubmit;

    changes++;

} else {

    console.log("submitManualReq NOT FOUND");

}



if (changes > 0) {

    fs.writeFileSync('peticiones_v2.js', content);

    console.log("Successfully patched peticiones_v2.js. Changes: " + changes);

}

