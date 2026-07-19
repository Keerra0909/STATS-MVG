const fs = require('fs');

fetch('https://powerline-mvg-default-rtdb.firebaseio.com/estancias.json').then(r => r.json()).then(d => {

    let dayPasses = 0;

    for(let k in d) {

        if (d[k].type === 'Day Pass') {

            console.log(d[k]);

            dayPasses++;

        }

    }

    console.log('Total Day Passes in estancias:', dayPasses);

});

