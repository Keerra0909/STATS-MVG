import re

# 1. Update style-crm.css
css_code = """
/* ====================================================
   DASHBOARD OUTLINE PREMIUM UI
==================================================== */
.btn-outline-cyan { background: #0c1120 !important; border: 1px solid #06b6d4 !important; color: #06b6d4 !important; transition: 0.2s; }
.btn-outline-cyan:hover { background: rgba(6,182,212,0.1) !important; box-shadow: 0 0 10px rgba(6,182,212,0.3); }

.btn-outline-yellow { background: #0c1120 !important; border: 1px solid #f59e0b !important; color: #f59e0b !important; transition: 0.2s; }
.btn-outline-yellow:hover { background: rgba(245,158,11,0.1) !important; box-shadow: 0 0 10px rgba(245,158,11,0.3); }

.btn-outline-purple { background: #0c1120 !important; border: 1px solid #8b5cf6 !important; color: #8b5cf6 !important; transition: 0.2s; }
.btn-outline-purple:hover { background: rgba(139,92,246,0.1) !important; box-shadow: 0 0 10px rgba(139,92,246,0.3); }

.btn-outline-red { background: #0c1120 !important; border: 1px solid #ef4444 !important; color: #ef4444 !important; transition: 0.2s; }
.btn-outline-red:hover { background: rgba(239,68,68,0.1) !important; box-shadow: 0 0 10px rgba(239,68,68,0.3); }

.btn-outline-orange { background: #0c1120 !important; border: 1px solid #f97316 !important; color: #f97316 !important; transition: 0.2s; }
.btn-outline-orange:hover { background: rgba(249,115,22,0.1) !important; box-shadow: 0 0 10px rgba(249,115,22,0.3); }

.btn-outline-blue { background: #0c1120 !important; border: 1px solid #3b82f6 !important; color: #3b82f6 !important; transition: 0.2s; }
.btn-outline-blue:hover { background: rgba(59,130,246,0.1) !important; box-shadow: 0 0 10px rgba(59,130,246,0.3); }

.btn-solid-red { background: #fb7185 !important; border: none !important; color: white !important; transition: 0.2s; }
.btn-solid-red:hover { background: #f43f5e !important; box-shadow: 0 0 10px rgba(251,113,133,0.4); }

.header-lobby-pill {
    background: #0c1120 !important;
    border: 1px solid #f59e0b !important;
    border-radius: 20px !important;
    padding: 0.3rem 0.8rem !important;
    color: #f59e0b !important;
    font-weight: bold;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 0 10px rgba(245, 158, 11, 0.2);
    cursor: pointer;
}

.wifi-indicator {
    color: #10b981;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-weight: bold;
    margin-left: 10px;
}

.stat-card-top {
    background: #0c1120 !important;
    border: 1px solid rgba(255,255,255,0.05) !important;
    border-radius: 16px !important;
    padding: 1.5rem !important;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 140px;
    flex: 1;
}
.stat-title { color: #9CA3AF; font-size: 0.75rem; font-weight: bold; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 1px; }
.stat-val { font-size: 2.2rem; font-weight: 900; line-height: 1; }
.stat-val-yellow { color: #fbbf24; }
.stat-val-cyan { color: #22d3ee; }
.stat-val-red { color: #fb7185; }
.stat-val-green { color: #34d399; }
.stat-val-purple { color: #a78bfa; }

.summary-card {
    background: #0c1120 !important;
    border: 1px solid rgba(255,255,255,0.05) !important;
    border-radius: 16px !important;
    padding: 1.5rem !important;
    position: relative;
}
.summary-title { font-size: 1.1rem; font-weight: bold; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 8px; text-transform: uppercase; }
.summary-badge {
    position: absolute; top: 1.2rem; right: 1.2rem;
    border-radius: 50%; width: 32px; height: 32px;
    display: flex; align-items: center; justify-content: center;
    font-weight: bold; font-size: 0.9rem;
    background: #0c1120;
}
.badge-cyan { border: 1px solid #22d3ee; color: #22d3ee; box-shadow: 0 0 10px rgba(34,211,238,0.2); }
.badge-purple { border: 1px solid #a78bfa; color: #a78bfa; box-shadow: 0 0 10px rgba(167,139,250,0.2); }
.badge-red { border: 1px solid #fb7185; color: #fb7185; box-shadow: 0 0 10px rgba(251,113,133,0.2); }
.badge-yellow { border: 1px solid #fbbf24; color: #fbbf24; box-shadow: 0 0 10px rgba(251,191,36,0.2); }
"""
with open('style-crm.css', 'r', encoding='utf-8') as f:
    css_content = f.read()
if "DASHBOARD OUTLINE PREMIUM UI" not in css_content:
    with open('style-crm.css', 'a', encoding='utf-8') as f:
        f.write(css_code)

