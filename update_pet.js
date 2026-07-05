const fs = require('fs');
let content = fs.readFileSync('historico.html', 'utf8');

// Replace Peticiones Title & Header
content = content.replace(
    '<h1>Gestión de Peticiones</h1>\n                                  <p>Panel de Supervisor para aprobar o rechazar solicitudes de tiempo libre.</p>',
    '<h1 class="neon-title">Gestión de Peticiones</h1>\n                                  <p class="pet-header-subtitle">Panel de Supervisor para aprobar o rechazar solicitudes de tiempo libre.</p>'
);

// Replace Summary Cards
const oldSummaryCards = `<div class="summary-cards">
                              <div class="summary-card">
                                  <div class="summary-card-icon warning"><i class="fa-solid fa-bell"></i></div>
                                  <div class="summary-card-info">
                                      <h3 id="statSupPendientes">0</h3>
                                      <p>Nuevas Pendientes</p>
                                  </div>
                              </div>
                              <div class="summary-card">
                                  <div class="summary-card-icon blue"><i class="fa-solid fa-mug-hot"></i></div>
                                  <div class="summary-card-info">
                                      <h3 id="statSupDias">0</h3>
                                      <p>Días Libres (Mes)</p>
                                  </div>
                              </div>
                              <div class="summary-card">
                                  <div class="summary-card-icon success"><i class="fa-solid fa-umbrella-beach"></i></div>
                                  <div class="summary-card-info">
                                      <h3 id="statSupVac">0</h3>
                                      <p>Vacaciones Aprobadas</p>
                                  </div>
                              </div>
                          </div>`;

const newSummaryCards = `<div class="premium-summary-grid">
                              <div class="premium-glass-card">
                                  <h4>Nuevas Pendientes</h4>
                                  <div class="neon-number neon-orange" id="statSupPendientes">0</div>
                              </div>
                              <div class="premium-glass-card">
                                  <h4>Días Libres Aprobados</h4>
                                  <div class="neon-number neon-cyan" id="statSupDias">0</div>
                              </div>
                              <div class="premium-glass-card">
                                  <h4>Vacaciones Aprobadas</h4>
                                  <div class="neon-number neon-purple" id="statSupVac">0</div>
                              </div>
                          </div>`;

content = content.replace(oldSummaryCards, newSummaryCards);

// Replace Tabs
const oldTabs = `<div class="pet-tabs" style="margin-bottom: 0;">
                                      <button class="pet-tab active" onclick="switchTabSupervisor('activas')">Activas</button>
                                      <button class="pet-tab" onclick="switchTabSupervisor('archivadas')">Archivadas</button>
                                  </div>`;
const newTabs = `<div class="pill-tabs">
                                      <button class="pill-tab active" onclick="switchTabSupervisor('activas')" id="supTabActivas">Activas</button>
                                      <button class="pill-tab" onclick="switchTabSupervisor('archivadas')" id="supTabArchivadas">Archivadas</button>
                                  </div>
                                  <div class="secondary-pills" style="margin-left: 1rem;">
                                      <div class="secondary-pill">Todas <span id="supCountTodas">0</span></div>
                                      <div class="secondary-pill active">Pendiente <span id="supCountPendiente">0</span></div>
                                      <div class="secondary-pill">Aprobada <span id="supCountAprobada">0</span></div>
                                      <div class="secondary-pill">Rechazada <span id="supCountRechazada">0</span></div>
                                  </div>`;

content = content.replace(oldTabs, newTabs);

fs.writeFileSync('historico.html', content, 'utf8');
console.log('Replaced Peticiones UI in historico.html');
