with open("v:/Projects/Routine/index.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "cat-" in line or "className" in line or "classList" in line:
        if "todo" in line or "task" in line or "fillPanel" in line:
            print(f"Line {i+1}: {line.strip()}")
