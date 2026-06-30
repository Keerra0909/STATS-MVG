import re
import glob

html_files = glob.glob("*.html")
corrupted = set()
for file in html_files:
    with open(file, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()
    
    words = re.findall(r'\b\w+\?\w+\b', content)
    for w in words:
        if "?v=" not in w:
            corrupted.add(w)

print("Corrupted words found:")
for w in corrupted:
    print(w)
