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

// 3) 計測と一覧の絞り込み（2026-12-15）。氏名・入力内容は送らない
(function () {
  var b = document.body, slug = b.getAttribute('data-slug') || '', cat = b.getAttribute('data-cat') || '';
  var ev = function (name, p) {
    var q = { page_type: slug ? 'article' : 'blog_index', site: 'kensaku_blog', article_slug: slug, category: cat };
    for (var k in (p || {})) q[k] = p[k];
    try { if (window.gtag) gtag('event', name, q); } catch (e) {}
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button');
    if (!a) return;
    if (a.hasAttribute('data-copy')) ev('template_copy', { template_id: a.getAttribute('data-copy') });
    if (a.getAttribute('data-ev') === 'article_cta_click') ev('article_cta_click', { cta_position: a.getAttribute('data-pos') || '', cta_type: a.getAttribute('data-type') || '' });
    var h = a.getAttribute('href') || '';
    if (/^(\/|\/#.*|\/\?.*|https:\/\/kensaku\.den-den\.jp\/(#.*)?)$/.test(h)) ev('article_to_lp', { cta_position: a.getAttribute('data-pos') || 'link', cta_type: a.getAttribute('data-type') || 'link' });
  });
  // 一覧：?cat= で絞り込む。JS が無いときは全部見える
  var list = document.getElementById('alist');
  if (!list) return;
  var btns = document.querySelectorAll('.chips button');
  var apply = function (c, push) {
    Array.prototype.forEach.call(list.children, function (li) { li.hidden = !!c && li.getAttribute('data-cat') !== c; });
    Array.prototype.forEach.call(btns, function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-f') === c ? 'true' : 'false'); });
    if (push && history.replaceState) history.replaceState(null, '', c ? '?cat=' + c : location.pathname);
  };
  Array.prototype.forEach.call(btns, function (x) { x.addEventListener('click', function () { apply(x.getAttribute('data-f'), true); ev('blog_filter', { category: x.getAttribute('data-f') || 'all' }); }); });
  var c0 = new URLSearchParams(location.search).get('cat') || '';
  if (c0 && document.querySelector('.chips button[data-f="' + c0.replace(/[^a-z]/g, '') + '"]')) apply(c0, false);
})();