# 2. Update index.html
with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace lobby display area
html = re.sub(
    r'<span id="lobbyBadge"[^>]*>.*?</span>',
    r'<span id="lobbyBadge"></span><span class="wifi-indicator"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"></path><path d="M1.42 9a16 16 0 0 1 21.16 0"></path><path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path><line x1="12" y1="20" x2="12.01" y2="20"></line></svg> En línea</span>',
    html, flags=re.DOTALL
)

# Replace top buttons
html = html.replace(
    '<button id="btnAdminPanel" class="btn btn-secondary" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.7rem;">&#128194; Paneles</button>',
    '<button id="btnAdminPanel" class="btn btn-outline-yellow" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;">&#128194; Paneles</button>'
)
html = html.replace(
    '<button id="btnGuardarProgreso" class="btn btn-primary" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.7rem;">Guardar</button>',
    '<button id="btnGuardarProgreso" class="btn btn-outline-cyan" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;"><svg width="14" height="14" style="margin-right:5px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>Guardar</button>'
)
html = html.replace(
    '<button id="btnNewDay" class="btn btn-danger" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.7rem;">Finalizar D&#xED;a</button>',
    '<button id="btnNewDay" class="btn btn-solid-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;"><svg width="14" height="14" style="margin-right:5px;vertical-align:middle;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line><path d="M9 16l2 2 4-4"></path></svg>Finalizar D&#xED;a</button>'
)
html = html.replace(
    '<button id="btnLogout" class="btn btn-danger" style="border-radius: 6px; font-size: 0.8rem; padding: 0.3rem 0.7rem;">&#128682; Salir</button>',
    '<button id="btnLogout" class="btn btn-outline-red" style="border-radius: 6px; font-size: 0.8rem; padding: 0.4rem 0.8rem;">&#128682; Salir</button>'
)
html = html.replace(
    '<button id="btnSupervisorBell" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; position: relative;">',
    '<button id="btnSupervisorBell" style="background: none; border: 1px solid #fbbf24; border-radius: 50%; width: 35px; height: 35px; display:flex; align-items:center; justify-content:center; color: #fbbf24; cursor: pointer; position: relative; box-shadow: 0 0 10px rgba(251,191,36,0.2);">'
)

# Replace action buttons
html = html.replace(
    '<button id="btnOpenLinkModal" class="btn-action btn-link">&#x1F517; Agregar Venta Link</button>',
    '<button id="btnOpenLinkModal" class="btn-action btn-outline-cyan" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F517; Venta Link</button>'
)
html = html.replace(
    '<button id="btnOpenReportModal" class="btn-action btn-report">&#x1F6A9; Reportar Habitaci&#xF3;n</button>',
    '<button id="btnOpenReportModal" class="btn-action btn-outline-yellow" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F6A9; Reportar</button>'
)
html = html.replace(
    '<button id="btnOpenDiamanteModal" class="btn-action" style="background-color: #9333ea; color: var(--text-main); border: none;">&#x1F48E; Diamantes</button>',
    '<button id="btnOpenDiamanteModal" class="btn-action btn-outline-purple" style="border-radius: 8px; padding: 0.6rem 1.2rem; font-weight: bold;">&#x1F48E; Diamante</button>'
)

# Replace Top Stats
top_stats_old = r'<div style="background: var\(--bg-elevated\); border-radius: 12px; padding: 1\.5rem; border: 1px solid var\(--border-color\); display: flex; justify-content: space-around; text-align: center;">\s*<div>\s*<div style="color: var\(--text-muted\); font-size: 0\.8rem; font-weight: bold; margin-bottom: 0\.5rem;">PAREJAS AFECTAS</div>\s*<div id="export-afectas" style="color: var\(--text-main\); font-size: 1\.5rem; font-weight: bold;">0</div>\s*</div>.*?</div>'
top_stats_new = """<div style="display: flex; gap: 1rem; justify-content: space-between; flex-wrap: wrap;">
                      <div class="stat-card-top">
                          <div class="stat-title">PAREJAS AFECTAS</div>
                          <div id="export-afectas" class="stat-val stat-val-yellow">0</div>
                      </div>
                      <div class="stat-card-top">
                          <div class="stat-title">CONTACTADAS</div>
                          <div id="export-contactadas" class="stat-val stat-val-cyan">0</div>
                      </div>
                      <div class="stat-card-top">
                          <div class="stat-title">NO CONTABLES</div>
                          <div id="export-nocontables" class="stat-val stat-val-red">0</div>
                      </div>
                      <div class="stat-card-top">
                          <div class="stat-title">VENTAS</div>
                          <div id="export-ventas" class="stat-val stat-val-green">0</div>
                      </div>
                      <div class="stat-card-top">
                          <div class="stat-title">% CIERRE</div>
                          <div id="export-cierre" class="stat-val stat-val-purple">0.0%</div>
                      </div>
                  </div>"""
