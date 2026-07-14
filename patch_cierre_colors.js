const fs = require('fs');

// The 3-color logic for cierre %:
// >= 30% => green (#10b981)
// 20-30% => yellow (#eab308)
// < 20%  => red (#ef4444)

// For live_historico.js - fix the pill-style badge cell
let lh = fs.readFileSync('live_historico.js', 'utf8');

// The old cell
const oldCierre = `<td style="color: #10b981;">\${r.cierre.toFixed(1)}%</td>`;
const newCierre = `<td>\${(() => {
                const c = r.cierre;
                const color = c >= 30 ? '#10b981' : c >= 20 ? '#eab308' : '#ef4444';
                const bg = c >= 30 ? 'rgba(16,185,129,0.12)' : c >= 20 ? 'rgba(234,179,8,0.12)' : 'rgba(239,68,68,0.12)';
                return \`<span style="background:\${bg};color:\${color};padding:3px 10px;border-radius:12px;font-weight:700;font-size:0.88rem;border:1px solid \${color}40;">\${c.toFixed(1)}%</span>\`;
              })()}</td>`;

lh = lh.replace(oldCierre, newCierre);
fs.writeFileSync('live_historico.js', lh, 'utf8');
console.log('Patched live_historico.js cierre colors');

// For historico_v2.js - find and fix the same
let hv2 = fs.readFileSync('historico_v2.js', 'utf8');

// Search for cierre cell pattern in hv2 (it uses the same live_historico module)
const oldCierre2 = `<td style="color: #10b981;">\${r.cierre.toFixed(1)}%</td>`;
if (hv2.includes(oldCierre2)) {
    hv2 = hv2.replace(oldCierre2, newCierre);
    console.log('Also patched historico_v2.js cierre colors');
} else {
    console.log('historico_v2.js did not have the old pattern - no change needed');
}
fs.writeFileSync('historico_v2.js', hv2, 'utf8');
