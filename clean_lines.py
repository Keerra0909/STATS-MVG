import os

with open('vendedores.html', 'rb') as f:
    lines = f.read().decode('utf-8').split('\n')

# We want to remove lines 192 to 196 (0-indexed 191 to 195)
# Let's find the exact indices by looking for the content
start_idx = -1
for i, line in enumerate(lines):
    if '<div id="peticionesVendedorView" style="display: none;">' in line:
        start_idx = i
        break

if start_idx != -1:
    # Lines after start_idx should be the ones to delete
    # Let's verify
    if '<div style="display:none;">' in lines[start_idx+1]:
        # Delete the 5 lines
        del lines[start_idx+1 : start_idx+6]
        
with open('vendedores.html', 'wb') as f:
    f.write('\n'.join(lines).encode('utf-8'))

print("Done python delete")
