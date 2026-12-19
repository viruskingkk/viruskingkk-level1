import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
data=json.loads((root/'data/creatures.json').read_text())
template=(root/'tools/preview_template.html').read_text()
(root/'index.html').write_text(template.replace('__DATA__',json.dumps(data,ensure_ascii=False).replace('</','<\\/')),encoding='utf8')
