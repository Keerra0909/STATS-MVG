const fs = require('fs');

let content = fs.readFileSync('app.js', 'utf8');

content = content.replace(
    /mainData\[idx\]\.arponVentas\s*=\s*1;\s*inputsContainer\.querySelector\('\.select-arpon-ventas'\)\.value\s*=\s*"1";/g,
    `mainData[idx].arponVentas = 1;
            if (!mainData[idx].timestamp) mainData[idx].timestamp = Date.now();
            inputsContainer.querySelector('.select-arpon-ventas').value = "1";`
);

fs.writeFileSync('app.js', content, 'utf8');
console.log('Fixed btn-add-arpon timestamp logic');
