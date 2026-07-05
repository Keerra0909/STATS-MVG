const fs = require('fs');
let content = fs.readFileSync('historico.html', 'utf8');

// Replace Estancias Title & Header
content = content.replace(
    '<h1>Gestión de Estancias</h1>',
    '<h1 class="neon-title">Gestión de Estancias</h1>'
);
content = content.replace(
    '<p>Administra los Day Passes, Noches y Accesos Generales de todo el equipo.</p>',
    '<p class="pet-header-subtitle">Administra los Day Passes, Noches y Accesos Generales de todo el equipo.</p>'
);

// Replace Summary Cards Estancias
const oldEstCards = `<div class="summary-cards">
                            <div class="summary-card">
                                <div class="summary-card-icon warning"><i class="fa-solid fa-bell"></i></div>
                                <div class="summary-card-info">
                                    <h3 id="statEstPendientes">0</h3>
                                    <p>Nuevas Pendientes</p>
                                </div>
                            </div>
                            <div class="summary-card">
                                <div class="summary-card-icon success"><i class="fa-solid fa-sun"></i></div>
                                <div class="summary-card-info">
                                    <h3 id="statEstDayPasses">0</h3>
                                    <p>Day Passes Aprobados (Mes)</p>
                                </div>
                            </div>
                            <div class="summary-card">
                                <div class="summary-card-icon blue"><i class="fa-solid fa-moon"></i></div>
                                <div class="summary-card-info">
                                    <h3 id="statEstNoches">0</h3>
                                    <p>Noches Aprobadas (Mes)</p>
                                </div>
                            </div>
                        </div>`;

const newEstCards = `<div class="premium-summary-grid">
                              <div class="premium-glass-card">
                                  <h4>Nuevas Pendientes</h4>
                                  <div class="neon-number neon-orange" id="statEstPendientes">0</div>
                              </div>
                              <div class="premium-glass-card">
                                  <h4>Day Passes Aprobados</h4>
                                  <div class="neon-number neon-cyan" id="statEstDayPasses">0</div>
                              </div>
                              <div class="premium-glass-card">
                                  <h4>Noches Aprobadas</h4>
                                  <div class="neon-number neon-purple" id="statEstNoches">0</div>
                              </div>
                          </div>`;

content = content.replace(oldEstCards, newEstCards);

// Replace Tabs Estancias
const oldEstTabs = `<div class="pet-tabs" style="margin-bottom: 0;">
                                    <button class="pet-tab active" onclick="switchEstTabSup('activas')">Activas</button>
                                    <button class="pet-tab" onclick="switchEstTabSup('archivadas')">Archivadas</button>
                                </div>`;
const newEstTabs = `<div class="pill-tabs">
                                      <button class="pill-tab active" onclick="switchEstTabSup('activas')" id="supEstTabActivas">Activas</button>
                                      <button class="pill-tab" onclick="switchEstTabSup('archivadas')" id="supEstTabArchivadas">Archivadas</button>
                                  </div>
                                  <div class="secondary-pills" style="margin-left: 1rem;">
                                      <div class="secondary-pill">Todas <span id="supEstCountTodas">0</span></div>
                                      <div class="secondary-pill active">Pendiente <span id="supEstCountPendiente">0</span></div>
                                      <div class="secondary-pill">Aprobada <span id="supEstCountAprobada">0</span></div>
                                      <div class="secondary-pill">Rechazada <span id="supEstCountRechazada">0</span></div>
                                  </div>`;

content = content.replace(oldEstTabs, newEstTabs);

// Replace Table Estancias
content = content.replace(
    /<table class="data-table" id="tablaEstancias">/g,
    '<table class="premium-table" id="tablaEstancias">'
);
content = content.replace(
    /<div class="glass-panel" style="max-height: 85vh; display: flex; flex-direction: column;">/g,
    '<div class="premium-table-wrapper" style="max-height: 85vh; display: flex; flex-direction: column; padding: 0;">'
);

fs.writeFileSync('historico.html', content, 'utf8');
console.log('Replaced Estancias UI in historico.html');
