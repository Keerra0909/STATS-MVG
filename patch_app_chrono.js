const fs = require('fs');

let content = fs.readFileSync('app.js', 'utf8');

// 1. Update .input-ventas
content = content.replace(
    /mainData\[idx\]\.ventas\s*=\s*e\.target\.value\s*===\s*""\s*\?\s*""\s*:\s*parseInt\(e\.target\.value\);/,
    `mainData[idx].ventas = e.target.value === "" ? "" : parseInt(e.target.value);
            if (mainData[idx].ventas > 0 && !mainData[idx].timestamp) {
                mainData[idx].timestamp = Date.now();
            } else if (!mainData[idx].ventas && !mainData[idx].arponVentas) {
                mainData[idx].timestamp = null;
            }`
);

// 2. Update .select-arpon-ventas
content = content.replace(
    /mainData\[idx\]\.arponVentas\s*=\s*parseInt\(val\);\s*}/,
    `mainData[idx].arponVentas = parseInt(val);
            }
            if (mainData[idx].arponVentas > 0 && !mainData[idx].timestamp) {
                mainData[idx].timestamp = Date.now();
            } else if (!mainData[idx].ventas && !mainData[idx].arponVentas) {
                mainData[idx].timestamp = null;
            }`
);

// 3. Update btnSaveLink logic to push un-grouped items with timestamp
content = content.replace(
    /const existingIdx = linksData\.findIndex[\s\S]*?saveLinksToFirebase\(\);/,
    `linksData.push({ name: name, amount: qty, timestamp: Date.now() });
        saveLinksToFirebase();`
);

// 4. Update calculateAll pushes for mainData ventas
content = content.replace(
    /topRRows\.push\(\{\s*name:\s*name,\s*isAds:\s*isAds,\s*isArpon:\s*false,\s*exp:\s*row\.exp,\s*enteredBy:\s*row\.nameEnteredBy\s*\|\|\s*''\s*\}\);/g,
    `topRRows.push({
                    name: name,
                    isAds: isAds,
                    isArpon: false,
                    exp: row.exp,
                    enteredBy: row.nameEnteredBy || '',
                    timestamp: (row.timestamp || (idx * 10)) + (v * 0.001)
                });`
);

// 5. Update calculateAll pushes for mainData arponVentas
content = content.replace(
    /topRRows\.push\(\{\s*name:\s*arponName,\s*isAds:\s*isAds,\s*isArpon:\s*true,\s*exp:\s*row\.exp,\s*enteredBy:\s*row\.arponEnteredBy\s*\|\|\s*'',\s*arponeado:\s*name\s*\}\);/g,
    `topRRows.push({
                    name: arponName,
                    isAds: isAds,
                    isArpon: true,
                    exp: row.exp,
                    enteredBy: row.arponEnteredBy || '',
                    arponeado: name,
                    timestamp: (row.timestamp || (idx * 10)) + (v * 0.001) + 0.0005
                });`
);

// 6. Update calculateAll pushes for linksData
content = content.replace(
    /topRRows\.push\(\{\s*name:\s*link\.name,\s*isAds:\s*isAds,\s*isArpon:\s*false,\s*exp:\s*null,\s*isLink:\s*true\s*\}\);/g,
    `topRRows.push({
                name: link.name,
                isAds: isAds,
                isArpon: false,
                exp: null,
                isLink: true,
                timestamp: (link.timestamp || 10000) + (v * 0.001)
            });`
);

// 7. Sort topRRows right before renderTopRightTable
content = content.replace(
    /renderTopRightTable\(topRRows\);/,
    `topRRows.sort((a, b) => a.timestamp - b.timestamp);
    renderTopRightTable(topRRows);`
);

fs.writeFileSync('app.js', content, 'utf8');
console.log('Patched app.js for timestamps and sorting');
