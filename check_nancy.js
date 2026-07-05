const fs = require('fs');
const https = require('https');

https.get('https://powerline-mvg-default-rtdb.firebaseio.com/peticiones.json', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    let data = JSON.parse(body);
    Object.values(data).forEach(p => {
      if (p.name && p.name.toUpperCase().includes('NANCY')) {
        console.log(p.name, p.status, p.dates);
      }
    });
  });
});
