// SUBMIT REQUEST (Vendedor)

window.submitReq = function() {

    if (!window.currentUser || !window.currentUserUid) {

        alert("Error: Usuario no identificado.");

        return;

    }

    

    const type = document.getElementById('reqType').value;

    const comment = document.getElementById('reqComment').value;

    const dateStart = document.getElementById('reqDateStart').value;

    const dateEnd = document.getElementById('reqDateEnd').value;

    

    if (!dateStart) {

        alert('Por favor selecciona la fecha de inicio.');

        return;

    }



    let datesArr = [];

    if (dateStart && dateEnd && dateEnd >= dateStart) {

        let currD = new Date(dateStart + 'T00:00:00');

        let endD = new Date(dateEnd + 'T00:00:00');

        while (currD <= endD) {

            let yyyy = currD.getFullYear();

            let mm = String(currD.getMonth() + 1).padStart(2, '0');

            let dd = String(currD.getDate()).padStart(2, '0');

            datesArr.push(yyyy + '-' + mm + '-' + dd);

            currD.setDate(currD.getDate() + 1);

        }

    } else {

        datesArr.push(dateStart);

    }

    

    const payload = {

        type: type,

        dates: datesArr,

        comment: comment,

        timestamp: Date.now(),

        name: window.currentUser,

        uid: window.currentUserUid,

        status: 'PENDIENTE'

    };



    if (window.loadingOverlay) window.loadingOverlay.style.display = 'flex';

    

    if (editingPeticionId) {

        const req = peticionesList.find(r => r.id === editingPeticionId);

        if(req) {

            payload.timestamp = req.timestamp;

            payload.status = req.status;

            payload.name = req.name;

            payload.uid = req.uid;

            payload.reason = req.reason || null;

        }



        db.ref('peticiones/' + editingPeticionId).update(payload).then(() => {

            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';

            document.getElementById('reqComment').value = '';

            document.getElementById('reqDateStart').value = '';

            document.getElementById('reqDateEnd').value = '';

            editingPeticionId = null;

            const btnSpan = document.querySelector('.glass-panel .btn-primary span');

            if (btnSpan) btnSpan.textContent = 'Enviar Petición';

        }).catch(err => {

            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';

            alert('Error: ' + err.message);

        });

    } else {

        db.ref('peticiones').push(payload).then(() => {

            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';

            document.getElementById('reqComment').value = '';

            document.getElementById('reqDateStart').value = '';

            document.getElementById('reqDateEnd').value = '';

        }).catch(err => {

            if (window.loadingOverlay) window.loadingOverlay.style.display = 'none';

            alert('Error: ' + err.message);

        });

    }

};



window.editPeticion = function(id) {

    const req = peticionesList.find(r => r.id === id);

    if (!req) return;

    

    editingPeticionId = id;



    if (typeof isVendedoresPage !== 'undefined' && isVendedoresPage) {

        document.getElementById('reqType').value = req.type || 'dia_libre';

        if (req.dates && req.dates.length > 0) {

            document.getElementById('reqDateStart').value = req.dates[0];

            if (req.dates.length > 1) {

                document.getElementById('reqDateEnd').value = req.dates[req.dates.length - 1];

            } else {

                document.getElementById('reqDateEnd').value = '';

            }

        }

        document.getElementById('reqComment').value = req.comment || req.reason || '';

        

        const btnSpan = document.querySelector('.glass-panel .btn-primary span');

        if (btnSpan) btnSpan.textContent = 'Actualizar Petici\u00f3n';



        document.getElementById('reqType').scrollIntoView({behavior: 'smooth'});

        return;

    }

