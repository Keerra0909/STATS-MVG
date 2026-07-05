import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

regex = r'<div class="stats-card horizontal-stats">.*?</div>\s*</section>'

replacement = """<div style="display: flex; gap: 1rem; justify-content: space-between; flex-wrap: wrap; margin-bottom: 1.5rem;">
                  <div class="stat-card-top">
                      <div class="stat-title">PAREJAS AFECTAS</div>
                      <input type="number" id="inputAfectas" class="stat-val stat-val-yellow" value="0" min="0" style="background:transparent; border:none; width:100%; text-align:center; padding:0; outline:none; font-family:'Sora', sans-serif;">
                  </div>
                  <div class="stat-card-top">
                      <div class="stat-title">CONTACTADAS</div>
                      <div id="statContactadas" class="stat-val stat-val-cyan">0</div>
                  </div>
                  <div class="stat-card-top">
                      <div class="stat-title">NO CONTABLES</div>
                      <div id="statNoContables" class="stat-val stat-val-red">0</div>
                  </div>
                  <div class="stat-card-top">
                      <div class="stat-title">VENTAS</div>
                      <div id="statVentas" class="stat-val stat-val-green">0</div>
                  </div>
                  <div class="stat-card-top">
                      <div class="stat-title">% CIERRE</div>
                      <div id="statCierre" class="stat-val stat-val-purple">0.00%</div>
                  </div>
              </div>
          </section>"""

html = re.sub(regex, replacement, html, flags=re.DOTALL)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
