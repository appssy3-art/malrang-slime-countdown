import re

with open(r'e:\ai랩\카운터다운(이모티콘)\app.js', encoding='utf-8') as f:
    js = f.read()

with open(r'e:\ai랩\카운터다운(이모티콘)\index.html', encoding='utf-8') as f:
    html = f.read()

ids = re.findall(r"getElementById\(['\"](.*?)['\"]\)", js)
missing = [i for i in ids if f'id="{i}"' not in html]
print("Missing IDs in HTML:", set(missing))