html = re.sub(top_stats_old, top_stats_new, html, flags=re.DOTALL)

# Replace Bottom Stats
html = html.replace(
    '<div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color);">\n                    <h3 style="color: var(--text-main); margin-top: 0; text-align: center; font-size: 1.3rem;">VENTAS / STATS</h3>',
    '<div class="summary-card">\n                    <h3 class="summary-title" style="color: var(--text-main);">VENTAS / STATS</h3><div id="badge-stats" class="summary-badge badge-purple">0</div>'
)
html = html.replace(
    '<div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color);">\n                    <h3 style="color: var(--primary); text-align: center; margin-bottom: 1rem;">&#128221; REPORTADAS</h3>',
    '<div class="summary-card">\n                    <h3 class="summary-title" style="color: var(--text-main);">&#x1F6A9; REPORTADAS</h3><div id="badge-reportadas" class="summary-badge badge-yellow">0</div>'
)

# Add badges to the existing divs created via JS inside the tables
# Wait, in index.html there's also NO CONTABLES, VENTAS DETALLE, DIAMANTES missing from this static HTML?
# Oh, Ventas Detalle is inside the DOM, let's find it.

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)


# 3. Update auth.js
with open('auth.js', 'r', encoding='utf-8') as f:
    auth_js = f.read()

auth_js_new = """        badge.innerHTML = `<span class="header-lobby-pill"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> ${lobby} <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg></span>`;
        if (lobby === 'NIZUC') {
            badge.querySelector('.header-lobby-pill').style.borderColor = '#38bdf8';
            badge.querySelector('.header-lobby-pill').style.color = '#38bdf8';
            badge.querySelector('.header-lobby-pill').style.boxShadow = '0 0 10px rgba(56,189,248,0.2)';
        } else if (lobby === 'SUNRISE') {
            badge.querySelector('.header-lobby-pill').style.borderColor = '#fb7185';
            badge.querySelector('.header-lobby-pill').style.color = '#fb7185';
            badge.querySelector('.header-lobby-pill').style.boxShadow = '0 0 10px rgba(251,113,133,0.2)';
        } else if (lobby === 'THE GRAND') {
            badge.querySelector('.header-lobby-pill').style.borderColor = '#fbbf24';
            badge.querySelector('.header-lobby-pill').style.color = '#fbbf24';
            badge.querySelector('.header-lobby-pill').style.boxShadow = '0 0 10px rgba(251,191,36,0.2)';
        }"""

auth_js = re.sub(r"badge\.innerHTML = `<span>.*?if \(lobby === 'THE GRAND'\) badge\.style\.background = '#ec4899';", auth_js_new, auth_js, flags=re.DOTALL)

with open('auth.js', 'w', encoding='utf-8') as f:
    f.write(auth_js)


# 4. Update generator.js or app.ts for Ventas Detalle, No contables, Diamantes cards if they exist dynamically
with open('app.ts', 'r', encoding='utf-8') as f:
    app_ts = f.read()

app_ts = app_ts.replace(
    """<div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color); height: 100%;">
                    <h3 style="color: var(--primary); margin-top: 0; text-align: center;">VENTAS DETALLE</h3>""",
    """<div class="summary-card" style="height: 100%;">
                    <h3 class="summary-title" style="color: var(--text-main);">VENTAS DETALLE</h3><div id="badge-ventas" class="summary-badge badge-cyan">0</div>"""
)
app_ts = app_ts.replace(
    """<div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color); height: 100%;">
                    <h3 style="color: #ef4444; margin-top: 0; text-align: center;">&#x26A0;&#xFE0F; NO CONTABLES</h3>""",
    """<div class="summary-card" style="height: 100%;">
                    <h3 class="summary-title" style="color: var(--text-main);">&#x26A0;&#xFE0F; NO CONTABLES</h3><div id="badge-nocontables" class="summary-badge badge-red">0</div>"""
)
app_ts = app_ts.replace(
    """<div style="background: var(--bg-elevated); border-radius: 12px; padding: 1.5rem; border: 1px solid var(--border-color); height: 100%;">
                    <h3 style="color: #9333ea; margin-top: 0; text-align: center;">&#x1F48E; DIAMANTES</h3>""",
    """<div class="summary-card" style="height: 100%;">
                    <h3 class="summary-title" style="color: var(--text-main);">&#x1F48E; DIAMANTES</h3><div id="badge-diamantes" class="summary-badge badge-cyan">0</div>"""
)

# Fix Quote of the Day style in index.html or app.ts
app_ts = app_ts.replace(
    """<div style="color: var(--text-main); font-size: 1.1rem; font-weight: bold; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 8px;">""",
    """<div style="color: #fbbf24; font-size: 1.1rem; font-weight: bold; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 8px;">"""
)

with open('app.ts', 'w', encoding='utf-8') as f:
    f.write(app_ts)

print("SUCCESS: Dashboard UI patched.")
