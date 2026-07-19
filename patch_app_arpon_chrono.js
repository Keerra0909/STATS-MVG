const fs = require('fs');

let content = fs.readFileSync('app.js', 'utf8');

const timestampLogic = `
            if (mainData[idx].ventas > 0 || mainData[idx].arponVentas > 0) {
                if (!mainData[idx].timestamp) mainData[idx].timestamp = Date.now();
            } else {
                mainData[idx].timestamp = null;
            }
            saveRowToFirebase(idx);`;

// For arponVentas handler
content = content.replace(
    /mainData\[idx\]\.arponVentas\s*=\s*parsedVal;\s*\}\s*saveRowToFirebase\(idx\);/g,
    `mainData[idx].arponVentas = parsedVal;
            }${timestampLogic}`
);
content = content.replace(
    /mainData\[idx\]\.arponVentas\s*=\s*0;\s*\}\s*saveRowToFirebase\(idx\);/g,
    `mainData[idx].arponVentas = 0;
            }${timestampLogic}`
);

fs.writeFileSync('app.js', content, 'utf8');
console.log('Fixed arponVentas timestamp logic');
