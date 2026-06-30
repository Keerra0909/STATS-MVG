import os

with open('vendors_main.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Fix the hidden container in Estancias view
target_div = '<div id="viewEstancias" class="hidden">\n                    <div style="display:none;">'
replacement_div = '<div id="viewEstancias" class="hidden">\n                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">'

if target_div in html:
    html = html.replace(target_div, replacement_div)
    with open('vendors_main.html', 'w', encoding='utf-8') as f:
        f.write(html)
    print('Fixed Estancias header visibility in vendors_main.html')
else:
    print('Target div not found. Please check manually.')
