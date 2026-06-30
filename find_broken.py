with open("index.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()
with open("broken_lines.txt", "w", encoding="utf-8") as out:
    for i, line in enumerate(lines):
        if any(c > '\x7f' for c in line):
            out.write(f"{i+1}: {line.strip()}\n")
