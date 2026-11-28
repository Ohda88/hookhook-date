/* 鈎鈎 Date：從 products.json 產生商品列表與商品頁。只用原生 JS。 */
(function () {
  var AI = 'AI 生成示意圖';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function price(n, cur) { return (cur || 'NT$') + ' ' + Number(n).toLocaleString('en-US'); }
  function imgTag(im, sizes, eager, cls) {
    var srcset = im.src_large ? ' srcset="' + esc(im.src) + ' 800w, ' + esc(im.src_large) + ' 1600w" sizes="' + sizes + '"' : '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(im.src) + '"' + srcset +
      ' width="800" height="1000" loading="' + (eager ? 'eager' : 'lazy') + '" alt="' + esc(im.alt) + '">';
  }
  function onSale(p) { return p.sale_price_twd != null && p.sale_price_twd !== '' && Number(p.sale_price_twd) < Number(p.price_twd); }
  /* 價格區塊：有 sale_price_twd 時顯示「特價＋原價劃線＋標籤」，否則只顯示 price_twd。
     shipping_included 為 null（未定）時不顯示任何運費文字。 */
  function priceBlock(p, s, full) {
    var cur = s.currency;
    var ship = p.shipping_included === true ? '含運' : p.shipping_included === false ? '不含運' : '';
    var shipHtml = ship ? '<span class="price-ship">' + ship + '</span>' : '';
    if (!onSale(p)) return '<p class="price">' + price(p.price_twd, cur) + shipHtml + '</p>';
    var label = p.sale_label ? '<span class="sale-tag">' + esc(p.sale_label) + '</span>' : '';
    var limit = full && p.sale_limit_qty ? '<span class="sale-limit">限量 ' + esc(p.sale_limit_qty) + ' 個</span>' : '';
    return '<div class="price-wrap' + (full ? ' is-full' : '') + '">' +
      '<p class="price price-sale"><span class="sr">特價 </span>' + price(p.sale_price_twd, cur) +
      ' <del class="price-was"><span class="sr">原價 </span>' + price(p.price_twd, cur) + '</del>' + shipHtml + '</p>' +
      (label || limit ? '<p class="sale-meta">' + label + limit + '</p>' : '') + '</div>';
  }
  function badgeAI(im) { return im && im.ai ? '<span class="ai-badge">' + AI + '</span>' : ''; }
  function load() {
    return fetch('products.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function visible(p) { return p.status !== '下架' && p.status !== 'draft'; }

  function renderGrid(el, data) {
    var list = data.products.filter(visible);
    if (!list.length) { el.innerHTML = '<li class="pending">新作品準備中，敬請期待。</li>'; return; }
    el.innerHTML = list.map(function (p) {
      var a = p.images[0] || {}, b = p.images[1];
      return '<li><a class="card" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
        '<figure class="card-img ai-img">' + imgTag(a, '(min-width:768px) 33vw, 50vw') + badgeAI(a) +
        (b ? imgTag(b, '(min-width:768px) 33vw, 50vw', false, 'alt-img') + badgeAI(b) : '') +
        (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') + '</figure>' +
        '<h4>' + esc(p.name) + '</h4>' + priceBlock(p, data.settings, false) + '</a></li>';
    }).join('');
  }

  /* 購買須知是全站共用區塊，原文在 product.html 的 template，不寫進 products.json。 */
  function purchaseNoticeHtml() {
    var tpl = document.getElementById('purchase-notice-tpl');
    return tpl ? tpl.innerHTML : '';
  }

  function buyButton(p, s) {
    var url = p.buy_url || s.default_buy_url;
    if (url) return '<a class="btn btn-primary btn-buy" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(s.buy_label) + '</a>';
    return '<span class="btn btn-buy" role="button" aria-disabled="true">' + esc(s.buy_pending_label) + '</span>' +
      '<p class="note buy-note">付款方式確定後就會開放訂購，想先預訂可以到<a href="contact.html">聯絡我們</a>。</p>';
  }

  function renderProduct(el, data) {
    var id = new URLSearchParams(location.search).get('id');
    var p = data.products.filter(function (x) { return x.id === id; })[0];
    if (!p) { el.innerHTML = '<div class="section"><h2>找不到這個商品</h2><p><a href="index.html#bags">回到所有編織包 →</a></p></div>'; return; }
    document.title = p.name + '｜鈎鈎 Date';
    var hasAI = p.images.some(function (i) { return i.ai; });
    var figs = p.images.map(function (im, i) {
      return '<figure class="ai-img" id="img-' + (i + 1) + '">' + imgTag(im, '(min-width:1200px) 58vw, 100vw', i === 0) + badgeAI(im) + '</figure>';
    }).join('');
    var thumbs = p.images.map(function (im, i) {
      return '<li><button type="button" data-i="' + i + '"' + (i === 0 ? ' aria-current="true"' : '') + ' aria-label="第 ' + (i + 1) + ' 張">' +
        '<img src="' + esc(im.src) + '" alt="" loading="lazy"></button></li>';
    }).join('');
    var dots = p.images.map(function (_, i) { return '<span' + (i === 0 ? ' class="on"' : '') + '></span>'; }).join('');
    var det = p.details || {};
    var details = Object.keys(det).map(function (k, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + esc(k) + '</summary><p>' + esc(det[k]) + '</p></details>';
    }).join('');
    el.innerHTML =
      '<p class="breadcrumb"><a href="index.html#bags">編織包</a> ／ ' + esc(p.name) + '</p>' +
      '<div class="pd"><div class="pd-gallery">' +
        '<div class="gallery-track" tabindex="0" aria-label="商品照片，可左右滑動">' + figs + '</div>' +
        '<div class="dots" aria-hidden="true">' + dots + '</div><ul class="thumbs">' + thumbs + '</ul>' +
        (hasAI ? '<p class="note ai-note">＊標示 AI 生成示意圖的照片僅供穿搭參考，商品外觀、顏色與編織紋路以實拍圖為準。</p>' : '') +
      '</div><div class="pd-info">' +
        '<h3>' + esc(p.name) + (p.name_pending ? '<span class="todo">品名待定</span>' : '') + '</h3>' +
        (p.name_en ? '<p class="en">' + esc(p.name_en) + '</p>' : '') +
        priceBlock(p, data.settings, true) +
        (p.description ? '<p class="desc">' + esc(p.description) + '</p>' : '') +
        '<div class="buy">' + buyButton(p, data.settings) + '</div>' +
        purchaseNoticeHtml() +
        '<div class="pd-details">' + details + '</div>' +
      '</div></div>';
    var track = el.querySelector('.gallery-track');
    var tb = el.querySelectorAll('.thumbs button'), ds = el.querySelectorAll('.dots span');
    function mark(i) {
      tb.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      ds.forEach(function (d, j) { d.className = j === i ? 'on' : ''; });
    }
    tb.forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.i; track.scrollTo({ left: track.clientWidth * i, behavior: 'smooth' }); mark(i); }); });
    track.addEventListener('scroll', function () { mark(Math.round(track.scrollLeft / track.clientWidth)); }, { passive: true });
  }

  var grid = document.getElementById('product-grid'), pd = document.getElementById('product');
  if (!grid && !pd) return;
  load().then(function (data) { if (grid) renderGrid(grid, data); if (pd) renderProduct(pd, data); })
    .catch(function () { (grid || pd).innerHTML = '<p class="pending">商品資料載入失敗，請重新整理頁面。</p>'; });
})();
