import re

with open("app.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Remove TH for %
content = content.replace('<th style="padding: 0.8rem;">%</th>\n', '')

# Remove TD for %
content = content.replace('<td style="padding: 0.8rem; color: #c084fc;">${cells[6].textContent}</td>\n', '')

with open("app.ts", "w", encoding="utf-8") as f:
    f.write(content)

print("Removed percentage column")
