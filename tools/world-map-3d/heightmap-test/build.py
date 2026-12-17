import re,json
s=open('/tmp/tx/s.html').read()
sc=re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)
three,orbit=sc[0],sc[1]
A=open('/home/user/nzpage/assets.json').read()
main=open('/home/user/nzpage/main.js').read()
html='''<!DOCTYPE html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agrenor — ทดลอง Nor'Chorthal จาก heightmap</title>
<style>
html,body{margin:0;height:100%;background:#0b1424;color:#e8e2d0;font-family:system-ui,"Noto Sans Thai",sans-serif;overflow:hidden}
canvas{display:block}
#ui{position:fixed;left:12px;top:12px;background:rgba(10,18,32,.82);border:1px solid #3a4a66;border-radius:10px;padding:10px 12px;max-width:340px;font-size:13px;line-height:1.45}
#ui h1{font-size:15px;margin:0 0 6px}
#ui .row{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
button{background:#22324e;color:#f3ead2;border:1px solid #4b6088;border-radius:7px;padding:5px 9px;font:inherit;cursor:pointer}
button.on{background:#b8862e;border-color:#e0b25a;color:#1a1206}
#stats{font-family:ui-monospace,monospace;font-size:12px;color:#bcd}
#hint{color:#9fb0c8;font-size:12px}
#loading{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px;background:#0b1424}
</style></head><body>
<div id="loading">กำลังโหลดแผนที่…</div>
<div id="ui"><h1>ทดลอง Nor'Chorthal · ภาพ H + heightmap</h1>
<div>ผิวจากภาพ H (ปรับโทน) · แดนเหนือจากภาพ C · ความสูงปั้นจากแนวเขาในภาพแล้วจำลองการกัดเซาะ</div>
<div class="row" id="views"></div>
<div class="row"><button id="bDetail" class="on">texture ภูเขา: เปิด</button></div>
<div id="stats"></div><div id="hint">ลากหมุน · ล้อเมาส์ซูม · คลิกขวาเลื่อน</div></div>
<script>'''+three+'''</script><script>'''+orbit+'''</script>
<script>const ASSETS='''+A+''';
'''+main+'''</script></body></html>'''
open('/home/user/nzpage/index.html','w').write(html)
print(len(html))
