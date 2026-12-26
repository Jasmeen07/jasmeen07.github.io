(() => {
  const params = new URLSearchParams(location.search);
  const forceIntro = params.has("intro");
  if (forceIntro) {
    try { sessionStorage.removeItem("jazz-met"); } catch {}
    params.delete("intro");
    const qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? `?${qs}` : "") + location.hash);
  } else {
    try { if (sessionStorage.getItem("jazz-met")) return; } catch {}
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = Math.random;
  const pts = [];
  const add = (px, py, pz, nx, ny, nz, v, part = 0) => {
    const l = Math.hypot(nx, ny, nz) || 1;
    pts.push({ x: px, y: py, z: pz, nx: nx / l, ny: ny / l, nz: nz / l, v, part, r: R(), q: R() * 6.283 });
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
  ball(3200, 0, -70, 0, 80, 104, 78, 1, (X, Y, Z) => !(Z < 0));
  ball(4200, 0, -86, -6, 96, 106, 94, 1.15, (X, Y, Z) => Z < 0.3 || Y < -0.55 + X * X * 0.35);
  ball(1500, 6, -206, -30, 56, 42, 52, 1.25);
  ball(900, 0, 55, -8, 34, 62, 32, 0.85, (X, Y) => Math.abs(Y) < 0.8);
  ball(4200, 0, 235, -14, 215, 145, 80, 0.9, (X, Y, Z) => Y < 0.1 && !(Z > 0 && Math.abs(X * 215) < -(Y * 145 + 90) * 0.7));
  for (let i = 0; i < 1100; i++) {
    const e = i % 2 ? 1 : -1, t = R(), j = R() * 4 - 2;
    add(e * (26 + t * 24) + j, 88 + t * 80, 66 + j, 0, -0.3, 1, 1.6);
    add(e * (50 - t * 46) + j, 168 - t * 22 + j, 70, 0, 0, 1, 1.6);
    add(e * (84 + Math.sin(t * 9) * 9) + j * 2, -105 + t * (e > 0 ? 185 : 150), 34 - t * 14, e * 0.5, 0, 1, 1.3);
  }
  for (const [lx, ly, an] of [[82, -190, -0.6], [100, -160, 0.3], [70, -215, -1.3], [104, -200, -0.9]]) {
    for (let i = 0; i < 230; i++) {
      const t = R() * 2 - 1, w = (R() * 2 - 1) * (1 - t * t) * 11;
      add(lx + Math.cos(an) * t * 26 - Math.sin(an) * w, ly + Math.sin(an) * t * 26 + Math.cos(an) * w, 55, 0, 0, 1, Math.abs(w) < 1.5 ? 2 : 1.5);
    }
  }
  for (let i = 0; i < 1900; i++) {
    const a = (R() * 2 - 1) * 1.2, e = R(), edge = i < 700;
    const y = edge ? (i % 2 ? -98 : -70 + Math.exp(-a * a * 60) * -9) : -98 + e * 28;
    add(Math.sin(a) * 90, y, Math.cos(a) * 90, Math.sin(a), 0, Math.cos(a), edge ? 2 : 0.7, 1);
  }

  const el = document.createElement("div");
  el.id = "meet";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Welcome");
  el.innerHTML = [
    '<canvas aria-hidden="true"></canvas>',
    '<div class="say">',
    '  <p class="say-line" aria-live="polite"></p>',
    '  <div class="say-actions">',
    '    <div class="say-btns">',
    '      <button type="button">meet jasmeen ↩</button>',
    '      <a class="say-sketch" href="/sketchbook.html">sketchbook ↗</a>',
    '    </div>',
    '    <small>// click or press enter</small>',
    "  </div>",
    "</div>",
  ].join("");

  const css = document.createElement("style");
  css.textContent = [
    "#meet{position:fixed;inset:0;z-index:9999;background:var(--bg,#0b0b0a);color:var(--ink,#ebe6db);font:400 12px/13px 'Plex Mono',ui-monospace,Consolas,monospace;cursor:pointer;transition:opacity .5s cubic-bezier(0.23,1,0.32,1)}",
    "#meet canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    "#meet .say{position:absolute;left:0;right:0;bottom:clamp(28px,6vh,56px);display:flex;flex-direction:column;align-items:center;gap:14px;padding:0 24px;text-align:center}",
    "#meet .say-line{margin:0;min-height:1.4em;font:400 clamp(14px,2vw,18px)/1.4 'Plex Mono',ui-monospace,Consolas,monospace;letter-spacing:0;color:var(--ink,#ebe6db)}",
    "#meet .say-line::after{content:'';display:inline-block;width:7.2px;height:1.05em;margin-left:3px;vertical-align:-0.16em;background:var(--accent,#e7c58a)}",
    "#meet .say-actions{display:flex;flex-direction:column;align-items:center;gap:10px}",
    "#meet .say-btns{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px}",
    "#meet button{margin:0;padding:6px 14px;border:0;border-radius:0;background:var(--ink,#ebe6db);color:var(--bg,#0b0b0a);font:400 12px/13px 'Plex Mono',ui-monospace,Consolas,monospace;letter-spacing:0;text-transform:none;cursor:pointer;transition:filter 160ms ease}",
    "#meet button:hover{filter:brightness(1.15)}",
    "#meet button:focus-visible{outline:2px solid var(--ink,#ebe6db);outline-offset:4px}",
    "#meet .say-sketch{display:inline-block;padding:5px 14px;border:1px solid var(--dim,#7a766a);border-radius:0;color:var(--ink,#ebe6db);text-decoration:none;font:400 12px/13px 'Plex Mono',ui-monospace,Consolas,monospace;letter-spacing:0;transition:border-color 160ms ease,color 160ms ease}",
    "#meet .say-sketch:hover{border-color:var(--accent,#e7c58a);color:var(--accent,#e7c58a)}",
    "#meet .say-sketch:focus-visible{outline:2px solid var(--ink,#ebe6db);outline-offset:4px}",
    "#meet small{margin:0;font:400 12px/13px 'Plex Mono',ui-monospace,Consolas,monospace;color:var(--dim,#7a766a)}",
  ].join("");
  document.head.append(css);
  document.body.prepend(el);

  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const lineNode = el.querySelector(".say-line");
  const line = "// let’s get to know jasmeen.";
  let i = 0;
  const typer = setInterval(() => {
    lineNode.textContent = line.slice(0, ++i);
    if (i >= line.length) clearInterval(typer);
  }, calm ? 1 : 52);

  let mx = 0, t0 = null, done = false;
  el.onpointermove = (e) => { mx = e.clientX / innerWidth - 0.5; };
  const go = () => {
    if (done) return;
    done = true;
    clearInterval(typer);
    try { sessionStorage.setItem("jazz-met", "1"); } catch {}
    el.style.opacity = "0";
    setTimeout(() => {
      el.remove();
      removeEventListener("keydown", onKey, true);
    }, 520);
  };
  const onKey = (e) => {
    e.stopImmediatePropagation();
    if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
      e.preventDefault();
      go();
    }
  };
  addEventListener("keydown", onKey, true);
  el.querySelector(".say-sketch").onclick = (e) => {
    e.stopPropagation();
    try { sessionStorage.setItem("jazz-met", "1"); } catch {}
  };
  el.onclick = go;

  function toRgb(hex, fallback) {
    const raw = (hex || fallback).trim();
    const probe = raw.startsWith("#") && raw.length === 7 ? raw : fallback;
    return [1, 3, 5].map((k) => parseInt(probe.slice(k, k + 2), 16));
  }

  function draw(now) {
    if (!el.isConnected) return;
    t0 ??= now;
    const t = calm ? 9 : (now - t0) / 1000;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const style = getComputedStyle(document.body);
    const [ir, ig, ib] = toRgb(style.getPropertyValue("--ink"), "#ebe6db");
    const [ar, ag, ab] = toRgb(style.getPropertyValue("--accent"), "#e7c58a");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const k = Math.min((H * 0.68) / 560, W / 460);
    const cy = H * 0.08 + 250 * k;
    const yaw = calm ? 0 : mx * 0.7;
    const C = Math.cos(yaw), S = Math.sin(yaw);
    const glintX = (t % 3.8) * 180 - 160;
    for (const q of pts) {
      const nx = q.nx * C + q.nz * S;
      const nz = q.nz * C - q.nx * S;
      if (nz < -0.15) continue;
      let u = Math.min(1, Math.max(0, (t - q.r) / 1.5));
      u = 1 - Math.pow(1 - u, 3);
      const hx = W / 2 + (q.x * C + q.z * S) * k;
      const hy = cy + q.y * k;
      const sx = W / 2 + Math.cos(q.q) * 110;
      const sy = cy + Math.sin(q.q) * 110;
      const X = sx + (hx - sx) * u;
      const Y = sy + (hy - sy) * u;
      // Softly feather lower torso and outer shoulders so there is never a hard crop line.
      const yFade = q.y > 140 ? Math.max(0, 1 - (q.y - 140) / 120) : 1;
      const xFade = Math.max(0, 1 - Math.max(0, Math.abs(q.x) - 135) / 85);
      const fade = yFade * xFade;
      if (fade <= 0.02) continue;
      const glasses = q.part === 1;
      const glint = glasses && Math.abs(q.x - glintX) < 16;
      const a = Math.min(1, (0.14 + Math.max(0, -0.5 * nx - 0.6 * q.ny + 0.62 * nz) * 0.5) * q.v + (glasses ? 0.34 : 0) + (glint ? 0.55 : 0)) * fade;
      if (glint) ctx.fillStyle = `rgba(${ir},${ig},${ib},${a.toFixed(3)})`;
      else if (glasses) ctx.fillStyle = `rgba(${ar},${ag},${ab},${a.toFixed(3)})`;
      else ctx.fillStyle = `rgba(${ir},${ig},${ib},${a.toFixed(3)})`;
      const size = glasses ? 2 : 1.45;
      ctx.fillRect(X, Y, size, size);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
