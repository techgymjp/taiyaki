// 15 言語のストア画像を作る: node render.js <scratch> <repo>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , S, REPO] = process.argv;
const C = JSON.parse(fs.readFileSync(path.join(S, 'l10n/captions.json'), 'utf8'));
const FONTS = path.join(S, 'fonts/node_modules/@fontsource');
const css = ['noto-sans-jp', 'noto-sans-kr', 'noto-sans-tc', 'noto-sans-thai', 'noto-sans-arabic', 'noto-sans']
  .map(p => `<link rel="stylesheet" href="file://${FONTS}/${p}/900.css">`).join('\n');
const SHOTS = ['1-title', '2-play', '3-balloons', '4-caught'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const stack = f => `'${f}', 'Noto Sans', 'Noto Sans JP', sans-serif`;

function shotHtml(L, i) {
  const img = `file://${REPO}/docs/store/${L.shots}-${SHOTS[i]}.png`;
  return `<!doctype html><html><head><meta charset="utf-8">${css}<style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden}
body{background:linear-gradient(170deg,#fde6b6 0%,#f3c27f 55%,#e39a52 100%);font-family:${stack(L.font)}}
.band{position:absolute;left:60px;right:60px;top:0;height:350px;display:flex;align-items:center;justify-content:center;text-align:center}
.cap{font-weight:900;color:#4a2208;font-size:76px;line-height:1.25;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere}
.frame{position:absolute;left:50%;top:370px;width:850px;height:1511px;transform:translateX(-50%);
 border-radius:40px;overflow:hidden;box-shadow:0 18px 40px rgba(70,30,5,.45);border:8px solid #fff8ea}
.frame img{width:100%;height:100%;display:block}
</style></head><body>
<div class="band"><div class="cap" id="cap" ${L.rtl ? 'dir="rtl"' : ''}>${esc(L.c[i])}</div></div>
<div class="frame"><img src="${img}"></div>
<script>
// 帯に 2 行までで収まるよう、文字を小さくする
const cap = document.getElementById('cap'); let fs = 76;
document.fonts.ready.then(() => { while ((cap.scrollHeight > 300 || cap.scrollWidth > 960) && fs > 40) { fs -= 2; cap.style.fontSize = fs + 'px'; } document.title = 'ok'; });
</script></body></html>`;
}

function fgHtml(L) {
  const img = `file://${REPO}/docs/store/${L.shots}-3-balloons.png`;
  const k = L.title.indexOf(L.split);
  const l1 = (L.title.slice(0, k) + (L.keep || L.split.trim())).trim();
  const l2 = L.title.slice(k + L.split.length).trim();
  const rtl = !!L.rtl;
  return `<!doctype html><html><head><meta charset="utf-8">${css}<style>
html,body{margin:0;width:1024px;height:500px;overflow:hidden;font-family:${stack(L.font)}}
.bg{position:absolute;inset:0;background:linear-gradient(135deg,#f9dfaa,#e9a45a)}
.shot{position:absolute;${rtl ? 'left' : 'right'}:-150px;top:-205px;height:1300px;}
.fade{position:absolute;inset:0;background:linear-gradient(${rtl ? '270deg' : '90deg'},#f6d29a 0%,#f6d29a 42%,rgba(246,210,154,0) 64%)}
.txt{position:absolute;${rtl ? 'right' : 'left'}:44px;top:0;bottom:0;width:520px;display:flex;flex-direction:column;justify-content:center;gap:10px;text-align:${rtl ? 'right' : 'left'}}
.t{align-self:${rtl ? 'flex-end' : 'flex-start'};font-weight:900;color:#fff;line-height:1.15;-webkit-text-stroke:10px #7a3a10;paint-order:stroke fill;text-shadow:0 6px 0 #5a2a0a;white-space:nowrap}
.t1{font-size:80px;color:#ffe066}.t2{font-size:62px}
.sub{margin-top:18px;font-weight:900;font-size:28px;color:#5a3214;line-height:1.3;white-space:pre-line;word-break:keep-all}
</style></head><body>
<div class="bg"></div><img class="shot" src="${img}"><div class="fade"></div>
<div class="txt" ${rtl ? 'dir="rtl"' : ''}><div class="t t1" id="t1">${rtl ? `<bdi dir="ltr">${esc(l1)}</bdi>` : esc(l1)}</div><div class="t t2" id="t2">${esc(l2)}</div><div class="sub" id="sub">${esc(L.c[0])}</div></div>
<script>
// タイトルが幅 540px に収まるよう縮める
document.fonts.ready.then(() => {
  for (const [id, max] of [['t1', 80], ['t2', 62]]) { const e = document.getElementById(id); let f = max; while (e.offsetWidth > 500 && f > 30) { f -= 2; e.style.fontSize = f + 'px'; } }
  const s = document.getElementById('sub'); let f = 28; while (s.scrollHeight > 80 && f > 18) { f -= 1; s.style.fontSize = f + 'px'; }
  document.title = 'ok';
});
</script></body></html>`;
}

(async () => {
  const b = await chromium.launch();
  const tmp = path.join(S, 'l10n/html'); fs.mkdirSync(tmp, { recursive: true });
  const report = [];
  for (const [loc, L] of Object.entries(C)) {
    const dir = path.join(REPO, 'fastlane/metadata/android', loc, 'images');
    fs.mkdirSync(path.join(dir, 'phoneScreenshots'), { recursive: true });
    const jobs = SHOTS.map((_, i) => [shotHtml(L, i), path.join(dir, 'phoneScreenshots', `${i + 1}.png`), 1080, 1920]);
    jobs.push([fgHtml(L), path.join(dir, 'featureGraphic.png'), 1024, 500]);
    for (const [html, out, w, h] of jobs) {
      const f = path.join(tmp, `${loc}-${path.basename(out)}.html`);
      fs.writeFileSync(f, html);
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      await p.goto('file://' + f);
      await p.waitForFunction(() => document.title === 'ok', null, { timeout: 20000 });
      await p.waitForTimeout(200);
      // 使ったフォントが本当に読み込まれたか
      const ok = await p.evaluate(fam => document.fonts.check(`900 40px '${fam}'`), L.font);
      await p.screenshot({ path: out });
      await p.close();
      report.push(`${loc} ${path.basename(out)} font:${ok}`);
    }
  }
  console.log(report.filter(r => r.endsWith('false')).join('\n') || 'all fonts loaded');
  await b.close();
})();
