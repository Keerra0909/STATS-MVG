import re

with open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1

for i, line in enumerate(lines):
    if 'id="welcomeModal"' in line:
        start_idx = i
    if 'MODAL SUPERVISOR DE CONFIRMACION' in line or 'MODAL DE SELECCION DE PANEL' in line:
        if i > start_idx and start_idx != -1:
            end_idx = i - 1
            break

# In case the marker isn't found, search for closing div roughly
if end_idx == -1 and start_idx != -1:
    div_count = 0
    for i in range(start_idx, len(lines)):
        div_count += lines[i].count('<div')
        div_count -= lines[i].count('</div')
        if div_count == 0:
            end_idx = i
            break

if start_idx != -1 and end_idx != -1:
    new_html = """      <!-- MODAL DE BIENVENIDA OBLIGATORIO -->
      <div id="welcomeModal" class="modal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; justify-content: center; align-items: center; background: rgba(0, 0, 0, 0.95); z-index: 9999;">
          <div class="modal-content glass-panel" style="max-width: 800px; width: 95%; max-height: 90vh; overflow-y: auto; text-align: center; padding: 2rem; background: #0c1120; border: 1px solid var(--border-color); border-radius: 16px; position: relative; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);">
              
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 1rem; margin-bottom: 2rem;">
                  <h2 style="font-size: 1.4rem; color: #EFEFEF; margin: 0; font-family: 'Sora', sans-serif;">¿En qué lobby vas a operar hoy?</h2>
                  <button id="btnCancelLobby" style="background: transparent; border: none; color: #9CA3AF; font-size: 1.5rem; cursor: pointer;">&times;</button>
              </div>
              
              <div style="display: flex; flex-direction: row; flex-wrap: wrap; gap: 1.5rem; justify-content: center;">
                  
                  <!-- NIZUC -->
                  <button class="btn-lobby-select lobby-card-modern lobby-card-nizuc" data-lobby="NIZUC">
                      <div class="icon-circle icon-nizuc">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      </div>
                      <span class="lobby-card-text text-nizuc">NIZUC</span>
                  </button>

                  <!-- SUNRISE -->
                  <button class="btn-lobby-select lobby-card-modern lobby-card-sunrise" data-lobby="SUNRISE">
                      <div class="icon-circle icon-sunrise">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      </div>
                      <span class="lobby-card-text text-sunrise">SUNRISE</span>
                  </button>

                  <!-- THE GRAND -->
                  <button class="btn-lobby-select lobby-card-modern lobby-card-grand" data-lobby="THE GRAND">
                      <div class="icon-circle icon-grand">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      </div>
                      <span class="lobby-card-text text-grand">THE GRAND</span>
                  </button>

              </div>
              
              <div style="margin-top: 2rem; display: flex; flex-direction: column; gap: 1rem; display: none;">
                  <button id="btnAdminPanelWelcome" class="btn btn-secondary" style="display:none; padding: 1rem; border-color: #4b5563; color: var(--text-main);"> Ir a Paneles</button>
              </div>
          </div>
      </div>\n"""
    
    final_lines = lines[:start_idx] + [new_html] + lines[end_idx+1:]
    with open('index.html', 'w', encoding='utf-8') as f:
        f.writelines(final_lines)
    print("SUCCESS: index.html modified.")
else:
    print(f"FAILED: Could not find markers. start={start_idx}, end={end_idx}")


# Update CSS
css_additions = """
/* LOBBY MODAL REDESIGN */
.lobby-card-modern {
    flex: 1;
    min-width: 200px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 1px solid rgba(255,255,255,0.05);
    border-radius: 20px;
    padding: 3rem 1.5rem;
    transition: 0.3s all ease;
    cursor: pointer;
    gap: 1.5rem;
}
.lobby-card-modern:hover {
    transform: translateY(-5px);
    background: rgba(255,255,255,0.02);
}

.icon-circle {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: 0.3s;
}

.lobby-card-text {
    font-family: 'Sora', sans-serif;
    font-weight: 800;
    font-size: 1.2rem;
    letter-spacing: 1px;
}

/* NIZUC - Blue */
.lobby-card-nizuc { border-color: rgba(56, 189, 248, 0.3); }
.lobby-card-nizuc:hover { box-shadow: 0 0 30px rgba(56, 189, 248, 0.1); border-color: #38bdf8; }
.icon-nizuc { background: rgba(56, 189, 248, 0.05); color: #38bdf8; box-shadow: 0 0 20px rgba(56, 189, 248, 0.2); }
.text-nizuc { color: #38bdf8; }

/* SUNRISE - Red/Pink */
.lobby-card-sunrise { border-color: rgba(251, 113, 133, 0.3); }
.lobby-card-sunrise:hover { box-shadow: 0 0 30px rgba(251, 113, 133, 0.1); border-color: #fb7185; }
.icon-sunrise { background: rgba(251, 113, 133, 0.05); color: #fb7185; box-shadow: 0 0 20px rgba(251, 113, 133, 0.2); }
.text-sunrise { color: #fb7185; }

/* THE GRAND - Yellow/Orange */
.lobby-card-grand { border-color: rgba(251, 191, 36, 0.3); }
.lobby-card-grand:hover { box-shadow: 0 0 30px rgba(251, 191, 36, 0.1); border-color: #fbbf24; }
.icon-grand { background: rgba(251, 191, 36, 0.05); color: #fbbf24; box-shadow: 0 0 20px rgba(251, 191, 36, 0.2); }
.text-grand { color: #fbbf24; }
"""

with open('style-crm.css', 'r', encoding='utf-8') as f:
    css_content = f.read()

if "LOBBY MODAL REDESIGN" not in css_content:
    with open('style-crm.css', 'a', encoding='utf-8') as f:
        f.write(css_additions)
    print("SUCCESS: style-crm.css modified.")
