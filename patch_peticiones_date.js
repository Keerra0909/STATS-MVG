const fs = require('fs');



let js = fs.readFileSync('peticiones_v3.js', 'utf8');



// Replace the editReq inputs

js = js.replace(

    /const manDates = document\.getElementById\('manDates'\);\s+if \(manDates\) manDates\.value = \(req\.dates \|\| \[\]\)\.join\(\',\ \'\);/g,

    `const manDateStart = document.getElementById('manDateStart');

    const manDateEnd = document.getElementById('manDateEnd');

    if (manDateStart) manDateStart.value = '';

    if (manDateEnd) manDateEnd.value = '';`

);



// Replace the manualReq / editReq sorting of users

js = js.replace(

    /const usersObj = snap\.val\(\);\s+Object\.entries\(usersObj\)\.forEach\(\(\[uid, u\]\) => \{/g,

    `const usersObj = snap.val();

            let usersArr = Object.entries(usersObj).filter(([uid, u]) => u.firstName && u.firstName.trim() !== '');

            usersArr.sort((a, b) => {

                const nameA = \`\${a[1].firstName} \${a[1].lastName || ''}\`.trim().toUpperCase();

                const nameB = \`\${b[1].firstName} \${b[1].lastName || ''}\`.trim().toUpperCase();

                if (nameA < nameB) return -1;

                if (nameA > nameB) return 1;

                return 0;

            });

            usersArr.forEach(([uid, u]) => {`

);



// Replace submitManualReq

const submitManualRegex = /window\.submitManualReq = function\(\) \{([\s\S]*?)const datesArr = datesStr.*?;\n\s+if \(datesArr\.length === 0\) \{([\s\S]*?)return;\n\s+\}/;



js = js.replace(

    /window\.submitManualReq = function\(\) \{[\s\S]*?const payload = \{/,

    `window.submitManualReq = function() {

    const name = document.getElementById('manVendedor').value;

    const type = document.getElementById('manType').value;

    const start = document.getElementById('manDateStart').value;

    const end = document.getElementById('manDateEnd').value;

    const reason = document.getElementById('manReason').value;



    if (!name || !start) {

        alert('Por favor selecciona un vendedor y al menos la Fecha Inicial.');

        return;

    }



    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function formatDate(dateStr) {

        if (!dateStr) return null;

        const d = new Date(dateStr + 'T12:00:00');

        if (isNaN(d.getTime())) return null;

        return \`\${d.getDate()} \${months[d.getMonth()]} \${d.getFullYear()}\`;

    }



    const datesArr = [];

    if (!end || end === start) {

        const f = formatDate(start);

        if (f) datesArr.push(f);

    } else {

        const d1 = new Date(start + 'T12:00:00');

        const d2 = new Date(end + 'T12:00:00');

        if (d1 > d2) {

            alert('La Fecha Inicial no puede ser posterior a la Fecha Final.');

            return;

        }

        let current = new Date(d1);

        while (current <= d2) {

            datesArr.push(\`\${current.getDate()} \${months[current.getMonth()]} \${current.getFullYear()}\`);

            current.setDate(current.getDate() + 1);

        }

    }



    if (datesArr.length === 0) {

        alert('Fechas invlidas.');

        return;

    }



    const payload = {`

);



// clear manDateStart and manDateEnd in btnNuevoManual

js = js.replace(

    /const manDates = document\.getElementById\('manDates'\);\s+if \(manDates\) manDates\.value = '';/g,

    `const manDateStart = document.getElementById('manDateStart');

    if (manDateStart) manDateStart.value = '';

    const manDateEnd = document.getElementById('manDateEnd');

    if (manDateEnd) manDateEnd.value = '';`

);



fs.writeFileSync('peticiones_v3.js', js, 'utf8');

