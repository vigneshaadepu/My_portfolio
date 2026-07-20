import re

with open("v:/Projects/Routine/index.html", "r", encoding="utf-8") as f:
    html_content = f.read()

# Check for simple JavaScript syntax check
# We can find script tags and check if the js inside is syntactically valid by running it with node, or compiling it
scripts = re.findall(r'<script>(.*?)</script>', html_content, re.DOTALL)
print(f"Found {len(scripts)} inline script blocks.")

# Let's save the last script block to a file and run a node syntax check on it
if scripts:
    js_code = scripts[-1]
    with open("v:/Projects/Routine/scratch/temp_check.js", "w", encoding="utf-8") as temp_f:
        temp_f.write(js_code)
    
    print("Running syntax check with Node...")
    import subprocess
    result = subprocess.run(["node", "--check", "v:/Projects/Routine/scratch/temp_check.js"], capture_output=True, text=True)
    if result.returncode == 0:
        print("JavaScript Syntax is OK!")
    else:
        print("JavaScript Syntax Error:")
        print(result.stderr)
else:
    print("No script block found")
