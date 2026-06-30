with open("historico_v2.html", "r", encoding="utf-8") as f:
    for line in f:
        if "Gesti" in line and "?" in line:
            print(repr(line.strip()))
