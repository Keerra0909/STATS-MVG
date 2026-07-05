const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');

// Replace Empty State Vendedor
content = content.replace(
    /tbody\.innerHTML = `<tr.*No hay peticiones.*<\/tr>`;/g,
    'tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state-premium"><div class="empty-state-icon-wrapper"><i class="fa-solid fa-inbox"></i></div><h3>No hay peticiones ${currentTabVendedor}</h3><p>Todo al día.</p></div></td></tr>`;'
);

fs.writeFileSync('peticiones_v3.js', content, 'utf8');
console.log('Updated peticiones_v3.js vendor empty state');
