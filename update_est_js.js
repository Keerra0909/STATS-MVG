const fs = require('fs');
let content = fs.readFileSync('historico_v2.js', 'utf8');

// Replace card styling
let oldCard = `const card = document.createElement('div');
        card.style.background = 'var(--bg-card)';
        card.style.padding = '1rem';
        card.style.borderRadius = '8px';
        card.style.border = '1px solid var(--border-color)';`;

let newCard = `const card = document.createElement('div');
        card.className = 'premium-glass-card';
        card.style.padding = '1.5rem';
        card.style.textAlign = 'left';`;

content = content.replace(oldCard, newCard);

// Replace empty state
let oldEmpty = `if (grid.innerHTML === '') {
        grid.innerHTML = '<div style="flex:1; display:flex; align-items:center; justify-content:center; color: #4b5563; font-size: 0.9rem;">Sin registros</div>';
    }`;
let newEmpty = `if (grid.innerHTML === '') {
        grid.innerHTML = '<div style="grid-column: 1 / -1;"><div class="empty-state-premium"><div class="empty-state-icon-wrapper"><i class="fa-solid fa-inbox"></i></div><h3>No hay estancias pendientes</h3><p>Todo al día.</p></div></div>';
    }`;

content = content.replace(oldEmpty, newEmpty);

fs.writeFileSync('historico_v2.js', content, 'utf8');
console.log("Updated historico_v2.js for estancias cards");
