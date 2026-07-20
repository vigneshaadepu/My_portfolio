with open("v:/Projects/Routine/index.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "function switchPlatform" in line or "function initApp" in line or "var" in line or "const" in line or "let" in line or "problems" in line or "coding" in line:
        # Avoid printing everything if it's too generic, let's filter specifically for platform data or setup
        if any(keyword in line for keyword in ["switchPlatform", "platform", "problems = [", "codingProblems", "todoTasks", "initApp"]):
            print(f"Line {i+1}: {line.strip()}")
