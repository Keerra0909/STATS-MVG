with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace(
    "'NO CONTABLES': ['USO CASA', 'SALIDA DE MA\xc3\x91ANA', 'EARLYS', 'FREE SHOT', 'TO EU', 'SALTO', 'BENEFICIARIO']",
    "'NO CONTABLES': ['USO CASA', 'SDM (PITCHADA)', 'EARLYS', 'FREE SHOT', 'TO EU', 'SALTO', 'BENEFICIARIO']"
)

old_logic = "        const isSalidaDeManana = (row.agency === 'SALIDA DE MA\xc3\x91ANA');\n        \n        const isArpon = (row.arpon !== '' || row.arponVentas > 0);\n        const hasSale = (row.ventas > 0 || row.arponVentas > 0);\n        const hasRoom = (row.rooms && row.rooms.length > 0 && String(row.rooms[0]).trim() !== '');\n\n        const countsAsShot = ((!isFreeShot && !isSalto && !isSalidaDeManana) || (isFreeShot && hasSale)) && hasRoom;"
new_logic = "        const isSdmPitchada = (row.agency === 'SDM (PITCHADA)');\n        \n        const isArpon = (row.arpon !== '' || row.arponVentas > 0);\n        const hasSale = (row.ventas > 0 || row.arponVentas > 0);\n        const hasRoom = (row.rooms && row.rooms.length > 0 && String(row.rooms[0]).trim() !== '');\n\n        const countsAsShot = ((!isFreeShot && !isSalto && !isSdmPitchada) || (isFreeShot && hasSale)) && hasRoom;"

text = text.replace(old_logic, new_logic)

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(text)

with open('historico.js', 'r', encoding='utf-8') as f:
    hist_text = f.read()

hist_text = hist_text.replace(
    "const isSdmPitchada = (row.agency === 'SDM (ya pitchada)');",
    "const isSdmPitchada = (row.agency === 'SDM (PITCHADA)');"
)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(hist_text)

print('Done fixing logic')
