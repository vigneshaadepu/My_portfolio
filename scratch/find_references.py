with open("v:/Projects/Routine/index.html", "r", encoding="utf-8", errors="ignore") as f:
    lines = f.readlines()

targets = ["codingData", "switchPlatform", "curPlatform", "curFilter", "updateScore", "loadCheckedState", "saveCheckedState", "toggleCheck", "getDailyProblems", "PLATFORM_DAILY_INDICES", "coding_reset_v2"]

for i, line in enumerate(lines):
    for target in targets:
        if target in line:
            print(f"Line {i+1} ({target}): {line.strip()}")
            break
