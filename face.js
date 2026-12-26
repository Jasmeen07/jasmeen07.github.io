/* Procedural dot-girl portrait source integrated into glimpse.js's native ./face --track code-wall layer */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const W = 430;
  const H = 590;
  const R = Math.random;
  const pts = [];
  const add = (px, py, pz, nx, ny, nz, v, part = 0) => {
    const l = Math.hypot(nx, ny, nz) || 1;
    pts.push({ x: px, y: py, z: pz, nx: nx / l, ny: ny / l, nz: nz / l, v, part });
  };
  function ball(n, cx, cy, cz, rx, ry, rz, v, keep) {
    for (let i = 0; i < n;) {
      const u = R() * 2 - 1, a = R() * 6.283, m = Math.sqrt(1 - u * u);
      const X = m * Math.cos(a), Z = m * Math.sin(a);
      if (keep && !keep(X, u, Z)) continue;
      i++;
      add(cx + X * rx, cy + u * ry, cz + Z * rz, X / rx, u / ry, Z / rz, v);
    }
  }
  // Head, hair volume, top bun, neck, shoulders
  ball(2600, 0, -70, 0, 80, 104, 78, 1.0, (X, Y, Z) => !(Z < 0));
  ball(3400, 0, -86, -6, 96, 106, 94, 1.15, (X, Y, Z) => Z < 0.3 || Y < -0.55 + X * X * 0.35);
  ball(1200, 6, -206, -30, 56, 42, 52, 1.25);
  ball(750, 0, 55, -8, 34, 62, 32, 0.85, (X, Y) => Math.abs(Y) < 0.8);
  ball(3200, 0, 235, -14, 210, 140, 80, 0.9, (X, Y, Z) => Y < 0.08 && !(Z > 0 && Math.abs(X * 210) < -(Y * 140 + 90) * 0.7));
  // Collar + hair tendrils
  for (let i = 0; i < 850; i++) {
    const e = i % 2 ? 1 : -1, t = R(), j = R() * 4 - 2;
    add(e * (26 + t * 24) + j, 88 + t * 80, 66 + j, 0, -0.3, 1, 1.65);
    add(e * (50 - t * 46) + j, 168 - t * 22 + j, 70, 0, 0, 1, 1.65);
    add(e * (84 + Math.sin(t * 9) * 9) + j * 2, -105 + t * (e > 0 ? 185 : 150), 34 - t * 14, e * 0.5, 0, 1, 1.3);
  }
  // Leaves in bun
  for (const [lx, ly, an] of [[82, -190, -0.6], [100, -160, 0.3], [70, -215, -1.3], [104, -200, -0.9]]) {
    for (let i = 0; i < 180; i++) {
      const t = R() * 2 - 1, w = (R() * 2 - 1) * (1 - t * t) * 11;
      add(lx + Math.cos(an) * t * 26 - Math.sin(an) * w, ly + Math.sin(an) * t * 26 + Math.cos(an) * w, 55, 0, 0, 1, Math.abs(w) < 1.5 ? 2 : 1.5);
    }
  }
  // Glasses band
  for (let i = 0; i < 1600; i++) {
    const a = (R() * 2 - 1) * 1.2, e = R(), edge = i < 650;
    const y = edge ? (i % 2 ? -98 : -70 + Math.exp(-a * a * 60) * -9) : -98 + e * 28;
    add(Math.sin(a) * 90, y, Math.cos(a) * 90, Math.sin(a), 0, Math.cos(a), edge ? 2.1 : 0.9, 1);
  }

  // 34 3D anatomical anchors so glimpse.js's CV tracking wireframe locks onto her real silhouette.
  const anchors = [
    // Left face/glasses/hair (x < 0 -> blob0)
    [-76, -86, 52], [-66, -98, 62], [-44, -98, 78], [-22, -98, 86],
    [-66, -72, 62], [-36, -68, 82], [-80, -34, 42], [-84, 18, 32],
    [-62, -140, 48], [-54, 108, 64], [-108, 178, 22], [-72, 200, 32],
    // Right face/glasses/hair/bun leaves (x > 0 -> blob1)
    [76, -86, 52], [66, -98, 62], [44, -98, 78], [22, -98, 86],
    [66, -72, 62], [36, -68, 82], [82, -34, 42], [86, 18, 32],
    [68, -142, 48], [90, -184, 52], [54, 108, 64], [108, 178, 22],
    // Center spine/bun/bridge/collar (x ~ 0 -> blob2)
    [6, -236, -12], [-22, -198, -14], [32, -198, -14], [0, -146, 58],
    [0, -98, 90], [0, -76, 90], [0, -32, 82], [0, 8, 74],
    [0, 56, 30], [0, 146, 70],
  ];

  const surface = document.createElement("canvas");
  surface.width = W;
  surface.height = H;
  const ctx = surface.getContext("2d");

  let mx = 0;
  let lastNow = 0;
  let currentYaw = 0;
  addEventListener("pointermove", (e) => {
    mx = e.clientX / Math.max(1, innerWidth) - 0.5;
  }, { passive: true });

  const SCALE = 1.05;
  const CY = H * 0.52;
  const project = (x, y, z, yaw, breath) => {
    const C = Math.cos(yaw), S = Math.sin(yaw);
    return [(W / 2 + (x * C + z * S) * SCALE) / W, (CY + (y + breath) * SCALE) / H];
  };

  const trackFrames = Array.from({ length: 1 }, () => anchors.map(([x, y, z]) => project(x, y, z, 0, 0)));
  const liveFrame = anchors.map(([x, y, z]) => project(x, y, z, 0, 0));

  function drawFrame(now = performance.now()) {
    lastNow = now;
    const t = now / 1000;
    const targetYaw = mx * 0.45 + Math.sin(t * 0.65) * 0.16;
    currentYaw += (targetYaw - currentYaw) * 0.08;
    const breath = Math.sin(t * 1.15) * 3.5;
    const C = Math.cos(currentYaw), S = Math.sin(currentYaw);
    const glintX = ((t * 0.9) % 3.6) * 180 - 160;

    // Paint black background so makeCodifier maps luminance cleanly to glyph brightness.
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < pts.length; i++) {
      const q = pts[i];
      const nx = q.nx * C + q.nz * S;
      const nz = q.nz * C - q.nx * S;
      if (nz < -0.15) continue;
      // Smoothly taper bottom torso and side shoulders so edges never hard-crop inside the wall ellipse.
      const yFade = q.y > 120 ? Math.max(0, 1 - (q.y - 120) / 115) : 1;
      const xFade = Math.max(0, 1 - Math.max(0, Math.abs(q.x) - 118) / 88);
      const fade = yFade * xFade;
      if (fade <= 0.03) continue;
      const X = W / 2 + (q.x * C + q.z * S) * SCALE;
      const Y = CY + (q.y + breath) * SCALE;
      const glasses = q.part === 1;
      const glint = glasses && Math.abs(q.x - glintX) < 18;
      const shade = Math.max(0, -0.45 * nx - 0.55 * q.ny + 0.68 * nz);
      const lum = Math.min(1, (0.24 + shade * 0.62) * q.v + (glasses ? 0.36 : 0) + (glint ? 0.45 : 0)) * fade;
      const c = Math.round(lum * 255);
      ctx.fillStyle = `rgb(${c},${c},${c})`;
      const s = glasses ? 2.6 : 2.1;
      ctx.fillRect(X, Y, s, s);
    }

    // Update live 34-point landmark frame in lockstep with yaw & breathing.
    for (let i = 0; i < anchors.length; i++) {
      const [x, y, z] = anchors[i];
      liveFrame[i] = project(x, y, z, currentYaw, breath);
    }
    surface.currentTime = (t % 5);
  }

  // Expose a video-compatible procedural surface for glimpse.js's loadFace().
  surface.videoWidth = W;
  surface.videoHeight = H;
  surface.readyState = 4;
  surface.duration = 5;
  surface.currentTime = 0;
  surface.paused = false;
  surface.seeking = false;
  surface.play = () => Promise.resolve();
  surface.pause = () => {};
  surface.render = (now) => {
    if (now - lastNow >= 32) drawFrame(now);
  };
  drawFrame(performance.now());

  window.__dotGirlSource = {
    video: surface,
    track: {
      fps: 25,
      frames: trackFrames,
      liveFrame: () => liveFrame,
    },
  };
})();
