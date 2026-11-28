/*
 * disk-scenes.js
 * Small canvas animations of protoplanetary disks and planet formation.
 *
 * Usage: <canvas class="disk-scene" data-scene="NAME"></canvas>
 * Scenes: "disk" (hero), "cpd", "pair", "vortex", "merger".
 * Add data-interactive to let the cursor tilt the view.
 *
 * Animations pause when off screen and render a single still frame
 * when the visitor prefers reduced motion.
 */
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- helpers ---------- */

  function rand(a, b) { return a + Math.random() * (b - a); }

  function gauss() {
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }

  function wrap(a) {
    a = (a + Math.PI) % TAU;
    if (a < 0) a += TAU;
    return a - Math.PI;
  }

  /* inner (hot) -> outer (cold) colour ramp, loosely like ALMA "afmhot" images */
  var WARM = [
    [0.00, [255, 248, 230]],
    [0.20, [255, 206, 128]],
    [0.45, [248, 146, 70]],
    [0.70, [214, 84, 82]],
    [1.00, [128, 66, 150]]
  ];
  var COOL = [
    [0.00, [220, 246, 255]],
    [0.50, [120, 200, 235]],
    [1.00, [70, 110, 200]]
  ];

  function ramp(stops, t) {
    t = Math.max(0, Math.min(1, t));
    for (var i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        var a = stops[i - 1], b = stops[i];
        var f = (t - a[0]) / (b[0] - a[0]);
        return 'rgb(' +
          Math.round(a[1][0] + (b[1][0] - a[1][0]) * f) + ',' +
          Math.round(a[1][1] + (b[1][1] - a[1][1]) * f) + ',' +
          Math.round(a[1][2] + (b[1][2] - a[1][2]) * f) + ')';
      }
    }
    var l = stops[stops.length - 1][1];
    return 'rgb(' + l[0] + ',' + l[1] + ',' + l[2] + ')';
  }

  function makeStars(n) {
    var s = [];
    for (var i = 0; i < n; i++) {
      s.push({ x: Math.random(), y: Math.random(), r: Math.random() < 0.08 ? rand(1, 1.6) : rand(0.3, 0.9), p: rand(0, TAU), f: rand(0.4, 1.6) });
    }
    return s;
  }

  function drawStars(ctx, S, stars) {
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      ctx.globalAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(S.t * st.f + st.p));
      ctx.fillRect(st.x * S.w, st.y * S.h, st.r, st.r);
    }
    ctx.globalAlpha = 1;
  }

  function background(ctx, S, cx, cy) {
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(S.w, S.h) * 0.75);
    g.addColorStop(0, '#141a36');
    g.addColorStop(0.55, '#0a0f24');
    g.addColorStop(1, '#05070f');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S.w, S.h);
  }

  function glow(ctx, x, y, r, inner, outer) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(0.25, outer);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  /* ---------- generic disk with embedded planets ---------- */

  /*
   * opts:
   *   n          particle count
   *   planets    [{r, phi, h}]  orbital radius (disk units), phase, aspect ratio for the wake
   *   gaps       [{r, w, depth}] surface-density gaps
   *   rings      [{r, w, amp}]   surface-density bumps
   *   incl       inclination in degrees (0 = face on)
   *   center     fraction of width for disk centre on wide canvases
   *   scale      disk radius as fraction of the limiting dimension
   *   omega      angular speed at r = 1 (rad/s)
   *   orbits     draw faint orbit lines for planets
   *   extra      function(ctx, S, proj, view) drawn after the disk
   */
  function makeDisk(opts) {
    return function (S) {
      var parts = [];
      var stars = makeStars(opts.stars || 160);
      var rin = opts.rin || 0.08, rout = opts.rout || 1.05;
      var omega0 = opts.omega || 0.2;

      function sigma(r) {
        var s = Math.pow(r, -0.5) * Math.exp(-Math.pow(r / (rout * 0.92), 6));
        (opts.gaps || []).forEach(function (g) {
          s *= 1 - g.depth * Math.exp(-Math.pow(r - g.r, 2) / (2 * g.w * g.w));
        });
        (opts.rings || []).forEach(function (g) {
          s *= 1 + g.amp * Math.exp(-Math.pow(r - g.r, 2) / (2 * g.w * g.w));
        });
        return s;
      }

      var smax = 0, k;
      for (k = 0; k <= 400; k++) {
        var rr = rin + (rout - rin) * k / 400;
        smax = Math.max(smax, sigma(rr) * rr);
      }
      while (parts.length < opts.n) {
        var r = rand(rin, rout);
        if (Math.random() * smax > sigma(r) * r) continue;
        var t = (r - rin) / (rout - rin);
        parts.push({
          r: r,
          th: rand(0, TAU),
          z: gauss() * 0.018 * Math.pow(r, 1.25),
          w: Math.max(Math.pow(r, -1.5), 0) * omega0,
          s: rand(0.7, 1.7),
          a: rand(0.35, 0.85),
          c: ramp(WARM, Math.pow(t, 0.8))
        });
      }
      parts.forEach(function (p) { p.w = omega0 * Math.pow(Math.max(p.r, 0.16), -1.5); });

      var planets = (opts.planets || []).map(function (p) {
        return { r: p.r, phi: p.phi, h: p.h || 0.06, w: omega0 * Math.pow(p.r, -1.5), size: p.size || 1 };
      });

      function wakeBoost(p) {
        var b = 0;
        for (var i = 0; i < planets.length; i++) {
          var pl = planets[i];
          var g = Math.pow(p.r / pl.r, 1.5) - 1;
          var ag = Math.abs(g);
          var phiw = pl.phi - (0.55 / pl.h) * g * ag / (ag + 0.06);
          var d = Math.abs(wrap(p.th - phiw)) * p.r;
          var width = 0.018 + 0.06 * ag;
          var dr = Math.abs(p.r - pl.r);
          b += Math.exp(-(d * d) / (width * width)) * Math.exp(-dr / 0.3);
        }
        return b;
      }

      return {
        draw: function (ctx, dt) {
          var wide = S.w > 640;
          var cx = S.w * (wide ? (opts.center || 0.5) : 0.5);
          var cy = S.h * (opts.cy || 0.5);
          var incl = (opts.incl || 0) + (opts.interactive ? S.my * 10 : 0);
          var ci = Math.cos(incl * Math.PI / 180), si = Math.sin(incl * Math.PI / 180);
          var pa = (opts.pa || 0) + (opts.interactive ? S.mx * 0.22 : 0);
          var cp = Math.cos(pa), sp = Math.sin(pa);
          var R = Math.min(S.w * (wide ? (opts.scale || 0.42) : 0.46), (S.h * 0.46) / Math.max(ci, 0.35));
          if (opts.scaleH) R = Math.min(R, S.h * opts.scaleH);

          function proj(x, y, z) {
            var sx = x, sy = y * ci - z * si;
            return [cx + R * (sx * cp - sy * sp), cy + R * (sx * sp + sy * cp)];
          }
          var view = { cx: cx, cy: cy, R: R, ci: ci, si: si, proj: proj };

          background(ctx, S, cx, cy);
          drawStars(ctx, S, stars);

          for (k = 0; k < planets.length; k++) planets[k].phi += planets[k].w * dt;

          if (opts.orbits) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = 'rgba(160,200,255,0.18)';
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 5]);
            for (k = 0; k < planets.length; k++) {
              ctx.beginPath();
              for (var j = 0; j <= 96; j++) {
                var a = TAU * j / 96;
                var q = proj(planets[k].r * Math.cos(a), planets[k].r * Math.sin(a), 0);
                if (j === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
              }
              ctx.stroke();
            }
            ctx.setLineDash([]);
          }

          ctx.globalCompositeOperation = 'lighter';
          var px = Math.max(0.8, R / 330);

          /* two passes: far half, star, near half (keeps the star "inside" the disk) */
          for (var pass = 0; pass < 2; pass++) {
            for (var i = 0; i < parts.length; i++) {
              var p = parts[i];
              if (pass === 0) p.th += p.w * dt;
              var x = p.r * Math.cos(p.th), y = p.r * Math.sin(p.th);
              if ((pass === 0) !== (y < 0)) continue;
              var q2 = proj(x, y, p.z);
              var al = p.a * (1 + 1.8 * wakeBoost(p));
              ctx.globalAlpha = al > 1 ? 1 : al;
              ctx.fillStyle = p.c;
              var s = p.s * px;
              ctx.fillRect(q2[0] - s / 2, q2[1] - s / 2, s, s);
            }
            if (pass === 0) {
              ctx.globalAlpha = 1;
              glow(ctx, cx, cy, R * 0.22, 'rgba(255,250,235,1)', 'rgba(255,190,110,0.35)');
              glow(ctx, cx, cy, R * 0.05, 'rgba(255,255,255,1)', 'rgba(255,240,210,0.8)');
            }
          }

          /* planets with a small circumplanetary glow */
          ctx.globalAlpha = 1;
          for (k = 0; k < planets.length; k++) {
            var pl = planets[k];
            var pp = proj(pl.r * Math.cos(pl.phi), pl.r * Math.sin(pl.phi), 0);
            glow(ctx, pp[0], pp[1], R * 0.07 * pl.size, 'rgba(190,235,255,0.95)', 'rgba(120,190,255,0.28)');
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#eaf7ff';
            ctx.beginPath();
            ctx.arc(pp[0], pp[1], Math.max(1.6, R * 0.009 * pl.size), 0, TAU);
            ctx.fill();
            ctx.globalCompositeOperation = 'lighter';
          }

          if (opts.extra) opts.extra(ctx, S, dt, view);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      };
    };
  }

  /* ---------- scenes ---------- */

  var SCENES = {};

  /* Hero: inclined disk with two gap-opening planets and their spiral wakes */
  SCENES.disk = makeDisk({
    n: 3600,
    incl: 62,
    pa: -0.18,
    center: 0.64,
    scale: 0.4,
    omega: 0.22,
    interactive: true,
    planets: [{ r: 0.40, phi: 0.7, h: 0.055 }, { r: 0.70, phi: 3.6, h: 0.065, size: 1.15 }],
    gaps: [{ r: 0.40, w: 0.028, depth: 0.93 }, { r: 0.70, w: 0.045, depth: 0.95 }],
    rings: [{ r: 0.50, w: 0.03, amp: 0.9 }, { r: 0.84, w: 0.04, amp: 0.8 }],
    stars: 220
  });

  /* Planet pair sharing a common gap, near a 2:1 period ratio */
  SCENES.pair = makeDisk({
    n: 2600,
    incl: 28,
    pa: 0.3,
    center: 0.5,
    scale: 0.44,
    omega: 0.26,
    orbits: true,
    planets: [{ r: 0.42, phi: 0.2, h: 0.05 }, { r: 0.665, phi: 2.4, h: 0.06, size: 1.2 }],
    gaps: [{ r: 0.545, w: 0.11, depth: 0.96 }],
    rings: [{ r: 0.80, w: 0.035, amp: 1.2 }],
    stars: 120
  });

  /* Ring with an anticyclonic vortex trapping dust (crescent) */
  SCENES.vortex = function (S) {
    var rv = 0.62, aphi = 0.75, ar = 0.07, omega0 = 0.22;
    var phiv = 0.8;
    var dust = [];
    for (var i = 0; i < 900; i++) {
      var kk = Math.pow(Math.random(), 1.6);
      dust.push({ k: kk, psi: rand(0, TAU), wpsi: 0.9 + 0.3 * Math.random(), s: rand(0.8, 2), a: rand(0.4, 0.95), c: ramp(WARM, 0.15 + 0.35 * kk) });
    }
    var base = makeDisk({
      n: 2200,
      incl: 30,
      pa: -0.2,
      center: 0.5,
      scale: 0.44,
      omega: omega0,
      rings: [{ r: rv, w: 0.06, amp: 1.0 }],
      gaps: [{ r: 0.42, w: 0.05, depth: 0.7 }],
      stars: 120,
      extra: function (ctx, S2, dt, view) {
        phiv += omega0 * Math.pow(rv, -1.5) * dt;
        ctx.globalCompositeOperation = 'lighter';
        var px = Math.max(0.8, view.R / 330);
        for (var j = 0; j < dust.length; j++) {
          var d = dust[j];
          d.psi += d.wpsi * dt;
          var r = rv + d.k * ar * Math.sin(d.psi);
          var ph = phiv + d.k * aphi * Math.cos(d.psi);
          var q = view.proj(r * Math.cos(ph), r * Math.sin(ph), 0);
          ctx.globalAlpha = d.a * (1 - 0.5 * d.k);
          ctx.fillStyle = d.c;
          var s = d.s * px;
          ctx.fillRect(q[0] - s / 2, q[1] - s / 2, s, s);
        }
        var c = view.proj(rv * Math.cos(phiv), rv * Math.sin(phiv), 0);
        ctx.globalAlpha = 0.5;
        glow(ctx, c[0], c[1], view.R * 0.16, 'rgba(255,210,140,0.55)', 'rgba(255,150,80,0.12)');
        ctx.globalAlpha = 1;
      }
    });
    return base(S);
  };

  /* Circumplanetary disk fed by meridional inflow from above and below */
  SCENES.cpd = function (S) {
    var stars = makeStars(120);
    var disk = [], inflow = [], outflow = [], i;
    for (i = 0; i < 1100; i++) {
      var r = 0.06 + Math.pow(Math.random(), 0.8) * 0.42;
      disk.push({ r: r, th: rand(0, TAU), z: gauss() * 0.012 * r * 3, w: 0.9 * Math.pow(Math.max(r, 0.09), -1.5) * 0.12, s: rand(0.7, 1.6), a: rand(0.35, 0.85), c: ramp(WARM, r / 0.5) });
    }
    function spawnIn(p, fresh) {
      p.u = fresh ? Math.random() : 0;
      p.az = rand(0, TAU);
      p.pol = rand(0.12, 0.7);
      p.side = Math.random() < 0.5 ? 1 : -1;
      p.rend = rand(0.15, 0.45);
      p.sp = rand(0.12, 0.2);
      p.s = rand(0.8, 1.6);
      p.c = ramp(COOL, Math.random() * 0.6);
    }
    for (i = 0; i < 520; i++) { var q = {}; spawnIn(q, true); inflow.push(q); }
    function spawnOut(p, fresh) {
      p.u = fresh ? Math.random() : 0;
      p.az = rand(0, TAU);
      p.z = gauss() * 0.01;
      p.sp = rand(0.08, 0.14);
      p.s = rand(0.7, 1.3);
    }
    for (i = 0; i < 260; i++) { var o = {}; spawnOut(o, true); outflow.push(o); }

    return {
      draw: function (ctx, dt) {
        var cx = S.w * 0.5, cy = S.h * 0.5;
        var incl = 74 + S.my * 6;
        var ci = Math.cos(incl * Math.PI / 180), si = Math.sin(incl * Math.PI / 180);
        var R = Math.min(S.w * 0.46, S.h * 0.62);
        function proj(x, y, z) { return [cx + R * x, cy + R * (y * ci - z * si)]; }

        background(ctx, S, cx, cy);
        drawStars(ctx, S, stars);
        ctx.globalCompositeOperation = 'lighter';
        var px = Math.max(0.8, R / 300);
        var j, p, pt, s;

        for (var pass = 0; pass < 2; pass++) {
          for (j = 0; j < disk.length; j++) {
            p = disk[j];
            if (pass === 0) p.th += p.w * dt * 6;
            var x = p.r * Math.cos(p.th), y = p.r * Math.sin(p.th);
            if ((pass === 0) !== (y < 0)) continue;
            pt = proj(x, y, p.z);
            ctx.globalAlpha = p.a;
            ctx.fillStyle = p.c;
            s = p.s * px;
            ctx.fillRect(pt[0] - s / 2, pt[1] - s / 2, s, s);
          }
          if (pass === 0) {
            ctx.globalAlpha = 1;
            glow(ctx, cx, cy, R * 0.16, 'rgba(255,245,225,1)', 'rgba(255,170,90,0.4)');
          }
        }

        /* inflow: gas falls from high latitudes onto the disk */
        for (j = 0; j < inflow.length; j++) {
          p = inflow[j];
          p.u += p.sp * dt;
          if (p.u >= 1) spawnIn(p, false);
          var e = p.u * p.u * (3 - 2 * p.u);
          var rad = 1.05 + (p.rend - 1.05) * e;
          var pol = p.pol + (Math.PI / 2 - p.pol) * Math.pow(e, 1.4);
          var az = p.az + 1.2 * e;
          var X = rad * Math.sin(pol) * Math.cos(az);
          var Y = rad * Math.sin(pol) * Math.sin(az);
          var Z = p.side * rad * Math.cos(pol);
          pt = proj(X, Y, Z);
          var fade = Math.min(1, p.u * 5) * Math.min(1, (1 - p.u) * 6);
          ctx.globalAlpha = 0.55 * fade;
          ctx.fillStyle = p.c;
          s = p.s * px;
          ctx.fillRect(pt[0] - s / 2, pt[1] - s / 2, s, s);
        }

        /* midplane outflow beyond the disk edge */
        for (j = 0; j < outflow.length; j++) {
          p = outflow[j];
          p.u += p.sp * dt;
          if (p.u >= 1) spawnOut(p, false);
          var rr = 0.45 + 0.6 * p.u;
          var a2 = p.az + 0.4 * p.u;
          pt = proj(rr * Math.cos(a2), rr * Math.sin(a2), p.z);
          ctx.globalAlpha = 0.45 * Math.min(1, p.u * 6) * (1 - p.u);
          ctx.fillStyle = '#ffd3a0';
          s = p.s * px;
          ctx.fillRect(pt[0] - s / 2, pt[1] - s / 2, s, s);
        }

        ctx.globalAlpha = 1;
        glow(ctx, cx, cy, R * 0.07, 'rgba(255,255,255,1)', 'rgba(255,220,170,0.9)');
        ctx.globalCompositeOperation = 'source-over';
      }
    };
  };

  /* Two planets spiral together, merge, and throw off debris */
  SCENES.merger = function (S) {
    var stars = makeStars(140);
    var T = 10, t0 = 2.6;
    var debris = [];
    var spawned = false;
    var clock = 0;

    function bodies(t, unit) {
      var r1 = 0.075 * unit, r2 = 0.058 * unit;
      var f = Math.min(t / t0, 1);
      var d0 = 0.62 * unit;
      var d = (r1 + r2) * 0.92 + (d0 - (r1 + r2) * 0.92) * Math.pow(1 - f, 1.4);
      var th = 0.4 + 3.0 * Math.pow(f, 1.8);
      var m1 = 1.6, m2 = 1;
      return {
        r1: r1, r2: r2, th: th,
        x1: -(m2 / (m1 + m2)) * d * Math.cos(th), y1: -(m2 / (m1 + m2)) * d * Math.sin(th),
        x2: (m1 / (m1 + m2)) * d * Math.cos(th), y2: (m1 / (m1 + m2)) * d * Math.sin(th)
      };
    }

    function planet(ctx, x, y, r, c1, c2) {
      var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }

    return {
      draw: function (ctx, dt) {
        clock += dt;
        if (clock > T) { clock = 0; debris = []; spawned = false; }
        var cx = S.w * 0.5, cy = S.h * 0.5;
        var unit = Math.min(S.w, S.h * 1.4) * 0.6;

        background(ctx, S, cx, cy);
        drawStars(ctx, S, stars);

        var b = bodies(clock, unit);
        var rm = Math.pow(Math.pow(b.r1, 3) + Math.pow(b.r2, 3), 1 / 3);
        var GM = 0.5 * rm * Math.pow(unit * 0.55, 2);

        if (clock < t0) {
          planet(ctx, cx + b.x1, cy + b.y1, b.r1, '#ffd9a8', '#8a4a2a');
          planet(ctx, cx + b.x2, cy + b.y2, b.r2, '#cfe9ff', '#2f5f8f');
        } else {
          if (!spawned) {
            spawned = true;
            var nx = Math.cos(b.th), ny = Math.sin(b.th);
            for (var i = 0; i < 520; i++) {
              var ang = Math.atan2(ny, nx) + Math.PI / 2 + gauss() * 0.9 + (Math.random() < 0.5 ? Math.PI : 0);
              var vesc = Math.sqrt(2 * GM / rm);
              var v = vesc * rand(0.45, 1.25);
              var ox = (b.x1 + b.x2) / 2 * 0.2 + gauss() * rm * 0.3;
              var oy = (b.y1 + b.y2) / 2 * 0.2 + gauss() * rm * 0.3;
              var rr = Math.sqrt(ox * ox + oy * oy) || 1;
              ox = ox / rr * rm * 1.02; oy = oy / rr * rm * 1.02;
              debris.push({ x: ox, y: oy, vx: v * Math.cos(ang) + 0.3 * v * ox / rm, vy: v * Math.sin(ang) + 0.3 * v * oy / rm, s: rand(0.8, 2.2), life: rand(0.6, 1) });
            }
          }
          var age = clock - t0;
          var heat = Math.exp(-age / 2.2);
          ctx.globalCompositeOperation = 'lighter';
          glow(ctx, cx, cy, rm * (2.6 + 2 * heat), 'rgba(255,240,210,' + (0.5 + 0.5 * heat) + ')', 'rgba(255,130,60,' + (0.25 * heat + 0.06) + ')');
          ctx.globalCompositeOperation = 'source-over';
          planet(ctx, cx, cy, rm, heat > 0.3 ? '#fff4d6' : '#ffd9a8', heat > 0.3 ? '#e0703a' : '#7a4a3a');

          ctx.globalCompositeOperation = 'lighter';
          var fadeAll = Math.min(1, (T - clock) / 1.2);
          var sub = 3, h = dt / sub;
          for (var j = 0; j < debris.length; j++) {
            var d = debris[j];
            for (var k = 0; k < sub; k++) {
              var r2 = d.x * d.x + d.y * d.y;
              var r1 = Math.sqrt(r2);
              if (r1 < rm * 0.98) { d.dead = true; break; }
              var acc = GM / (r2 * r1);
              d.vx -= acc * d.x * h; d.vy -= acc * d.y * h;
              d.x += d.vx * h; d.y += d.vy * h;
            }
            if (d.dead) continue;
            var cool = Math.min(1, age / 3.5);
            ctx.globalAlpha = 0.8 * d.life * fadeAll;
            ctx.fillStyle = ramp(WARM, 0.1 + 0.75 * cool * d.life);
            ctx.fillRect(cx + d.x - d.s / 2, cy + d.y - d.s / 2, d.s, d.s);
          }
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    };
  };

  /* ---------- runner ---------- */

  function setup(canvas) {
    var factory = SCENES[canvas.getAttribute('data-scene')];
    if (!factory || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var S = { w: 0, h: 0, t: 0, mx: 0, my: 0, tmx: 0, tmy: 0 };
    var scene = factory(S);
    var running = false, visible = false, raf = 0, last = 0;

    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      S.w = r.width; S.h = r.height;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) scene.draw(ctx, 0);
    }

    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      S.t += dt;
      S.mx += (S.tmx - S.mx) * 0.06;
      S.my += (S.tmy - S.my) * 0.06;
      scene.draw(ctx, dt);
      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion || document.hidden || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }

    if (canvas.hasAttribute('data-interactive')) {
      var host = canvas.parentElement || canvas;
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect();
        S.tmx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        S.tmy = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
      host.addEventListener('pointerleave', function () { S.tmx = 0; S.tmy = 0; });
    }

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize);
    resize();

    if (reduceMotion) {
      /* advance the simulation a little so the still frame looks settled */
      for (var i = 0; i < 90; i++) scene.draw(ctx, 1 / 30);
      return;
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { rootMargin: '80px' }).observe(canvas);
    } else {
      visible = true;
      start();
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
  }

  /* ---------- scroll reveal ---------- */

  function setupReveal() {
    var els = document.querySelectorAll('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add('is-visible');
      return;
    }
    var vh = window.innerHeight || 800;
    for (var k = 0; k < els.length; k++) {
      if (els[k].getBoundingClientRect().top < vh) els[k].classList.add('is-visible');
    }
    document.documentElement.classList.add('js-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    for (var j = 0; j < els.length; j++) {
      if (!els[j].classList.contains('is-visible')) io.observe(els[j]);
    }
  }

  function init() {
    var canvases = document.querySelectorAll('canvas.disk-scene');
    for (var i = 0; i < canvases.length; i++) setup(canvases[i]);
    setupReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
