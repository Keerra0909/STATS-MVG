

const weekDates = ['2026-06-22', '2026-06-23'];

const peticionesData = {

  '-Ovu49hu2eq0gmntYSFa': {

    dates: [ '2026-06-22' ],

    fromEstanciaId: '-Ovu42erQCWyqDowkeco',

    name: 'NANCY',

    reason: 'Auto-generado: aprobaci\u00f3n de Day Pass en NIZUC',

    status: 'APROBADA',

    timestamp: 1782312119043,

    type: 'vacaciones'

  }

};

const generatedSchedule = {

  'NANCY': {

    '2026-06-22': { role: 'Trabajando' },

    '2026-06-23': { role: 'Trabajando' }

  }

};

const stats = {

  'NANCY': { daysOffAssigned: 0 }

};



Object.values(peticionesData).forEach(pet => {

    if(pet.status === 'APROBADA' && pet.dates && Array.isArray(pet.dates)) {

        let sName = pet.name.toUpperCase().trim();

        let matchedName = Object.keys(generatedSchedule).find(k => k.toUpperCase().trim() === sName);

        if (matchedName) {

            pet.dates.forEach(dStr => {

                if (weekDates.includes(dStr)) {

                    let roleStr = pet.type === 'vacaciones' ? 'Vacaciones' : 'Descanso';

                    generatedSchedule[matchedName][dStr] = { 

                        lobby: null, 

                        role: roleStr,

                        isOff: true, 

                        isException: true 

                    };

                    stats[matchedName].daysOffAssigned++;

                }

            });

        }

    }

});

console.log(generatedSchedule);

console.log(stats);



