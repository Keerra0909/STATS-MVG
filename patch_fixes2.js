const fs = require('fs');

// ── Fix 1: cierre 3-color logic in live_historico.js ──
let lh = fs.readFileSync('live_historico.js', 'utf8');

// Per-row cierre cell (always green before)
const oldRowCierre = `<td style="color: #10b981;">\${r.cierre.toFixed(1)}%</td>`;
const newRowCierre = `<td>\${(() => { const c=r.cierre; const col=c>=30?'#10b981':c>=20?'#eab308':'#ef4444'; const bg=c>=30?'rgba(16,185,129,0.12)':c>=20?'rgba(234,179,8,0.12)':'rgba(239,68,68,0.12)'; return '<span style="background:'+bg+';color:'+col+';padding:3px 10px;border-radius:12px;font-weight:700;font-size:0.88rem;border:1px solid '+col+'40;">'+c.toFixed(1)+'%</span>'; })()}</td>`;

// TOTALES cierre cell
const oldTotalCierre = `<td style="color: #10b981; font-weight: 800;">\${tCierre}%</td>`;
const newTotalCierre = `<td style="font-weight:800;">\${(() => { const c=parseFloat(tCierre); const col=c>=30?'#10b981':c>=20?'#eab308':'#ef4444'; const bg=c>=30?'rgba(16,185,129,0.12)':c>=20?'rgba(234,179,8,0.12)':'rgba(239,68,68,0.12)'; return '<span style="background:'+bg+';color:'+col+';padding:3px 10px;border-radius:12px;font-weight:700;font-size:0.88rem;border:1px solid '+col+'40;">'+tCierre+'%</span>'; })()}</td>`;

if (lh.includes(oldRowCierre)) {
    lh = lh.replace(oldRowCierre, newRowCierre);
    console.log('✓ Fixed per-row cierre cell');
} else {
    console.log('✗ Per-row cierre cell not found - already patched or changed');
}

if (lh.includes(oldTotalCierre)) {
    lh = lh.replace(oldTotalCierre, newTotalCierre);
    console.log('✓ Fixed TOTALES cierre cell');
} else {
    console.log('✗ TOTALES cierre cell not found - already patched or changed');
}

fs.writeFileSync('live_historico.js', lh, 'utf8');

// ── Fix 2: SUNRISE button color - change to warm orange/amber in CSS ──
['style-crm-v2.css', 'style-crm.css'].forEach(file => {
    let css = fs.readFileSync(file, 'utf8');
    
    // Change SUNRISE from white-ish to warm amber/orange
    css = css.replace(
        /#lobbyFilters .filter-btn\[data-lobby="SUNRISE"\] \{\s*color: #f8fafc !important; background: rgba\(255,255,255,0\.07\) !important; border: 1\.5px solid rgba\(255,255,255,0\.3\) !important;\s*\}/,
        `#lobbyFilters .filter-btn[data-lobby="SUNRISE"] {\n    color: #fb923c !important; background: rgba(251,146,60,0.1) !important; border: 1.5px solid rgba(251,146,60,0.45) !important;\n}`
    );
    css = css.replace(
        /#lobbyFilters .filter-btn\[data-lobby="SUNRISE"\]\.active \{\s*background: linear-gradient\(135deg,#94a3b8,#f1f5f9\) !important; color: #0f172a !important;\s*border-color: #f1f5f9 !important; box-shadow: 0 0 18px rgba\(241,245,249,0\.5\)[^}]+\}/,
        `#lobbyFilters .filter-btn[data-lobby="SUNRISE"].active {\n    background: linear-gradient(135deg,#ea580c,#fb923c) !important; color: #fff !important;\n    border-color: #fb923c !important; box-shadow: 0 0 18px rgba(251,146,60,0.65), 0 4px 14px rgba(0,0,0,0.35) !important; transform: scale(1.06) translateY(-1px);\n}`
    );
    
    fs.writeFileSync(file, css, 'utf8');
    console.log('✓ Fixed SUNRISE color in ' + file);
});
