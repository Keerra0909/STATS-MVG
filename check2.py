with open("vendors_main.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()
    for i, line in enumerate(lines):
        if "Gesti" in line:
            print(f"Line {i+1}: {repr(line.strip())}")
