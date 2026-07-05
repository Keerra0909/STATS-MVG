const fs = require('fs');
fetch('https://powerline-mvg-default-rtdb.firebaseio.com/peticiones.json')
.then(r => r.json())
.then(d => {
    let out = [];
    for(let k in d) {
        if(d[k].name === 'NANCY' || d[k].name === 'MICHELLE') {
            out.push(d[k]);
        }
    }
    console.log(JSON.stringify(out, null, 2));
});

