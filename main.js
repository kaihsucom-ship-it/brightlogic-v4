(function () {
  var top = document.getElementById('top');
  var bar = document.getElementById('progress');
  function onScroll() {
    top.classList.toggle('solid', window.scrollY > 30);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- reveal ---- */
  var els = document.querySelectorAll('.statement > *, .systems .idx, .systems .sec-h, .row, .kelvin-head, .stage, .slider-wrap, .k-ticks, .work .idx, .work .sec-h, .grid figure, .also, .process > *, .steps li, .contact > *');
  els.forEach(function (el) { el.classList.add('rv'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el, i) { el.style.transitionDelay = (i % 5) * 70 + 'ms'; io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }
  setTimeout(function () {
    els.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 1.2) el.classList.add('in'); });
  }, 2200);

  /* ---- kelvin ---- */
  function kelvinToRgb(k) {
    var t = k / 100, r, g, b;
    if (t <= 66) {
      r = 255;
      g = 99.4708025861 * Math.log(t) - 161.1195681661;
      b = t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
    } else {
      r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
      g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
      b = 255;
    }
    function c(v) { return Math.max(0, Math.min(255, Math.round(v))); }
    return [c(r), c(g), c(b)];
  }
  var names = [
    [2700, '燭光 · 夜談'],
    [3000, '暖白 · 餐敘'],
    [4000, '自然 · 日常'],
    [5000, '晨白 · 工作'],
    [6500, '日光 · 清醒']
  ];
  var range = document.getElementById('kelvin-range');
  var tint = document.getElementById('tint');
  var kval = document.getElementById('kval');
  var kname = document.getElementById('kname');
  var stageImg = document.querySelector('#stage img');
  var ticks = Array.prototype.slice.call(document.querySelectorAll('.k-ticks button'));

  function nearest(k) {
    return names.reduce(function (a, b) { return Math.abs(b[0] - k) < Math.abs(a[0] - k) ? b : a; })[1];
  }
  var dimLevel = 1;
  function applyKelvin(k) {
    var rgb = kelvinToRgb(k);
    tint.style.background = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',.55)';
    // 依色溫覆蓋白平衡，讓畫面真的偏暖或偏冷
    stageImg.style.filter = 'sepia(' + (k < 3600 ? 0.35 : k < 4600 ? 0.15 : 0) + ') brightness(' + ((0.9 + (k - 2700) / 3800 * 0.18) * dimLevel).toFixed(2) + ')';
    kval.textContent = k;
    kname.textContent = nearest(k);
    ticks.forEach(function (b) { b.classList.toggle('on', Number(b.dataset.k) === Number(k)); });
    if (typeof curKelvin !== 'undefined') { curKelvin = k; }
  }

  /* ---- 情境模式 ---- */
  var scenes = {
    home:   { k: 3000, bright: 0.85, curtain: '全開', txt: '回家模式：門一開，燈亮、窗簾拉開' },
    dinner: { k: 2700, bright: 0.7,  curtain: '半開', txt: '用餐模式：2700K 暖光，只留餐桌上方的重點光' },
    movie:  { k: 2700, bright: 0.3,  curtain: '全關', txt: '觀影模式：亮度降到 30%，光只留在腳邊' },
    sleep:  { k: 2700, bright: 0.15, curtain: '全關', txt: '睡眠模式：亮度 15%，讓身體開始想睡' }
  };
  var scBtns = Array.prototype.slice.call(document.querySelectorAll('.sc-row button'));
  var vBright = document.getElementById('v-bright');
  var mBright = document.getElementById('m-bright');
  var vCurtain = document.getElementById('v-curtain');
  var mCurtain = document.getElementById('m-curtain');
  var curtainW = { '全開': 100, '半開': 50, '全關': 6 };
  function setScene(key) {
    var s = scenes[key]; if (!s) return;
    dimLevel = s.bright;
    range.value = s.k;
    applyKelvin(s.k);
    if (vBright) vBright.textContent = Math.round(s.bright * 100) + '%';
    if (mBright) mBright.style.width = Math.round(s.bright * 100) + '%';
    if (vCurtain) vCurtain.textContent = s.curtain;
    if (mCurtain) mCurtain.style.width = curtainW[s.curtain] + '%';
    scBtns.forEach(function (b) { b.classList.toggle('on', b.dataset.scene === key); });
  }
  scBtns.forEach(function (b) { b.addEventListener('click', function () { setScene(b.dataset.scene); }); });
  if (range) range.addEventListener('input', function () { scBtns.forEach(function (b) { b.classList.remove('on'); }); });
  setScene('home');
  range.addEventListener('input', function () { applyKelvin(Number(range.value)); });
  ticks.forEach(function (b) {
    b.addEventListener('click', function () {
      range.value = b.dataset.k;
      applyKelvin(Number(b.dataset.k));
    });
  });
  applyKelvin(Number(range.value));


  /* ---- loader + hero reveal ---- */
  window.addEventListener('load', function () {
    setTimeout(function () {
      var l = document.getElementById('loader');
      if (l) l.classList.add('out');
      document.documentElement.classList.add('ready');
    }, 650);
  });
  setTimeout(function () {
    var l = document.getElementById('loader');
    if (l) l.classList.add('out');
    document.documentElement.classList.add('ready');
  }, 2600);

  /* ---- cursor light（跟著滑鼠走的暖光） ---- */
  var cl = document.getElementById('clight');
  var tx = window.innerWidth / 2, ty = window.innerHeight / 2, cx = tx, cy = ty;
  var curKelvin = 3000;
  window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
  function rgbOf(k) { return kelvinToRgb(k); }
  function loop() {
    cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
    if (cl) {
      cl.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)';
      var r = rgbOf(curKelvin), a = (0.30 + (6500 - curKelvin) / 3800 * 0.32).toFixed(2);
      cl.style.background = 'radial-gradient(circle,rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',' + a + '),rgba(' + r[0] + ',' + r[1] + ',' + r[2] + ',0) 62%)';
    }
    requestAnimationFrame(loop);
  }
  loop();

  /* ---- 宣言文字逐字點亮（隨捲動） ---- */
  var stH = document.querySelector('.st-h');
  if (stH) {
    var walk = function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split('').forEach(function (ch) {
          var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; frag.appendChild(s);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        Array.prototype.slice.call(node.childNodes).forEach(walk);
      }
    };
    walk(stH);
    var chars = Array.prototype.slice.call(stH.querySelectorAll('.ch'));
    var scrub = function () {
      var r = stH.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.45);
      p = Math.max(0, Math.min(1, p));
      var n = Math.round(p * chars.length);
      chars.forEach(function (c, i) { c.classList.toggle('on', i < n); });
    };
    window.addEventListener('scroll', scrub, { passive: true });
    scrub();
  }

  /* ---- hero 圖片視差 ---- */
  var heroImg = document.querySelector('.hero-img img');
  var hero = document.getElementById('hero');
  if (heroImg && hero) {
    var px = function () {
      if (window.innerWidth < 860) { heroImg.style.transform = ''; return; }
      var y = window.scrollY;
      heroImg.style.transform = 'scale(1.08) translateY(' + (y * 0.14).toFixed(1) + 'px)';
    };
    window.addEventListener('scroll', px, { passive: true });
  }

  /* ---- form ---- */
  var f = document.getElementById('cf'), msg = document.getElementById('fmsg');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = f.name.value.trim(), p = f.phone.value.trim();
    if (!n || !p) { msg.textContent = '請填寫姓名與聯絡電話。'; return; }
    msg.textContent = '已收到，' + n + ' 您好。我們會在上班時間與您聯絡。';
    f.reset();
  });

  /* ---- lightbox ---- */
  var lb = document.getElementById('lb'), lbImg = document.getElementById('lb-img'), lbCap = document.getElementById('lb-cap');
  var lbX = document.getElementById('lb-x');
  function openLb(fig) {
    var im = fig.querySelector('img'); if (!im) return;
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt || '';
    var cap = fig.querySelector('figcaption');
    lbCap.textContent = cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '';
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbX.focus();
  }
  function closeLb() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  Array.prototype.forEach.call(document.querySelectorAll('.grid figure'), function (fig) {
    fig.addEventListener('click', function () { openLb(fig); });
  });
  if (lb) {
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    lbX.addEventListener('click', closeLb);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  }

  var y = document.getElementById('y');
  if (y) y.textContent = new Date().getFullYear();
})();
