const fs = require('fs');
let content = fs.readFileSync('vendedores.html', 'utf8');

// Replace Peticiones Title & Header
content = content.replace(
    /<h1>Gestión de Peticiones<\/h1>\s*<p>Panel de Supervisor para aprobar o rechazar solicitudes de tiempo libre\.<\/p>/g,
    '<h1 class="neon-title">Gestión de Peticiones</h1>\n<p class="pet-header-subtitle">Mis solicitudes de tiempo libre.</p>'
);
// In case it has "Mis Peticiones" instead
content = content.replace(
    /<h1>Mis Peticiones<\/h1>\s*<p>Gestáiona tus solicitudes de D.*as Libres y Vacaciones de manera r.*pida\.<\/p>/g,
    '<h1 class="neon-title">Mis Peticiones</h1>\n<p class="pet-header-subtitle">Gestáiona tus solicitudes de Días Libres y Vacaciones de manera rápida.</p>'
);


// Replace Summary Cards (Vendedores doesn't have the same summary cards, it has Calendar and form for Peticiones!)
// Wait, the user said "aplicaras para el panel de vendedor pero con sus botones correspondientes"
// In Vendedor view, they have a "My Peticiones" table?
// Let's check what is in vendedores.html for peticionesVendedorView!
console.log("Checking vendedores.html");
