import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace the reports-section up to the closing </main> tag
regex = r'<div class="reports-section".*?</div>\s*</div>\s*</main>'

replacement = """<div class="reports-section" style="display: flex; gap: 1.5rem; justify-content: center; width: 100%; max-width: 1400px; margin: 0 auto; margin-top: 2rem; flex-wrap: wrap;">
          
          <!-- NO CONTABLES -->
          <div class="summary-card" style="flex: 1; min-width: 320px; background: transparent !important; border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 1.5rem; position: relative; display: flex; flex-direction: column;">
              <h3 class="summary-title" style="color: #f8fafc; font-size: 1.1rem; margin-top: 0; display: flex; align-items: center; gap: 0.5rem;">
                  <span style="color: #ef4444; font-size: 1.2rem;">&#9888;&#65039;</span> NO CONTABLES
              </h3>
              <div id="badge-nocontables-main" class="summary-badge badge-red" style="position: absolute; top: 1.2rem; right: 1.2rem; background: transparent;">0</div>
              
              <table class="data-table" style="width: 100%; margin-top: 1rem;">
                  <thead>
                      <tr>
                          <th>#</th>
                          <th>HAB / ID</th>
                          <th>MOTIVO</th>
                          <th>ACCION</th>
                      </tr>
                  </thead>
                  <tbody id="reportsTableLeft">
                      <!-- Llenado por JS -->
                  </tbody>
              </table>
          </div>

          <!-- REPORTADAS -->
          <div class="summary-card" style="flex: 1; min-width: 320px; background: transparent !important; border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 1.5rem; position: relative; display: flex; flex-direction: column;">
              <h3 class="summary-title" style="color: #f8fafc; font-size: 1.1rem; margin-top: 0; display: flex; align-items: center; gap: 0.5rem;">
                  <span style="color: #fbbf24; font-size: 1.2rem;">&#128681;</span> REPORTADAS
              </h3>
              <div id="badge-reportadas-main" class="summary-badge badge-yellow" style="position: absolute; top: 1.2rem; right: 1.2rem; background: transparent;">0</div>
              
              <table class="data-table" style="width: 100%; margin-top: 1rem;">
                  <thead>
                      <tr>
                          <th>#</th>
                          <th>HAB / ID</th>
                          <th>MOTIVO</th>
                          <th>ACCION</th>
                      </tr>
                  </thead>
                  <tbody id="reportsTableRight">
                      <!-- Llenado por JS -->
                  </tbody>
              </table>
          </div>

          <!-- DIAMANTES -->
          <div class="summary-card" style="flex: 1; min-width: 320px; background: transparent !important; border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 1.5rem; position: relative; display: flex; flex-direction: column;">
              <h3 class="summary-title" style="color: #f8fafc; font-size: 1.1rem; margin-top: 0; display: flex; align-items: center; gap: 0.5rem;">
                  <span style="color: #22d3ee; font-size: 1.2rem;">&#128142;</span> DIAMANTES
              </h3>
              <div id="badge-diamantes-main" class="summary-badge badge-cyan" style="position: absolute; top: 1.2rem; right: 1.2rem; background: transparent;">0</div>
              
              <table class="data-table" style="width: 100%; margin-top: 1rem;">
                  <thead>
                      <tr>
                          <th>#</th>
                          <th>ROOM</th>
                          <th>SALIDA</th>
                          <th>ACCION</th>
                      </tr>
                  </thead>
                  <tbody id="diamantesTable">
                      <!-- Llenado por JS -->
                  </tbody>
              </table>
          </div>
          
      </div>
  </main>"""

html = re.sub(regex, replacement, html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
