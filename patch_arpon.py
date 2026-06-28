import sys

with open('app.js', 'r', encoding='utf-8') as f:
    code = f.read()

oldArponListener = '''        document.querySelectorAll('.select-arpon-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;
            
            if (val === "") {
                const cell = e.target.closest('.arpon-cell');
                const inputsContainer = cell.querySelector('.arpon-inputs');
                const arponBtn = cell.querySelector('.btn-arpon');
                const nameInput = inputsContainer.querySelector('.input-arpon');
                
                inputsContainer.classList.add('hidden');
                arponBtn.classList.remove('hidden');
                
                nameInput.value = '';
                
                mainData[idx].arpon = '';
                mainData[idx].arponVentas = 0;
            } else {
                mainData[idx].arponVentas = parseInt(val) || 0;
            }
            saveRowToFirebase(idx);
            calculateAll();
        });
    });'''

newArponListener = '''        document.querySelectorAll('.select-arpon-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            const val = e.target.value;
            
            if (val === "") {
                const cell = e.target.closest('.arpon-cell');
                const inputsContainer = cell.querySelector('.arpon-inputs');
                const arponBtn = cell.querySelector('.btn-arpon');
                const nameInput = inputsContainer.querySelector('.input-arpon');
                
                inputsContainer.classList.add('hidden');
                arponBtn.classList.remove('hidden');
                
                nameInput.value = '';
                
                mainData[idx].arpon = '';
                mainData[idx].arponVentas = 0;
            } else {
                let parsedVal = parseInt(val) || 0;
                if (parsedVal > 0 && mainData[idx].exp === null) {
                    e.target.value = mainData[idx].arponVentas === 0 ? "" : mainData[idx].arponVentas;
                    const td = document.querySelector(input[name="exp_"])?.closest('td');
                    if (td) { td.style.border = "2px solid #ef4444"; td.style.animation = "pulseRed 1.5s infinite"; }
                    Swal.fire({
                        icon: 'warning',
                        title: '¡Falta Express Checkout!',
                        text: 'Debes indicar si es Express Checkout (Sí/No) marcando la casilla de EXP.C antes de registrar ventas de arpón.',
                        confirmButtonColor: '#3b82f6'
                    });
                    return;
                }
                mainData[idx].arponVentas = parsedVal;
            }
            saveRowToFirebase(idx);
            calculateAll();
        });
    });'''

code = code.replace(oldArponListener, newArponListener)

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Arpon patched correctly")
