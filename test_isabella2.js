const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/users/065693.json', (res) => {

    let data = '';

    res.on('data', (chunk) => data += chunk);

    res.on('end', () => {

        const user = JSON.parse(data);

        const uid = '065693';

        

        const passes = (user.wallet && user.wallet.day_passes) ? user.wallet.day_passes : {};

        if (Object.keys(passes).length === 0) {

            console.log("No hay pases");

            return;

        }



        let html = '';

        const sortedPids = Object.keys(passes).sort((a,b) => {

            const tA = passes[a].created_at || (passes[a].expires_at - 15778463000); 

            const tB = passes[b].created_at || (passes[b].expires_at - 15778463000);

            return tB - tA;

        });



        sortedPids.forEach(pid => {

            const p = passes[pid];

            let d = new Date(p.expires_at);

            d.setMonth(d.getMonth() - 6);

            const dateStr = new Date(p.created_at || d.getTime()).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});

            const expStr = new Date(p.expires_at).toLocaleDateString('es-ES', {day: '2-digit', month: 'short', year: 'numeric'});



            let statusColor = '#9ca3af';

            if (p.status === 'disponible') statusColor = '#10b981';

            if (p.status === 'expirado') statusColor = '#ef4444';



            console.log(dateStr, expStr, p.status);

        });

    });

});

