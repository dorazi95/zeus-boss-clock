var fs = require('fs');
var p = 'index.html';
var s = fs.readFileSync(p, 'utf8');
var n = 0;
function sub(a, b) {
  var c = s.split(a);
  if (c.length !== 2) { console.error('찾지 못했거나 여러 번 나옴: ' + a.slice(0, 50)); return; }
  s = c.join(b); n++;
}

// 1) 심연의 틈 — 매일 12:00 / 19:00 / 23:00
sub("times: ['00:00', '12:00', '18:00'], lead: false",
    "times: ['12:00', '19:00', '23:00'], lead: false");

// 2) tesseract 버전 고정 (@5 는 지금 5.1.1 이지만, 조용히 올라가면 인식률이 통째로 바뀐다)
sub("tesseract.js@5/dist/tesseract.min.js",
    "tesseract.js@5.1.1/dist/tesseract.min.js");

// 3) 이름이 겹치는 보스 처리
sub(
"  function matchName(txt) {\r\n" +
"    var t = String(txt).replace(/.*?[Ll]\s*[vV]\s*[.,]?\s*\d+/, '');   // 앞의 Lv.NN 을 떼어낸다\r\n" +
"    var best = null, top = 0, second = 0;\r\n" +
"    state.bosses.forEach(function (b) {\r\n" +
"      if (!b.times) return;\r\n" +
"      var s = Math.max(nameScore(b.n, t), nameScore(b.n, txt));\r\n" +
"      if (s > top) { second = top; top = s; best = b.n; }\r\n" +
"      else if (s > second) second = s;\r\n" +
"    });\r\n" +
"    return { name: best, score: top, margin: top - second };\r\n" +
"  }\r\n",
// ---- 새 코드 ----
"  // 한쪽 이름이 다른 쪽에 통째로 들어 있으면 (아모르포스 ⊂ 봉인된 아모르포스)\r\n" +
"  // 둘 다 만점이 나와 2등과의 차이가 0이 되고, 제대로 읽은 이름이 통째로 버려진다.\r\n" +
"  function nameKin(a, b) {\r\n" +
"    var x = a.replace(/\s/g, ''), y = b.replace(/\s/g, '');\r\n" +
"    return x.indexOf(y) >= 0 || y.indexOf(x) >= 0;\r\n" +
"  }\r\n" +
"  function matchName(txt) {\r\n" +
"    var t = String(txt).replace(/.*?[Ll]\s*[vV]\s*[.,]?\s*\d+/, '');   // 앞의 Lv.NN 을 떼어낸다\r\n" +
"    var all = [];\r\n" +
"    state.bosses.forEach(function (b) {\r\n" +
"      if (!b.times) return;\r\n" +
"      all.push({ n: b.n, s: Math.max(nameScore(b.n, t), nameScore(b.n, txt)) });\r\n" +
"    });\r\n" +
"    if (!all.length) return { name: null, score: 0, margin: 0 };\r\n" +
"    // 점수가 같으면 긴 쪽(= 더 구체적인 이름)을 쓴다\r\n" +
"    all.sort(function (x, y) {\r\n" +
"      if (y.s !== x.s) return y.s - x.s;\r\n" +
"      return y.n.replace(/\s/g, '').length - x.n.replace(/\s/g, '').length;\r\n" +
"    });\r\n" +
"    // 2등은 이름이 겹치지 않는 보스 중에서 고른다\r\n" +
"    var best = all[0], second = 0;\r\n" +
"    for (var i = 1; i < all.length; i++) {\r\n" +
"      if (nameKin(best.n, all[i].n)) continue;\r\n" +
"      second = all[i].s; break;\r\n" +
"    }\r\n" +
"    return { name: best.n, score: best.s, margin: best.s - second };\r\n" +
"  }\r\n"
);

if (n !== 3) { console.error('교체 ' + n + '/3'); process.exit(1); }
fs.writeFileSync(p, s);
console.log('3곳 교체 완료');
