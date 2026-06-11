const fs = require('fs');
const jsdom = require("jsdom");
const { JSDOM } = jsdom;

const dom = new JSDOM(`
<!DOCTYPE html>
<html>
<body>
  <table><tbody id="mainTableBody">
    <tr>
      <td class="row-index">1</td>
      <td><input class="input-name" value="Pepe"></td>
      <td class="room-inputs-container"><input class="input-room" value="101"></td>
    </tr>
    <tr>
      <td class="row-index">2</td>
      <td><input class="input-name" value="Juan"></td>
      <td class="room-inputs-container"><input class="input-room" value="101"></td>
    </tr>
  </tbody></table>
</body>
</html>
`);

global.document = dom.window.document;
global.window = dom.window;

// Mock mainData
global.mainData = [
  { name: 'Pepe', rooms: ['101'] },
  { name: 'Juan', rooms: ['101'] }
];

// Extracted logic from app.js
const mainTbody = document.getElementById('mainTableBody');
const lobbyMap = {};
const agencyMap = {};

    const roomLocations = {}; // room -> array of {rowIdx, inputIndex}
    mainData.forEach((row, idx) => {
        if (row.rooms && row.rooms.length > 0) {
            row.rooms.forEach((r, rIdx) => {
                const val = r !== undefined && r !== null ? String(r).trim() : '';
                if (val) {
                    if (!roomLocations[val]) roomLocations[val] = [];
                    roomLocations[val].push({ row: idx + 1, pos: rIdx });
                }
            });
        }
    });

    console.log(roomLocations);

    mainData.forEach((row, idx) => {
        const tr = mainTbody.children[idx];
        const roomInputs = tr.querySelectorAll('.input-room');

        roomInputs.forEach(inp => {
            const val = inp.value.trim();
            if (val && roomLocations[val] && roomLocations[val].length > 1) {
                inp.classList.add('duplicate-room');
                inp.style.backgroundColor = '#fca5a5';
                
                const otherInstances = roomLocations[val].filter(loc => loc.row !== (idx + 1));
                const otherRowsStr = otherInstances.map(loc => loc.row).join(', ');
                
                let warnEl = inp.nextElementSibling;
                if (!warnEl || !warnEl.classList.contains('dup-warning')) {
                    warnEl = document.createElement('div');
                    warnEl.className = 'dup-warning';
                    inp.parentNode.insertBefore(warnEl, inp.nextSibling);
                }
                warnEl.textContent = otherInstances.length > 0 ? `Warn: En fila ${otherRowsStr}` : `Warn: Duplicado aquí`;
            }
        });
    });

console.log(document.body.innerHTML);
