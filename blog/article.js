// 記事ページの小さな動き（下書き・2026-12-14）
// 1) .stack の表：スマホでカード型にしたとき、各セルに列の名前を出す
document.querySelectorAll('.tbl.stack table').forEach(function (t) {
  var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (h) { return h.textContent.trim(); });
  t.querySelectorAll('tbody tr').forEach(function (tr) {
    Array.prototype.forEach.call(tr.children, function (c, i) { if (c.tagName === 'TD' && heads[i]) c.setAttribute('data-l', heads[i]); });
  });
});
// 2) チェックリスト・テンプレをテキストでコピーする（表はタブ区切り＝Excel にそのまま貼れる）
document.querySelectorAll('[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var box = document.getElementById(btn.getAttribute('data-copy'));
    var title = btn.closest('.tool, .copybox').querySelector('.bar b').childNodes[0].textContent.trim();
    var lines = ['【' + title + '】'];
    box.querySelectorAll('h4, li, tr').forEach(function (el) {
      if (el.tagName === 'H4') { lines.push(''); lines.push(el.textContent.trim()); }
      else if (el.tagName === 'LI') { lines.push('□ ' + el.textContent.trim()); }
      else { lines.push(Array.prototype.map.call(el.querySelectorAll('th,td'), function (c) { return c.textContent.trim(); }).join('\t')); }
    });
    var text = lines.join('\n') + '\n';
    var label = btn.querySelector('span');
    var done = function () { btn.classList.add('done'); label.textContent = 'コピーしました'; setTimeout(function () { btn.classList.remove('done'); label.textContent = 'コピーする'; }, 2000); };
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done); }
    else { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
  });
});
