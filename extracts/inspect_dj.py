with open("extracts/deckerj/index.html", encoding="utf-8") as f:
    s = f.read()

i = s.find('id="ai"')
print(s[i : i + 5000])
