const fs = require('fs');
let content = fs.readFileSync('historico.html', 'utf8');

// Replace Table
content = content.replace(
    '<table class="data-table">',
    '<table class="premium-table">'
);
content = content.replace(
    '<div class="glass-panel" style="max-height: 85vh; display: flex; flex-direction: column;">',
    '<div class="premium-table-wrapper" style="max-height: 85vh; display: flex; flex-direction: column; padding: 0;">'
);
content = content.replace(
    '<th>Fechas Solicitadas <i class="fa-solid fa-arrow-down-short-wide sort-icon" style="color: var(--accent-blue);" title="Ordenado cronológicamente"></i></th>',
    '<th>Fechas Solicitadas <i class="fa-solid fa-arrow-down-short-wide sort-icon" style="color: #f8fafc;" title="Ordenado cronológicamente"></i></th>'
);

fs.writeFileSync('historico.html', content, 'utf8');
console.log('Replaced Peticiones Table in historico.html');
