const fs = require('fs');
let content = fs.readFileSync('vendedores.html', 'utf8');

// Replace Peticiones Title & Header
content = content.replace(
    /<h1>Gestión de Peticiones<\/h1>\n\s*<p>Panel de Supervisor para aprobar o rechazar solicitudes de tiempo libre\.<\/p>/g,
    '<h1 class="neon-title">Gestión de Peticiones</h1>\n<p class="pet-header-subtitle">Panel de Supervisor para aprobar o rechazar solicitudes de tiempo libre.</p>'
);
content = content.replace(
    /<h1>Mis Peticiones<\/h1>\n\s*<p>Gestáiona tus solicitudes de D.*as Libres y Vacaciones de manera r.*pida\.<\/p>/g,
    '<h1 class="neon-title">Mis Peticiones</h1>\n<p class="pet-header-subtitle">Gestáiona tus solicitudes de Días Libres y Vacaciones de manera rápida.</p>'
);
content = content.replace(
    /<h1>Gestái.*n de Estancias<\/h1>/g,
    '<h1 class="neon-title">Gestión de Estancias</h1>'
);

// Peticiones Vendor Tabs
const oldTabsVend = `<div class="pet-tabs">
                                    <button class="pet-tab active" onclick="switchTabVendedor('activas')">Activas</button>
                                    <button class="pet-tab" onclick="switchTabVendedor('archivadas')">Archivadas</button>
                                </div>`;
const newTabsVend = `<div class="pill-tabs">
                                      <button class="pill-tab active" onclick="switchTabVendedor('activas')" id="vendTabActivas">Activas</button>
                                      <button class="pill-tab" onclick="switchTabVendedor('archivadas')" id="vendTabArchivadas">Archivadas</button>
                                  </div>`;
content = content.replace(oldTabsVend, newTabsVend);

// Peticiones Vendor Table
const oldTableVend = `<table class="data-table">`;
const newTableVend = `<table class="premium-table">`;
content = content.replace(oldTableVend, newTableVend);

// Estancias Vendor Tabs
const oldEstTabsVend = `<div class="pet-tabs">
                                    <button class="pet-tab active" onclick="switchEstTabVend('activas')">Activas</button>
                                    <button class="pet-tab" onclick="switchEstTabVend('archivadas')">Archivadas</button>
                                </div>`;
const newEstTabsVend = `<div class="pill-tabs">
                                      <button class="pill-tab active" onclick="switchEstTabVend('activas')" id="vendEstTabActivas">Activas</button>
                                      <button class="pill-tab" onclick="switchEstTabVend('archivadas')" id="vendEstTabArchivadas">Archivadas</button>
                                  </div>`;
content = content.replace(oldEstTabsVend, newEstTabsVend);

// Estancias Vendor Table
content = content.replace(
    /<table class="data-table" id="tablaEstanciasVend">/g,
    '<table class="premium-table" id="tablaEstanciasVend">'
);

fs.writeFileSync('vendedores.html', content, 'utf8');
console.log('Updated vendedores.html');
