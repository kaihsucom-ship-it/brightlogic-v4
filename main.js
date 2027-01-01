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
  var els = document.querySelectorAll('.statement > *, .systems .idx, .systems .sec-h, .row, .kelvin-head, .stage, .slider-wrap, .k-ticks, .work .idx, .work .sec-h, .grid figure, .also, .contact > *');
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
  function applyKelvin(k) {
    var rgb = kelvinToRgb(k);
    tint.style.background = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',.55)';
    // 依色溫覆蓋白平衡，讓畫面真的偏暖或偏冷
    stageImg.style.filter = 'sepia(' + (k < 3600 ? 0.35 : k < 4600 ? 0.15 : 0) + ') brightness(' + (0.9 + (k - 2700) / 3800 * 0.18) + ')';
    kval.textContent = k;
    kname.textContent = nearest(k);
    ticks.forEach(function (b) { b.classList.toggle('on', Number(b.dataset.k) === Number(k)); });
  }
  range.addEventListener('input', function () { applyKelvin(Number(range.value)); });
  ticks.forEach(function (b) {
    b.addEventListener('click', function () {
      range.value = b.dataset.k;
      applyKelvin(Number(b.dataset.k));
    });
  });
  applyKelvin(Number(range.value));

  /* ---- form ---- */
  var f = document.getElementById('cf'), msg = document.getElementById('fmsg');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = f.name.value.trim(), p = f.phone.value.trim();
    if (!n || !p) { msg.textContent = '請填寫姓名與聯絡電話。'; return; }
    msg.textContent = '已收到，' + n + ' 您好。我們會在上班時間與您聯絡。';
    f.reset();
  });

  var y = document.getElementById('y');
  if (y) y.textContent = new Date().getFullYear();
})();
