const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/users/065693.json', (res) => {

    let data = '';

    res.on('data', (chunk) => data += chunk);

    res.on('end', () => {

        const user = JSON.parse(data);

        const passes = (user.wallet && user.wallet.day_passes) ? user.wallet.day_passes : {};

        const passesArray = Object.keys(passes).map(k => { return { pid: k, ...passes[k] }});

        passesArray.sort((a,b) => b.expires_at - a.expires_at);



        passesArray.forEach(p => {

            let earnedDateStr = String(p.earned_dates || 'Sin fecha');

            let reasonStr = p.reason || 'Premio';



            if (earnedDateStr.includes('-W')) {

                const match = earnedDateStr.match(/(\d{4})-W(\d{2})/);

                if(match) {

                    const wNum = parseInt(match[2], 10);

                    earnedDateStr = 'Semana ' + wNum + ' (' + match[1] + ')';

                }

            }



            let d = new Date(p.expires_at);

            d.setMonth(d.getMonth() - 6);

            const dateStr = new Date(p.created_at || d.getTime()).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});

            const expStr = new Date(p.expires_at).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});



            console.log(dateStr, ' | ', earnedDateStr, ' | ', expStr, ' | ', p.status);

        });

    });

});

