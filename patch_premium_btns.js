const fs = require('fs');

const premiumCSS = `
/* ============================================================
   PREMIUM FILTER BUTTONS - Lobby & View filters
   ============================================================ */

/* Base style - all filter buttons */
.filter-btn {
    transition: all 0.25s ease;
    letter-spacing: 0.5px;
    font-size: 0.85rem !important;
    padding: 0.55rem 1.1rem !important;
    border-radius: 20px !important;
    font-weight: 700 !important;
    cursor: pointer;
    position: relative;
    overflow: hidden;
}
.filter-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: rgba(255,255,255,0.07);
    opacity: 0;
    transition: opacity 0.2s;
}
.filter-btn:hover::before { opacity: 1; }
.filter-btn:hover { transform: translateY(-1px); }

/* ── Lobby Buttons (TODOS / NIZUC / SUNRISE / THE GRAND) ── */
#lobbyFilters .filter-btn[data-lobby="ALL"] {
    color: #818cf8 !important;
    background: rgba(99,102,241,0.08) !important;
    border: 1.5px solid rgba(99,102,241,0.5) !important;
}
#lobbyFilters .filter-btn[data-lobby="NIZUC"] {
    color: #38bdf8 !important;
    background: rgba(56,189,248,0.08) !important;
    border: 1.5px solid rgba(56,189,248,0.5) !important;
}
#lobbyFilters .filter-btn[data-lobby="SUNRISE"] {
    color: #f8fafc !important;
    background: rgba(255,255,255,0.06) !important;
    border: 1.5px solid rgba(255,255,255,0.35) !important;
}
#lobbyFilters .filter-btn[data-lobby="THE GRAND"] {
    color: #f472b6 !important;
    background: rgba(236,72,153,0.08) !important;
    border: 1.5px solid rgba(236,72,153,0.5) !important;
}

/* Active lobby buttons - gradient fill + glow */
#lobbyFilters .filter-btn[data-lobby="ALL"].active {
    background: linear-gradient(135deg, #4f46e5, #6366f1) !important;
    color: #fff !important;
    border-color: #6366f1 !important;
    box-shadow: 0 0 16px rgba(99,102,241,0.6), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}
#lobbyFilters .filter-btn[data-lobby="NIZUC"].active {
    background: linear-gradient(135deg, #0284c7, #38bdf8) !important;
    color: #fff !important;
    border-color: #38bdf8 !important;
    box-shadow: 0 0 16px rgba(56,189,248,0.6), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}
#lobbyFilters .filter-btn[data-lobby="SUNRISE"].active {
    background: linear-gradient(135deg, #94a3b8, #f1f5f9) !important;
    color: #0f172a !important;
    border-color: #f1f5f9 !important;
    box-shadow: 0 0 16px rgba(241,245,249,0.5), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}
#lobbyFilters .filter-btn[data-lobby="THE GRAND"].active {
    background: linear-gradient(135deg, #be185d, #ec4899) !important;
    color: #fff !important;
    border-color: #ec4899 !important;
    box-shadow: 0 0 16px rgba(236,72,153,0.6), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}

/* ── View Sub-filter Buttons (POR VENDEDORES / AGENCIAS / LOBBIES) ── */
#viewFilters .filter-btn[data-view="vendedores"] {
    color: #34d399 !important;
    background: rgba(52,211,153,0.08) !important;
    border: 1.5px solid rgba(52,211,153,0.5) !important;
}
#viewFilters .filter-btn[data-view="agencias"] {
    color: #fbbf24 !important;
    background: rgba(251,191,36,0.08) !important;
    border: 1.5px solid rgba(251,191,36,0.5) !important;
}
#viewFilters .filter-btn[data-view="lobbies"] {
    color: #c084fc !important;
    background: rgba(192,132,252,0.08) !important;
    border: 1.5px solid rgba(192,132,252,0.5) !important;
}

/* Active view buttons - gradient fill + glow */
#viewFilters .filter-btn[data-view="vendedores"].active {
    background: linear-gradient(135deg, #059669, #34d399) !important;
    color: #fff !important;
    border-color: #34d399 !important;
    box-shadow: 0 0 16px rgba(52,211,153,0.55), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}
#viewFilters .filter-btn[data-view="agencias"].active {
    background: linear-gradient(135deg, #d97706, #fbbf24) !important;
    color: #0f172a !important;
    border-color: #fbbf24 !important;
    box-shadow: 0 0 16px rgba(251,191,36,0.55), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}
#viewFilters .filter-btn[data-view="lobbies"].active {
    background: linear-gradient(135deg, #9333ea, #c084fc) !important;
    color: #fff !important;
    border-color: #c084fc !important;
    box-shadow: 0 0 16px rgba(192,132,252,0.55), 0 4px 12px rgba(0,0,0,0.3) !important;
    transform: scale(1.06) translateY(-1px);
}
`;

