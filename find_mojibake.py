import re
import glob

html_files = glob.glob("*.html")
corrupted = set()
for file in html_files:
    with open(file, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()
    
    words = re.findall(r'\b\w*Ã\w*\b', content)
    for w in words:
        corrupted.add(w)

print("Words with Ã:")
for w in corrupted:
    print(w)
