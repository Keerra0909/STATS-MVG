const fs = require('fs');
let content = fs.readFileSync('live_historico.js', 'utf8');

// Fix updateVacationStatus - same broken pattern as deleteVacation
// Current broken: .then((result) => { if (result.isConfirmed) { ... 'none'; } }).catch
// The } }) closes if-block and then-callback, but .then( is never closed with )
// Fix: rewrite the function properly

const broken = `window.updateVacationStatus = function(id, newStatus) {
    Swal.fire({title: \`¿Estás seguro de marcar esta solicitud como \${newStatus}?\`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => { if (result.isConfirmed) { 
        const loadingOverlay = document.getElementById('loadingOverlay');
        if(loadingOverlay) loadingOverlay.style.display = 'flex';
        
        db.ref('vacaciones/' + id).update({ status: newStatus }).then(() => {
            vacacionesData[id].status = newStatus;
            renderVacaciones();
            if(loadingOverlay) loadingOverlay.style.display = 'none'; } }).catch(err => {
            console.error(err);
            alert('Error al actualizar el estado: ' + err.message);
            if(loadingOverlay) loadingOverlay.style.display = 'none';
        });
    }
};`;

const fixed = `window.updateVacationStatus = function(id, newStatus) {
    Swal.fire({title: \`¿Estás seguro de marcar esta solicitud como \${newStatus}?\`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí', cancelButtonText: 'No', background: 'var(--modal-bg)', color: 'var(--text-main)', confirmButtonColor: '#ef4444', cancelButtonColor: '#6B7280'}).then((result) => {
        if (result.isConfirmed) {
            const loadingOverlay = document.getElementById('loadingOverlay');
            if(loadingOverlay) loadingOverlay.style.display = 'flex';
            db.ref('vacaciones/' + id).update({ status: newStatus }).then(() => {
                vacacionesData[id].status = newStatus;
                renderVacaciones();
                if(loadingOverlay) loadingOverlay.style.display = 'none';
            }).catch(err => {
                console.error(err);
                alert('Error al actualizar el estado: ' + err.message);
                if(loadingOverlay) loadingOverlay.style.display = 'none';
            });
        }
    });
};`;

if (content.includes(broken)) {
    content = content.replace(broken, fixed);
    fs.writeFileSync('live_historico.js', content, 'utf8');
    console.log('Fixed updateVacationStatus successfully');
} else {
    console.log('Pattern not found - trying line-by-line fix');
    // fallback: just fix the specific broken line pattern inside this function
    content = content.replace(
        /if\(loadingOverlay\) loadingOverlay\.style\.display = 'none'; \} \}\)\.catch\(err => \{/g,
        "if(loadingOverlay) loadingOverlay.style.display = 'none';\n            }).catch(err => {"
    );
    fs.writeFileSync('live_historico.js', content, 'utf8');
    console.log('Applied fallback fix');
}
