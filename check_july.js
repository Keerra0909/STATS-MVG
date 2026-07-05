const fs = require('fs');
const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/peticiones.json', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    let data = JSON.parse(body);
    Object.values(data).forEach(p => {
      if (p.dates && p.dates.includes('2026-07-03')) {
        console.log('PETITION FOUND:');
        console.log(p);
      }
    });
  });
});
