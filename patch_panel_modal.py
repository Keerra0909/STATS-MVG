import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# The modal block we want to replace
regex = r'<div id="panelSelectionModal".*?<!-- MODAL DE BIENVENIDA OBLIGATORIO -->'

replacement = """<div id="panelSelectionModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.95); z-index: 10000;">
          <div class="modal-content" style="max-width: 500px; width: 100%; background: #0c1120; border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); padding: 2.5rem; text-align: center;">
              
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 1rem;">
                  <h2 style="font-size: 1.4rem; color: #f8fafc; margin: 0; font-family: 'Sora', sans-serif;">&#128194; Selecciona un Panel</h2>
                  <button id="btnClosePanelModal" class="btn" style="background: transparent; border: none; color: #64748b; font-size: 1.5rem; cursor: pointer; padding: 0;">&times;</button>
              </div>

              <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
                  <div id="btnSelectSupervisores" class="lobby-card" style="display:none; flex: 1; min-width: 150px; background: transparent; border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 12px; padding: 2rem 1rem; cursor: pointer; transition: 0.3s; box-shadow: inset 0 0 20px rgba(56, 189, 248, 0.05); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;">
                      <div style="width: 48px; height: 48px; border-radius: 50%; background: rgba(56, 189, 248, 0.1); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; box-shadow: 0 0 15px rgba(56, 189, 248, 0.2);">
                          &#128202;
                      </div>
                      <span style="color: #38bdf8; font-weight: 700; font-size: 0.9rem; letter-spacing: 1px; text-transform: uppercase;">Supervisores</span>
                  </div>

                  <div id="btnSelectVendedores" class="lobby-card" style="flex: 1; min-width: 150px; background: transparent; border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; padding: 2rem 1rem; cursor: pointer; transition: 0.3s; box-shadow: inset 0 0 20px rgba(16, 185, 129, 0.05); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;">
                      <div style="width: 48px; height: 48px; border-radius: 50%; background: rgba(16, 185, 129, 0.1); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);">
                          &#129489;&#8205;&#128188;
                      </div>
                      <span style="color: #10b981; font-weight: 700; font-size: 0.9rem; letter-spacing: 1px; text-transform: uppercase;">Vendedores</span>
                  </div>
              </div>
          </div>
      </div>
      <!-- MODAL DE BIENVENIDA OBLIGATORIO -->"""

html = re.sub(regex, replacement, html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)

