with open("v:/Projects/Routine/index.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "tech-coding" in line or "coding-scope" in line:
        print(f"Line {i+1}: {line.strip()}")
