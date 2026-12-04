// Scroll-driven frame animation: the scroll position inside .scrolly picks the frame.
// Configure in index.html: data-frames="assets/anim/frame_{i}.png" data-count="N" data-pad="3"
(function () {
  var section = document.querySelector('.scrolly');
  if (!section) return;
  var canvas = section.querySelector('.scrolly-canvas');
  var ctx = canvas.getContext('2d');
  var count = parseInt(section.dataset.count || '0', 10);
  var pattern = section.dataset.frames || '';
  var pad = parseInt(section.dataset.pad || '0', 10);
  var frames = [];
  var current = -1;

  function frameUrl(i) {
    var n = String(i);
    while (n.length < pad) n = '0' + n;
    return pattern.replace('{i}', n);
  }

  if (count > 0) {
    for (var i = 0; i < count; i++) {
      var img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(i);
      if (i === 0) img.onload = function () {
        canvas.width = this.naturalWidth;
        canvas.height = this.naturalHeight;
        current = -1;
        update();
      };
      frames.push(img);
    }
  }

  function progress() {
    var rect = section.getBoundingClientRect();
    var total = section.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return Math.min(1, Math.max(0, -rect.top / total));
  }

  // Placeholder: a drifting, spreading particle plume, drawn procedurally.
  var seeds = [];
  for (var k = 0; k < 900; k++) {
    seeds.push({ a: Math.random(), b: Math.random() * 2 - 1, c: Math.random(), s: Math.random() });
  }
  function drawPlaceholder(p) {
    var w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    var x0 = w * 0.08, y0 = h * 0.82;
    for (var j = 0; j < seeds.length; j++) {
      var sd = seeds[j];
      var t = Math.max(0, p - sd.a * 0.25);
      if (t <= 0) continue;
      var x = x0 + t * w * 0.85 * (0.75 + 0.25 * sd.c);
      var rise = Math.min(1, t * 4) * h * 0.55 * (0.5 + 0.5 * sd.c);
      var spread = t * h * 0.35 * sd.b;
      var y = y0 - rise + spread * (0.3 + 0.7 * sd.s);
      ctx.fillStyle = sd.s < 0.35 ? 'rgba(56,190,230,0.55)' : 'rgba(232,119,42,' + (0.35 + 0.4 * sd.s) + ')';
      ctx.beginPath();
      ctx.arc(x, y, 2 + 3 * sd.s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#455466';
    ctx.font = '600 34px -apple-system, Helvetica, Arial, sans-serif';
    ctx.fillText('Placeholder · t = ' + Math.round(p * 11) + ' h', 40, 60);
  }

  function update() {
    var p = progress();
    if (count > 0) {
      var idx = Math.min(count - 1, Math.floor(p * count));
      if (idx === current) return;
      var img = frames[idx];
      if (!img.complete || !img.naturalWidth) return;
      current = idx;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    } else {
      drawPlaceholder(p);
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