function applyPremiumCSS(file) {
    let content = fs.readFileSync(file, 'utf8');

    // Remove old filter-btn blocks (replace the section from .filter-btn to the end of viewFilters)
    const regexOldBlock = /\/\* .*?filter-btn.*?\*\/.[\s\S]*?#viewFilters[\s\S]*?\.active\s*\{[^}]*\}\s*/g;
    
    // Simpler: just replace the specific old rules we set last time
    const oldBase = `.filter-btn {
    transition: all 0.2s ease;
}
.filter-btn.active {
    transform: scale(1.05);
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}
/* Lobby buttons: fill with their own color when active */
#lobbyFilters .filter-btn[data-lobby="ALL"].active    { background: var(--primary) !important; color: #fff !important; border-color: var(--primary) !important; }
#lobbyFilters .filter-btn[data-lobby="NIZUC"].active  { background: #38bdf8 !important; color: #000 !important; border-color: #38bdf8 !important; }
#lobbyFilters .filter-btn[data-lobby="SUNRISE"].active { background: #e2e8f0 !important; color: #000 !important; border-color: #e2e8f0 !important; }
#lobbyFilters .filter-btn[data-lobby="THE GRAND"].active { background: #ec4899 !important; color: #fff !important; border-color: #ec4899 !important; }`;

    content = content.replace(oldBase, premiumCSS);
    
    // Also remove and replace the old viewFilters block
    const oldView1 = `/* ★★ View sub-filter buttons (POR VENDEDORES / AGENCIAS / LOBBIES) each gets its own color ★★ */
#viewFilters .filter-btn[data-view="vendedores"] { color: #34d399 !important; background: transparent !important; border: 1px solid #34d399 !important; }
#viewFilters .filter-btn[data-view="agencias"]   { color: #f59e0b !important; background: transparent !important; border: 1px solid #f59e0b !important; }
#viewFilters .filter-btn[data-view="lobbies"]    { color: #a78bfa !important; background: transparent !important; border: 1px solid #a78bfa !important; }
#viewFilters .filter-btn[data-view="vendedores"].active { background: #34d399 !important; color: #000 !important; }
#viewFilters .filter-btn[data-view="agencias"].active   { background: #f59e0b !important; color: #000 !important; }
#viewFilters .filter-btn[data-view="lobbies"].active    { background: #a78bfa !important; color: #000 !important; }`;

    const oldView2 = `/* ★★ View sub-filter buttons (POR VENDEDORES / AGENCIAS / LOBBIES) each gets its own color ★★ */
#viewFilters .filter-btn[data-view="vendedores"] { color: #34d399 !important; background: transparent !important; border: 1px solid #34d399 !important; }
#viewFilters .filter-btn[data-view="agencias"]   { color: #f59e0b !important; background: transparent !important; border: 1px solid #f59e0b !important; }
#viewFilters .filter-btn[data-view="lobbies"]    { color: #a78bfa !important; background: transparent !important; border: 1px solid #a78bfa !important; }
#viewFilters .filter-btn[data-view="vendedores"].active { background: #34d399 !important; color: #000 !important; }
#viewFilters .filter-btn[data-view="agencias"].active   { background: #f59e0b !important; color: #000 !important; }
#viewFilters .filter-btn[data-view="lobbies"].active    { background: #a78bfa !important; color: #000 !important; }`;

    content = content.replace(oldView1, '');
    content = content.replace(oldView2, '');

    fs.writeFileSync(file, content, 'utf8');
    console.log('Premium CSS applied to ' + file);
}

applyPremiumCSS('style-crm-v2.css');
applyPremiumCSS('style-crm.css');
