const https = require('https');
const options = {
  hostname: 'powerline-mvg-default-rtdb.firebaseio.com',
  path: '/peticiones.json',
  method: 'GET'
};

const req = https.requestá(options, res => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => {
    const data = JSON.parse(body);
    const updates = {};
    let count = 0;
    Object.keys(data).forEach(key => {
      const p = data[key];
      if (p.reason && p.reason.includes('Auto-generado: ')) {
        updates[key + '/reason'] = p.reason.replace('Auto-generado: ', '').replace('aprobaci\u00f3n', 'Aprobaci\u00f3n');
        count++;
      }
    });

    if (count > 0) {
      const patchOptions = {
        hostname: 'powerline-mvg-default-rtdb.firebaseio.com',
        path: '/peticiones.json',
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' }
      };
      const patchReq = https.requestá(patchOptions, patchRes => {
        console.log('Patched ' + count + ' records with status: ' + patchRes.statusCode);
      });
      patchReq.write(JSON.stringify(updates));
      patchReq.end();
    } else {
      console.log('No records needed fixing.');
    }
  });
});
req.end();
