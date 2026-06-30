const fs = require("fs");
let c = fs.readFileSync("generator.js", "utf8");

// Remove blue highlights
let oldBlue = `
                let clickAction = isReadonly ? '' : \`onclick="editCell('\${w.name}', '\${d}')" style="cursor:pointer;"\`;
                
                let isRequestVisible = w.isRequest && !isReadonly;
                let bgColor = isRequestVisible ? 'rgba(56, 189, 248, 0.2) !important' : 'rgba(255,255,255,0.05)';
                let borderColor = isRequestVisible ? '#38bdf8 !important' : 'rgba(255,255,255,0.1)';
                let textColor = isRequestVisible ? '#38bdf8 !important' : 'inherit';
                let fontWeight = isRequestVisible ? 'bold !important' : 'normal';
`;
let newBlue = `
                let clickAction = isReadonly ? '' : \`onclick="editCell('\${w.name}', '\${d}')" style="cursor:pointer;"\`;
                
                let bgColor = 'rgba(255,255,255,0.05)';
                let borderColor = 'rgba(255,255,255,0.1)';
                let textColor = 'inherit';
                let fontWeight = 'normal';
`;
c = c.replace(oldBlue.trim(), newBlue.trim());

// Remove bottom stats
let startMarker = "// Lista debug de todos los vendedores incluidos para confirmacin visual";
let endMarker = "html += `</tbody></table></div>`;";

let idxStart = c.indexOf(startMarker);
let idxEnd = c.lastIndexOf(endMarker);

if (idxStart !== -1 && idxEnd !== -1 && idxEnd > idxStart) {
    c = c.substring(0, idxStart) + c.substring(idxEnd + endMarker.length);
}

fs.writeFileSync("generator.js", c);
