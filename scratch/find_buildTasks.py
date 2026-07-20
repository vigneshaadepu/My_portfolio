with open("v:/Projects/Routine/index.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "function buildTasks" in line or "buildTasks" in line:
        print(f"Line {i+1}: {line.strip()}")
