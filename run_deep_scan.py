import os
import codecs
import re

mojibake_map = {
    "Ã¡": "á",
    "Ã©": "é",
    "Ã­": "í",
    "Ã³": "ó",
    "Ãº": "ú",
    "Ã±": "ñ",
    "Ã\x81": "Á",
    "Ã\x89": "É",
    "Ã\x8d": "Í",
    "Ã\x93": "Ó",
    "Ã\x9a": "Ú",
    "Ã\x91": "Ñ",
    "Â¿": "¿",
    "Â¡": "¡",
    "A??,": "•", # Sometimes seen in previous issues
    "A??,A??,": "/*",
    "A`": "ñ" # E.g. "MAA`ANA"
}

# Add more specific variations if needed
def fix_mojibake(directory):
    count = 0
    for root, dirs, files in os.walk(directory):
        if '.git' in root or '.agents' in root:
            continue
        for file in files:
            if file.endswith(('.html', '.js', '.css')):
                filepath = os.path.join(root, file)
                
                try:
                    with codecs.open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                except UnicodeDecodeError:
                    # Fallback to ansi if utf-8 fails, but it shouldn't usually fail
                    try:
                        with codecs.open(filepath, 'r', encoding='mbcs') as f:
                            content = f.read()
                    except:
                        continue
                
                original_content = content
                for bad, good in mojibake_map.items():
                    content = content.replace(bad, good)
                
                # Also fix the specific screenshot issue: "DÃ­as" (often the literal sequence 'DÃ\x83Â\xad' or similar if double encoded)
                # We can just do a brute force for DÃ­as -> Días
                content = re.sub(r'DÃ[A-Za-z\x80-\xFF]{1,2}s', 'Días', content)
                content = content.replace('DÃ\xad', 'Dí')
                
                # A common one from the image: "DÃ\x83Â\xad" -> double encoded í.
                # Let's fix the specific one from the screenshot: "DÃ[A-Za-z\x80-\xFF]*as Libres" -> "Días Libres"
                content = re.sub(r'D[ÃA-Za-z\x80-\xFF]+as Libres', 'Días Libres', content)
                
                # Fix others broadly
                content = re.sub(r'A[A-Za-z\x80-\xFF]+adido', 'Añadido', content)
                content = re.sub(r'MA[ÃA-Za-z\x80-\xFF]+ANA', 'MAÑANA', content)
                content = re.sub(r'A[A-Za-z\x80-\xFF]+o', 'Año', content)
                content = re.sub(r'a[ÃA-Za-z\x80-\xFF]+o', 'año', content)
                content = re.sub(r'd[ÃA-Za-z\x80-\xFF]+a', 'día', content)
                content = re.sub(r'D[ÃA-Za-z\x80-\xFF]+a ', 'Día ', content)

                
                if content != original_content:
                    with codecs.open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"Fixed encoding in {filepath}")
                    count += 1
                    
    print(f"Total files fixed: {count}")

fix_mojibake('.')
