import re

with open('app.js', 'rb') as f:
    text = f.read()

# Replace NO CONTABLES
text = re.sub(
    b"'NO CONTABLES': \\['USO CASA', 'SALIDA DE MA\xc3\x91ANA', 'EARLYS', 'FREE SHOT', 'TO EU', 'SALTO', 'BENEFICIARIO'\\]",
    b"'NO CONTABLES': ['USO CASA', 'SDM (PITCHADA)', 'EARLYS', 'FREE SHOT', 'TO EU', 'SALTO', 'BENEFICIARIO']",
    text
)

# Replace logic block
pattern = b"const isSalidaDeManana = \\(row.agency === 'SALIDA DE MA\xc3\x91ANA'\\);\\s+const isArpon = \\(row.arpon !== '' \\|\\| row.arponVentas > 0\\);\\s+const hasSale = \\(row.ventas > 0 \\|\\| row.arponVentas > 0\\);\\s+const hasRoom = \\(row.rooms && row.rooms.length > 0 && String\\(row.rooms\\[0\\]\\).trim\\(\\) !== ''\\);\\s+const countsAsShot = \\(\\(!!isFreeShot && !isSalto && !isSalidaDeManana\\) \\|\\| \\(isFreeShot && hasSale\\)\\) && hasRoom;"
# Wait, !!isFreeShot is wrong. The actual logic is (!isFreeShot && !isSalto && !isSalidaDeManana)

pattern2 = b"const isSalidaDeManana = \\(row.agency === 'SALIDA DE MA\xc3\x91ANA'\\);(.*?)const countsAsShot = \\(\\(!isFreeShot && !isSalto && !isSalidaDeManana\\) \\|\\| \\(isFreeShot && hasSale\\)\\) && hasRoom;"

replacement2 = b"const isSdmPitchada = (row.agency === 'SDM (PITCHADA)');\g<1>const countsAsShot = ((!isFreeShot && !isSalto && !isSdmPitchada) || (isFreeShot && hasSale)) && hasRoom;"

text = re.sub(pattern2, replacement2, text, flags=re.DOTALL)

with open('app.js', 'wb') as f:
    f.write(text)

print('Done app.js')
