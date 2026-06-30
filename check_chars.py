import sys

with open("historico_v2.html", "r", encoding="utf-8") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "Gesti" in line:
        print(f"Line {i+1}: {repr(line.strip())}")
    if "D" in line and "as" in line and "Libres" in line:
        print(f"Line {i+1}: {repr(line.strip())}")
