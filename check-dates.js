const fs = require('fs');
fetch('https://powerline-mvg-default-rtdb.firebaseio.com/peticiones.json').then(r => r.json()).then(d => {
    let bad = 0;
    for(let k in d) {
        if (!d[k].dates || !Array.isArray(d[k].dates)) {
            console.log('Bad req:', k, d[k]);
            bad++;
        }
    }
    console.log('Total bad:', bad);
});
