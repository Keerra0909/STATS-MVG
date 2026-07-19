const fs = require('fs');
let code = fs.readFileSync('app.js', 'utf8');

// 1. Initial Data state
code = code.replace(/exp: false/g, 'exp: null');

// 2. Table Render
let oldTd = '<td><input type="checkbox" class="input-exp" data-index="" ></td>';
let newTd = <td>
                  <div class="radio-group" style="display:flex; flex-direction:column; gap:4px; align-items:flex-start; padding-left:2px;">
                      <label style="font-size:0.75rem; color:#cbd5e1; cursor:pointer;"><input type="radio" class="input-exp-radio" name="exp_\\" value="yes" data-index="\\" \\> Sí</label>
                      <label style="font-size:0.75rem; color:#cbd5e1; cursor:pointer;"><input type="radio" class="input-exp-radio" name="exp_\\" value="no" data-index="\\" \\> No</label>
                  </div>
              </td>;
code = code.replace(oldTd, newTd);

// 3. Sync from Firebase Logic
let oldSync =         const chkExp = tr.querySelector('.input-exp');
        if (chkExp && active !== chkExp) {
            mainData[i].exp = row.exp;
            chkExp.checked = row.exp;
        };
let newSync =         const radioYes = tr.querySelector(\.input-exp-radio[value="yes"]\);
        const radioNo = tr.querySelector(\.input-exp-radio[value="no"]\);
        if (radioYes && radioNo && active !== radioYes && active !== radioNo) {
            mainData[i].exp = row.exp;
            if (row.exp === true) { radioYes.checked = true; radioNo.checked = false; }
            else if (row.exp === false) { radioNo.checked = true; radioYes.checked = false; }
            else { radioYes.checked = false; radioNo.checked = false; }
        };
code = code.replace(oldSync, newSync);

// 4. Radio Change Listener
let oldRadioListener =     document.querySelectorAll('.input-exp').forEach(chk => {
        chk.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].exp = e.target.checked;
            saveRowToFirebase(idx);
            calculateAll();
        });
    });;
let newRadioListener =     document.querySelectorAll('.input-exp-radio').forEach(radio => {
        radio.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].exp = (e.target.value === 'yes');
            const td = e.target.closestá('td');
            if (td) { td.style.border = '1px solid #252525'; td.style.animation = 'none'; }
            saveRowToFirebase(idx);
            calculateAll();
        });
    });;
code = code.replace(oldRadioListener, newRadioListener);

// 5. Validation on Ventas
let oldVentasListener =     document.querySelectorAll('.input-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            mainData[idx].ventas = e.target.value === "" ? "" : parseInt(e.target.value);
            saveRowToFirebase(idx);
            calculateAll();
        });
    });;
let newVentasListener =     document.querySelectorAll('.input-ventas').forEach(select => {
        select.addEventListener('change', (e) => {
            const idx = e.target.getAttribute('data-index');
            let val = parseInt(e.target.value) || 0;
            if (val > 0 && mainData[idx].exp === null) {
                e.target.value = mainData[idx].ventas === "" ? "" : mainData[idx].ventas;
                const td = document.querySelector(\input[name="exp_\"]\)?.closestá('td');
                if (td) { td.style.border = "2px solid #ef4444"; td.style.animation = "pulseRed 1.5s infinite"; }
                Swal.fire({
                    icon: 'warning',
                    title: '¡Falta Express Checkout!',
                    text: 'Debes indicar si la venta es Express Checkout (Sí/No) marcando la casilla de EXP.C antes de registrar la cantidad.',
                    confirmButtonColor: '#f8fafc'
                });
                return;
            }
            mainData[idx].ventas = e.target.value === "" ? "" : parseInt(e.target.value);
            saveRowToFirebase(idx);
            calculateAll();
        });
    });;
code = code.replace(oldVentasListener, newVentasListener);

fs.writeFileSync('app.js', code);
console.log('Patched app.js successfully');
