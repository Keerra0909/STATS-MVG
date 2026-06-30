import codecs
import time

with codecs.open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
skip = False
for line in lines:
    if line.startswith('<<<<<<< HEAD'):
        skip = True
        new_lines.append(f'    <link rel="stylesheet" href="style-crm.css?v={int(time.time()*1000)}">\n')
    elif line.startswith('======='):
        pass
    elif line.startswith('>>>>>>>'):
        skip = False
    elif not skip:
        new_lines.append(line)

with codecs.open('index.html', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
print('Fixed conflicts in index.html')
