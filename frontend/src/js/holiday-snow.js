/**
 * Akron Generics — December Holiday Snowfall ("Snow Month")
 * Lightweight 60fps canvas snowflake & winter shimmer overlay.
 * - Automatically active throughout December (month === 11).
 * - Non-blocking (pointer-events: none), pauses when tab is hidden,
 *   and respects prefers-reduced-motion.
 */
(function initHolidaySnow() {
  'use strict';

  var now = new Date();
  if (now.getMonth() !== 11) return; // Active only during December
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('akronHolidaySnowCanvas')) return;

  var canvas = document.createElement('canvas');
  canvas.id = 'akronHolidaySnowCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = [
    'position:fixed',
    'inset:0',
    'width:100%',
    'height:100%',
    'pointer-events:none',
    'z-index:9990'
  ].join(';');

  function mount() {
    if (!document.body) return;
    document.body.appendChild(canvas);
    startLoop();
  }

  function startLoop() {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var width = window.innerWidth;
    var height = window.innerHeight;
    var flakes = [];
    var rafId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlake(startRandomY) {
      var isFlare = Math.random() < 0.22;
      var radius = isFlare ? (2.6 + Math.random() * 2.4) : (1.3 + Math.random() * 2.1);
      return {
        x: Math.random() * width,
        y: startRandomY ? Math.random() * height : -12,
        r: radius,
        vy: 0.45 + Math.random() * 0.95,
        vx: (Math.random() - 0.5) * 0.35,
        swayAmp: 0.25 + Math.random() * 0.55,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: isFlare ? (0.55 + Math.random() * 0.35) : (0.45 + Math.random() * 0.45),
        isFlare: isFlare
      };
    }

    function populate() {
      var targetCount = width < 640 ? 28 : 54;
      flakes = [];
      for (var i = 0; i < targetCount; i++) {
        flakes.push(createFlake(true));
      }
    }

    function drawFrame() {
      if (document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.phase += f.swayFreq;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * f.swayAmp;

        if (f.y > height + 12) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        if (f.isFlare) {
          var grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.4);
          grad.addColorStop(0, 'rgba(255, 255, 255, ' + f.alpha + ')');
          grad.addColorStop(0.45, 'rgba(186, 230, 253, ' + (f.alpha * 0.48) + ')');
          grad.addColorStop(1, 'rgba(147, 197, 253, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, ' + f.alpha + ')';
          ctx.strokeStyle = 'rgba(148, 197, 248, ' + (f.alpha * 0.45) + ')';
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    resize();
    populate();
    drawFrame();

    var lastWidth = width;
    window.addEventListener('resize', function() {
      var nextWidth = window.innerWidth;
      resize();
      if (Math.abs(nextWidth - lastWidth) > 40) {
        lastWidth = nextWidth;
        populate();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
