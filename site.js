// サイドバー・「ほかの記事」・一覧の絞り込み。データは index.html のカードだけを見る。
// 記事を足すときは index.html の先頭にカードを1枚貼ればよく、このファイルと他の記事は触らない。
(function(){
  var root = new URL('.', document.currentScript.src).href;
  var feed = document.querySelector('.feed');

  function info(card){
    var mins = card.querySelector('.mins');
    return {
      el: card,
      dir: card.getAttribute('href').replace(/[^\/]*$/, ''),
      series: !!card.querySelector('.badge'),
      short: !!mins && parseInt(mins.textContent.replace(/\D/g, ''), 10) <= 5
    };
  }
  function copy(item, cls){
    var c = document.importNode(item.el, true);
    c.className = 'card' + (cls ? ' ' + cls : '');
    c.hidden = false;
    c.setAttribute('href', root + item.el.getAttribute('href'));
    var img = c.querySelector('img');
    img.setAttribute('src', root + item.el.querySelector('img').getAttribute('src'));
    return c;
  }
  function section(title, items, cls){
    var s = document.createElement('section');
    var h = document.createElement('h2');
    h.className = 'sec'; h.textContent = title; s.appendChild(h);
    items.forEach(function(i){ s.appendChild(copy(i, cls)); });
    return s;
  }
  function sidebar(items){
    var side = document.querySelector('.side');
    if(!side) return;
    var series = items.filter(function(i){ return i.series; });
    var short = items.filter(function(i){ return i.short && !i.series; }).slice(0, 5);
    if(series.length) side.appendChild(section('連載', series, 'mini'));
    if(short.length) side.appendChild(section('5分以内で読める', short, 'mini'));
  }

  if(feed){
    var items = [].map.call(feed.querySelectorAll('.card'), info);
    sidebar(items);
    var kinds = { '#series':['連載','series'], '#short':['5分以内で読める','short'] };
    var filter = function(){
      var k = kinds[location.hash];
      document.body.classList.toggle('filtered', !!k);
      items.forEach(function(i){ i.el.hidden = !!k && !i[k[1]]; });
      feed.querySelector('.feed-label').textContent = k ? k[0] : '新着記事';
      document.querySelectorAll('.cats a').forEach(function(a){
        if(a.hash === location.hash || (a.hash === '#all' && !k)) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    addEventListener('hashchange', filter);
    filter();
    return;
  }

  if(!document.querySelector('.wrap')) return;
  fetch(root + 'index.html').then(function(r){
    if(!r.ok) throw new Error('index.html ' + r.status);
    return r.text();
  }).then(function(html){
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var items = [].map.call(doc.querySelectorAll('.feed .card'), info);
    var at = items.findIndex(function(i){ return location.href.indexOf(root + i.dir) === 0; });
    var rest = items.slice(at + 1).concat(items.slice(0, Math.max(at, 0)));
    sidebar(items.filter(function(i, n){ return n !== at; }));

    // 読む時間（連載は全話の合計）
    var date = document.querySelector('.meta-row .date');
    var mins = at >= 0 && items[at].el.querySelector('.mins');
    if(date && mins){
      var m = document.createElement('span');
      m.className = 'mins';
      m.textContent = mins.textContent + (items[at].series ? '（全話）' : '');
      date.after(m);
    }
    // 連載の途中のページでは出さない（最終ページの「最初から」は 1-1.html へ戻るリンク）
    var next = document.querySelector('a.next');
    var foot = document.querySelector('footer.foot');
    if(foot && (!next || /^1-1\.html$/.test(next.getAttribute('href')))){
      var rel = section('ほかの記事', rest.slice(0, 4));
      rel.className = 'related';
      var all = document.createElement('a');
      all.className = 'all'; all.href = root + 'index.html'; all.textContent = '記事一覧を見る';
      rel.appendChild(all);
      foot.before(rel);
    }
  }).catch(function(e){ console.error('ほかの記事を読み込めませんでした', e); });
})();
