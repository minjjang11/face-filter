/* Shared crayon drawing kit + scenes for 생존 경제학 1 (used by carousel.html and reel/index.html) */
  /* ---- Crayon drawing kit (rough.js, 900 x 600 box) ---- */
  const NS = "http://www.w3.org/2000/svg";
  const C = {
    ink: "#2B2724", red: "#D9412B", darkRed: "#A8301E", orange: "#EE8A2A", yellow: "#F5B91C",
    brown: "#7A4A2A", darkBrown: "#55331D", blue: "#3D72C4", sky: "#86B8E8", green: "#58A04E",
    gray: "#A7A29B", darkGray: "#6E6963", pink: "#F2A0A0", paper: "#FBFAF6",
    skyLight: "#BFDDF5", river: "#5C93D6", bridgeBlue: "#6FB0DE", navy: "#2F4A73",
    stone: "#D6C7A4", stoneDark: "#A8977A", stoneLine: "#8C7B5E", slate: "#66778A",
    olive: "#6E7F3B", darkOlive: "#4F5D27", pavement: "#CFCAC2", lamp: "#2F3A35",
    noteGreen: "#8DBF7A", passport: "#2B3F73",
  };

  function makeKit(svg, seed) {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("filter", "url(#crayon)");
    svg.appendChild(g);
    const rc = rough.svg(svg);
    let target = g;
    const add = (n) => (target.appendChild(n), n);
    // Draw into a transformed sub-group (e.g. rotate a whole object)
    const group = (transform, fn, cls) => {
      const sub = document.createElementNS(NS, "g");
      if (transform) sub.setAttribute("transform", transform);
      if (cls) sub.setAttribute("class", cls);
      target.appendChild(sub);
      const prev = target;
      target = sub;
      fn();
      target = prev;
    };
    const o = (x = {}) => ({
      roughness: 2, bowing: 1.6, stroke: C.ink, strokeWidth: 5.5, seed,
      fillStyle: "zigzag", hachureGap: 7, fillWeight: 4.5, hachureAngle: -48, ...x,
    });
    // Two scribble passes + outline, like colouring in with a crayon
    const crayon = (draw, color, { outline = color, angle = -48, gap = 7, sw = 5.5 } = {}) => {
      add(draw(o({ stroke: "none", fill: color, hachureAngle: angle, hachureGap: gap })));
      add(draw(o({ stroke: "none", fill: color, hachureAngle: angle + 75, hachureGap: gap * 2.4, fillWeight: 2.6, seed: seed + 17 })));
      if (outline) add(draw(o({ stroke: outline, strokeWidth: sw })));
    };
    const solid = (draw, color = C.paper) => add(draw(o({ stroke: "none", fill: color, fillStyle: "solid" })));
    const line = (x1, y1, x2, y2, stroke = C.ink, strokeWidth = 5.5, extra = {}) => add(rc.line(x1, y1, x2, y2, o({ stroke, strokeWidth, ...extra })));
    const curve = (pts, stroke = C.ink, strokeWidth = 5.5, extra = {}) => add(rc.curve(pts, o({ stroke, strokeWidth, ...extra })));
    const dot = (x, y, r = 5, fill = C.ink) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", r); c.setAttribute("fill", fill);
      return add(c);
    };
    const text = (x, y, s, size, fill = C.ink, anchor = "start") => {
      const t = document.createElementNS(NS, "text");
      Object.entries({ x, y, fill, "font-size": size, "text-anchor": anchor }).forEach(([k, v]) => t.setAttribute(k, v));
      t.textContent = s;
      return add(t);
    };
    const cloud = (x, y, w, color = C.gray) => {
      const h = w * 0.36;
      const d = `M ${x} ${y + h}
        C ${x - w * 0.12} ${y + h} ${x - w * 0.1} ${y + h * 0.35} ${x + w * 0.08} ${y + h * 0.42}
        C ${x + w * 0.1} ${y} ${x + w * 0.42} ${y - h * 0.2} ${x + w * 0.5} ${y + h * 0.18}
        C ${x + w * 0.62} ${y - h * 0.12} ${x + w * 0.92} ${y + h * 0.05} ${x + w * 0.9} ${y + h * 0.48}
        C ${x + w * 1.08} ${y + h * 0.5} ${x + w * 1.08} ${y + h} ${x + w * 0.92} ${y + h} Z`;
      crayon((op) => rc.path(d, op), color, { outline: C.darkGray, angle: -20 });
    };
    const sun = (cx, cy, r) => {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.2;
        const p = (d, side = 0) => [cx + Math.cos(a) * d - Math.sin(a) * side, cy + Math.sin(a) * d + Math.cos(a) * side];
        curve([p(r + 20), p(r + 36, 7), p(r + 52)], C.yellow, 7);
      }
      crayon((op) => rc.circle(cx, cy, r * 2, op), C.yellow, { outline: "#E9A10E" });
      dot(cx - r * 0.32, cy - r * 0.15, 6);
      dot(cx + r * 0.32, cy - r * 0.15, 6);
      add(rc.arc(cx, cy + r * 0.12, r * 0.95, r * 0.65, Math.PI * 0.15, Math.PI * 0.85, false, o({ strokeWidth: 5 })));
      for (const sx of [-1, 1]) crayon((op) => rc.circle(cx + sx * r * 0.58, cy + r * 0.2, 20, op), C.orange, { outline: null, gap: 4 });
    };

    // Grumpy grown-up face, B-grade comic style. (x, y) = head centre, s = scale.
    const face = (x, y, s, { eyes = "dot", mouth = "flat", brows = "flat", vein = false, gloom = false, steam = false, stubble = true } = {}) => {
      const r = 30 * s, ex = 11 * s, ey = y - 4 * s, my = y + 14 * s;
      const thin = (w = 4) => o({ strokeWidth: w, roughness: 0.5 });
      if (gloom) for (let i = -2; i <= 2; i++) line(x + i * 7 * s, y - r + 8 * s, x + i * 7 * s, y - 13 * s, C.slate, 2.5, { roughness: 0.3 });

      const B = {
        angry: [[-21, -21], [-5, -13]],
        worried: [[-21, -12], [-5, -20]],
        flat: [[-20, -17], [-5, -17]],
        raised: [[-20, -22], [-5, -25]],
      }[brows];
      if (B) for (const sx of [-1, 1]) line(x - sx * B[0][0] * s, y + B[0][1] * s, x - sx * B[1][0] * s, y + B[1][1] * s, C.ink, 5.5, { roughness: 0.6 });

      for (const sx of [-1, 1]) {
        const ox = x + sx * ex;
        if (eyes === "dot") dot(ox, ey, 4.2 * s);
        if (eyes === "happy") add(rc.arc(ox, ey + 3 * s, 14 * s, 11 * s, Math.PI, Math.PI * 2, false, thin()));
        if (eyes === "half") { dot(ox, ey + 1.5 * s, 3.8 * s); line(ox - 7 * s, ey - 1.5 * s, ox + 7 * s, ey - 1.5 * s, C.ink, 4.5, { roughness: 0.4 }); }
        if (eyes === "wide") { solid((op) => rc.circle(ox, ey, 16 * s, op)); add(rc.circle(ox, ey, 16 * s, thin(3.5))); dot(ox, ey, 2.4 * s); }
        if (eyes === "dead") { dot(ox, ey, 3.2 * s); add(rc.arc(ox, ey + 5 * s, 14 * s, 8 * s, 0, Math.PI, false, o({ stroke: C.darkGray, strokeWidth: 3, roughness: 0.4 }))); }
        if (eyes === "x") {
          line(ox - 5, ey - 5, ox + 5, ey + 5, C.ink, 4, { roughness: 0.6 });
          line(ox + 5, ey - 5, ox - 5, ey + 5, C.ink, 4, { roughness: 0.6 });
        }
        if (eyes === "squint") {
          const d = 5 * s;
          add(rc.linearPath([[ox + sx * d, ey - d * 1.2], [ox - sx * d, ey], [ox + sx * d, ey + d * 1.2]], thin()));
        }
      }

      if (mouth === "smile") add(rc.arc(x, my - 4 * s, 20 * s, 14 * s, 0, Math.PI, false, thin()));
      if (mouth === "flat") line(x - 8 * s, my, x + 8 * s, my, C.ink, 4, { roughness: 0.5 });
      if (mouth === "wavy") curve([[x - 10 * s, my], [x - 5 * s, my - 4], [x, my + 2], [x + 5 * s, my - 4], [x + 10 * s, my]], C.ink, 4, { roughness: 0.4 });
      if (mouth === "o") add(rc.circle(x, my + 1, 11 * s, thin(3.5)));
      if (mouth === "frown") add(rc.arc(x, my + 5 * s, 18 * s, 12 * s, Math.PI, Math.PI * 2, false, thin()));
      if (mouth === "smirk") curve([[x - 9 * s, my + 1 * s], [x + 1 * s, my + 2 * s], [x + 10 * s, my - 5 * s]], C.ink, 4, { roughness: 0.4 });
      if (mouth === "teeth") {
        solid((op) => rc.rectangle(x - 12 * s, my - 6 * s, 24 * s, 12 * s, op));
        add(rc.rectangle(x - 12 * s, my - 6 * s, 24 * s, 12 * s, thin(3.5)));
        line(x - 12 * s, my, x + 12 * s, my, C.ink, 2.5, { roughness: 0.3 });
        for (const dx of [-4, 4]) line(x + dx * s, my - 6 * s, x + dx * s, my + 6 * s, C.ink, 2.5, { roughness: 0.3 });
      }
      if (mouth === "grin") {
        const d = `M ${x - 13 * s} ${my - 4 * s} L ${x + 13 * s} ${my - 4 * s} Q ${x + 13 * s} ${my + 13 * s} ${x} ${my + 13 * s} Q ${x - 13 * s} ${my + 13 * s} ${x - 13 * s} ${my - 4 * s} Z`;
        solid((op) => rc.path(d, op), "#8C2F22");
        add(rc.path(d, thin()));
      }

      if (stubble) [[-12, 21], [-6, 24], [0, 25], [6, 24], [12, 21], [-9, 27], [3, 28], [9, 27]]
        .forEach(([dx, dy]) => dot(x + dx * s, y + dy * s, 1.7 * s, C.darkGray));
      if (vein) {
        const cx = x + 19 * s, cy = y - 19 * s, v = 7 * s;
        add(rc.path(`M ${cx - v} ${cy - 2} Q ${cx - 2} ${cy - 2} ${cx - 2} ${cy - v} M ${cx + 2} ${cy - v} Q ${cx + 2} ${cy - 2} ${cx + v} ${cy - 2} M ${cx + v} ${cy + 2} Q ${cx + 2} ${cy + 2} ${cx + 2} ${cy + v} M ${cx - 2} ${cy + v} Q ${cx - 2} ${cy + 2} ${cx - v} ${cy + 2}`, o({ stroke: C.red, strokeWidth: 4, roughness: 0.4 })));
      }
      if (steam) for (const sx of [-1, 1]) {
        add(rc.circle(x + sx * (r + 14 * s), y - r + 4 * s, 16 * s, o({ stroke: C.gray, strokeWidth: 3.5, roughness: 0.8 })));
        add(rc.circle(x + sx * (r + 28 * s), y - r - 10 * s, 12 * s, o({ stroke: C.gray, strokeWidth: 3, roughness: 0.8 })));
      }
    };

    // Stick-figure body + messy hair + face. Limbs are offsets from shoulder / hip, scaled by s.
    // Big-head proportions (B-grade webtoon): head grows upward, body and feet stay put.
    const person = ({ x, y, s = 1.25, head = 1.45, armL, armR, legL, legR, hair = true, ...look }) => {
      const r0 = 30 * s, r = r0 * head, hs = s * head;
      const sh = [x, y + r0 + 22 * s], hip = [x, y + r0 + 90 * s];
      y = y - (r - r0);
      line(x, y + r, hip[0], hip[1]);
      for (const a of [armL, armR]) line(sh[0], sh[1], sh[0] + a[0] * s, sh[1] + a[1] * s);
      for (const l of [legL, legR]) line(hip[0], hip[1], hip[0] + l[0] * s, hip[1] + l[1] * s);
      solid((op) => rc.circle(x, y, r * 2, op));
      add(rc.circle(x, y, r * 2, o({ strokeWidth: 5 })));
      if (hair) [[-17, -24, -26, -38], [-8, -28, -12, -46], [1, -29, 4, -44], [10, -27, 16, -42], [18, -23, 28, -33]]
        .forEach(([a, b, c, d]) => line(x + a * hs, y + b * hs, x + c * hs, y + d * hs, C.ink, 5));
      face(x, y, hs, look);
    };
    const drop = (x, y) => crayon((op) => rc.path(`M ${x} ${y} Q ${x - 10} ${y + 18} ${x} ${y + 23} Q ${x + 10} ${y + 18} ${x} ${y} Z`, op), C.sky, { outline: C.blue, sw: 3.5, gap: 4 });
    const ground = (x1, x2, y, color = C.green) => curve([[x1, y], [(x1 + x2) / 2, y - 6], [x2, y]], color, 7);
    // Wrap an object so the reel can animate it in (no-op visually in stills)
    const pop = (fn) => group(null, fn, "pop");
    return { svg, rc, add, group, pop, o, crayon, face, solid, line, curve, dot, text, cloud, sun, person, drop, ground };
  }

  /* ---- Shared props ---- */
  const fillIn = (k, draw, color, opts) => { k.solid(draw); k.crayon(draw, color, opts); };

  // Kid-drawn plane flying right. (cx, cy) = body centre.
  const plane = (k, cx, cy, sc = 1) => {
    const { rc, add, o, crayon, solid, line } = k;
    const P = (x, y) => [cx + x * sc, cy + y * sc];
    crayon((op) => rc.polygon([P(-118, -4), P(-142, -60), P(-96, -16)], op), C.red, { outline: C.darkRed, sw: 4, gap: 5 });
    solid((op) => rc.ellipse(cx, cy, 240 * sc, 56 * sc, op));
    add(rc.ellipse(cx, cy, 240 * sc, 56 * sc, o({ strokeWidth: 4.5 })));
    line(...P(-104, 12), ...P(104, 12), C.red, 4);
    for (let i = 0; i < 6; i++) crayon((op) => rc.circle(...P(-62 + i * 26, -6), 12 * sc, op), C.sky, { outline: C.blue, sw: 2.5, gap: 3 });
    fillIn(k, (op) => rc.polygon([P(-10, 10), P(40, 10), P(-20, 72), P(-50, 72)], op), C.gray, { outline: C.darkGray, sw: 4 });
  };

  // Elizabeth Tower (Big Ben). cx = centre x, baseY = ground line, u = scale.
  const bigBen = (k, cx, baseY, u = 1, detail = true) => {
    const { rc, add, o, crayon, solid, line, dot } = k;
    const Y = (v) => baseY - v * u, sw = 4 * u + 1.5;
    fillIn(k, (op) => rc.rectangle(cx - 75 * u, Y(410), 150 * u, 410 * u, op), C.stone, { outline: C.stoneLine, sw });
    if (detail) {
      for (const v of [360, 260, 160]) for (const dx of [-45, 23]) {
        const x = cx + dx * u, y = Y(v);
        fillIn(k, (op) => rc.path(`M ${x} ${y + 46 * u} L ${x} ${y + 12 * u} Q ${x + 11 * u} ${y - 2 * u} ${x + 22 * u} ${y + 12 * u} L ${x + 22 * u} ${y + 46 * u} Z`, op), C.navy, { outline: C.navy, sw: 3, gap: 4 });
      }
      for (const v of [300, 200, 100]) line(cx - 60 * u, Y(v), cx - 10 * u, Y(v), C.stoneLine, 3);
    }
    fillIn(k, (op) => rc.rectangle(cx - 87 * u, Y(550), 174 * u, 140 * u, op), C.stone, { outline: C.stoneLine, sw });
    solid((op) => rc.circle(cx, Y(480), 112 * u, op));
    add(rc.circle(cx, Y(480), 112 * u, o({ strokeWidth: sw })));
    line(cx, Y(480), cx, Y(516), C.ink, sw);
    line(cx, Y(480), cx + 26 * u, Y(480), C.ink, sw);
    for (const [dx, dy] of [[0, -44], [44, 0], [0, 44], [-44, 0]]) dot(cx + dx * u, Y(480) + dy * u, 3 * u + 1.5);
    fillIn(k, (op) => rc.polygon([[cx - 95 * u, Y(548)], [cx, Y(690)], [cx + 95 * u, Y(548)]], op), C.slate, { outline: "#4E5D6E", sw, gap: 6 });
    line(cx, Y(690), cx, Y(735), C.ink, sw);
    crayon((op) => rc.circle(cx, Y(740), 18 * u, op), C.yellow, { outline: "#E9A10E", sw: 3, gap: 3 });
  };

  const sparkle = (k, x, y, r = 18) =>
    k.crayon((op) => k.rc.path(`M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z`, op), C.yellow, { outline: "#E9A10E", sw: 3, gap: 3 });

  const bird = (k, x, y, s = 1) =>
    k.add(k.rc.path(`M ${x - 24 * s} ${y - 4 * s} Q ${x - 12 * s} ${y - 18 * s} ${x} ${y} Q ${x + 12 * s} ${y - 18 * s} ${x + 24 * s} ${y - 4 * s}`, k.o({ strokeWidth: 4.5, roughness: 0.8 })));


  /* ---- Episode props: 돈이 필요한 이유 ---- */
  Object.assign(C, {
    wall: "#F6E9C9", floor: "#D9B98C", gold: "#B8860B", bread: "#D9944A",
    pig: "#F4A7B9", pigDark: "#C9707F", snout: "#EE8FA3", light: "#FFF3C4",
  });

  const padlock = (k, cx, cy, sc = 1) => {
    const { rc, add, o, dot, line } = k;
    add(rc.arc(cx, cy - 4 * sc, 40 * sc, 54 * sc, Math.PI, Math.PI * 2, false, o({ stroke: C.darkGray, strokeWidth: 7 * sc })));
    fillIn(k, (op) => rc.rectangle(cx - 30 * sc, cy - 6 * sc, 60 * sc, 48 * sc, op), C.yellow, { outline: C.gold, sw: 4 });
    dot(cx, cy + 12 * sc, 5 * sc);
    line(cx, cy + 14 * sc, cx, cy + 28 * sc, C.ink, 4);
  };

  // state: "closed" | "locked" | "open"
  const door = (k, x, y, w, h, color, { label, state = "closed", labelSize = 48 } = {}) => {
    const { rc, add, o, crayon, line, text } = k;
    if (state === "open") {
      fillIn(k, (op) => rc.rectangle(x, y, w, h, op), C.light, { outline: C.darkBrown, sw: 5 });
      for (const [a, b, c, d] of [[0.55, 0.3, 0.85, 0.2], [0.6, 0.5, 0.92, 0.5], [0.55, 0.7, 0.85, 0.8]])
        line(x + w * a, y + h * b, x + w * c, y + h * d, C.yellow, 5);
      fillIn(k, (op) => rc.polygon([[x, y], [x + w * 0.42, y + h * 0.06], [x + w * 0.42, y + h * 0.94], [x, y + h]], op), color, { outline: C.darkBrown, sw: 4.5 });
      k.dot(x + w * 0.34, y + h * 0.52, 6, C.gold);
    } else {
      fillIn(k, (op) => rc.rectangle(x, y, w, h, op), color, { outline: C.darkBrown });
      add(rc.rectangle(x + w * 0.15, y + h * 0.08, w * 0.7, h * 0.36, o({ stroke: C.darkBrown, strokeWidth: 3.5 })));
      add(rc.rectangle(x + w * 0.15, y + h * 0.52, w * 0.7, h * 0.4, o({ stroke: C.darkBrown, strokeWidth: 3.5 })));
      crayon((op) => rc.circle(x + w * 0.86, y + h * 0.5, 16, op), C.yellow, { outline: "#E9A10E", sw: 3, gap: 3 });
    }
    if (label) text(x + w / 2, y - 18, label, labelSize, C.ink, "middle");
    if (state === "locked") k.pop(() => padlock(k, x + w / 2, y + h * 0.48, w / 200));
  };

  const coin = (k, cx, cy, d) => {
    k.crayon((op) => k.rc.circle(cx, cy, d, op), C.yellow, { outline: C.orange });
    k.text(cx, cy + d * 0.21, "£", d * 0.6, C.ink, "middle");
  };

  const bread = (k, cx, cy, s = 1) => {
    const P = (x, y) => `${cx + x * s} ${cy + y * s}`;
    fillIn(k, (op) => k.rc.path(`M ${P(-90, 60)} Q ${P(-98, -72)} ${P(0, -72)} Q ${P(98, -72)} ${P(90, 60)} Z`, op), C.bread, { outline: C.brown });
    for (const dx of [-40, 0, 40]) k.line(cx + (dx - 14) * s, cy - 40 * s, cx + (dx + 14) * s, cy - 12 * s, C.brown, 4);
  };

  const house = (k, cx, cy, s = 1) => {
    const { rc } = k;
    fillIn(k, (op) => rc.rectangle(cx - 80 * s, cy - 40 * s, 160 * s, 120 * s, op), C.red, { outline: C.darkRed });
    fillIn(k, (op) => rc.polygon([[cx - 102 * s, cy - 36 * s], [cx, cy - 130 * s], [cx + 102 * s, cy - 36 * s]], op), C.brown, { outline: C.darkBrown });
    fillIn(k, (op) => rc.rectangle(cx - 18 * s, cy + 14 * s, 36 * s, 66 * s, op), C.darkBrown, { outline: C.darkBrown, sw: 3 });
    k.crayon((op) => rc.rectangle(cx - 66 * s, cy - 18 * s, 34 * s, 30 * s, op), C.sky, { outline: C.blue, sw: 3, gap: 4 });
  };

  const shirt = (k, cx, cy, s = 1) => {
    const pts = [[-60, -80], [-104, -50], [-80, -6], [-54, -24], [-54, 90], [54, 90], [54, -24], [80, -6], [104, -50], [60, -80], [30, -68], [0, -56], [-30, -68]]
      .map(([x, y]) => [cx + x * s, cy + y * s]);
    fillIn(k, (op) => k.rc.polygon(pts, op), C.blue, { outline: C.navy });
  };

  const book = (k, cx, cy, s = 1) => {
    for (const sx of [-1, 1]) {
      fillIn(k, (op) => k.rc.polygon([[cx + sx * 72 * s, cy - 42 * s], [cx, cy - 28 * s], [cx, cy + 50 * s], [cx + sx * 72 * s, cy + 36 * s]], op), C.paper, { outline: C.ink, sw: 4 });
      for (const dy of [-10, 8]) k.line(cx + sx * 58 * s, cy + (dy - 6) * s, cx + sx * 14 * s, cy + dy * s, C.gray, 3);
    }
  };

  const clock = (k, cx, cy, r) => {
    k.solid((op) => k.rc.circle(cx, cy, r * 2, op));
    k.add(k.rc.circle(cx, cy, r * 2, k.o({ strokeWidth: 5 })));
    k.line(cx, cy, cx, cy - r * 0.62, C.ink, 5);
    k.line(cx, cy, cx + r * 0.45, cy + r * 0.2, C.red, 5);
    k.dot(cx, cy, 5);
  };

  const arrow = (k, x1, y1, x2, y2) => {
    k.line(x1, y1, x2, y2, C.gray, 4, { strokeLineDash: [12, 10] });
    const a = Math.atan2(y2 - y1, x2 - x1), L = 20;
    k.add(k.rc.linearPath([[x2 - L * Math.cos(a - 0.5), y2 - L * Math.sin(a - 0.5)], [x2, y2], [x2 - L * Math.cos(a + 0.5), y2 - L * Math.sin(a + 0.5)]], k.o({ stroke: C.gray, strokeWidth: 4 })));
  };

  const moth = (k, x, y) => {
    k.add(k.rc.path(`M ${x} ${y} q -18 -20 -5 -30 q 12 -4 7 26 q 5 -30 18 -20 q 9 12 -20 24`, k.o({ stroke: C.darkGray, strokeWidth: 4, roughness: 0.8 })));
    k.curve([[x - 52, y + 30], [x - 34, y + 14], [x - 18, y + 22], [x - 4, y + 4]], C.gray, 3.5, { strokeLineDash: [6, 8] });
  };

  const DRAWINGS = {
    // 01 — cover: every door in life is locked (full 1080 x 1350)
    doorsCover(k) {
      const { rc, add, o, line, person, drop, pop } = k;
      add(rc.rectangle(-30, -30, 1140, 1200, o({ stroke: "none", fill: C.wall, hachureAngle: 84, hachureGap: 12, fillWeight: 5 })));
      fillIn(k, (op) => rc.rectangle(-30, 1140, 1140, 240, op), C.floor, { outline: null, angle: 82, gap: 10 });
      line(-20, 1140, 1100, 1140, C.brown, 6);
      pop(() => {
        fillIn(k, (op) => rc.rectangle(830, 380, 150, 120, op), C.paper, { outline: C.brown, sw: 6 });
        coin(k, 905, 440, 70);
      });
      [[60, "#5C93D6", "밥"], [320, C.green, "집"], [580, C.red, "자유"]].forEach(([x, color, label]) =>
        pop(() => door(k, x, 640, 220, 500, color, { label, state: "locked", labelSize: 66 })));
      pop(() => {
        person({ x: 920, y: 860, armL: [-121, 24], armR: [30, 60], legL: [-30, 100], legR: [36, 100], eyes: "squint", brows: "angry", mouth: "teeth", vein: true, steam: true });
        drop(1010, 770);
      });
    },

    // 02 — bread, house, clothes: each solves one thing
    single(k) {
      const { text, ground, pop } = k;
      pop(() => { bread(k, 150, 380, 1); text(150, 548, "배고픔", 50, C.ink, "middle"); });
      pop(() => { house(k, 450, 380, 1); text(450, 548, "잠잘 곳", 50, C.ink, "middle"); });
      pop(() => { shirt(k, 750, 380, 1); text(750, 548, "추위", 50, C.ink, "middle"); });
      ground(40, 860, 470, C.gray);
    },

    // 03 — money can become anything
    anything(k) {
      const { pop } = k;
      pop(() => coin(k, 450, 330, 200));
      const items = [
        [130, 170, () => bread(k, 130, 170, 0.55)],
        [130, 470, () => house(k, 130, 480, 0.55)],
        [450, 72, () => book(k, 450, 72, 0.75)],
        [770, 160, () => plane(k, 790, 160, 0.42)],
        [780, 470, () => clock(k, 780, 470, 56)],
      ];
      for (const [ix, iy, draw] of items) {
        const a = Math.atan2(iy - 330, ix - 450);
        pop(() => {
          arrow(k, 450 + Math.cos(a) * 118, 330 + Math.sin(a) * 118, ix - Math.cos(a) * 78, iy - Math.sin(a) * 78);
          draw();
        });
      }
    },

    // 04 — money is a universal option: a key that opens anything
    key(k) {
      const { rc, line, person, ground, pop } = k;
      person({ x: 300, y: 300, armL: [-60, 60], armR: [62, -84], legL: [-40, 104], legR: [40, 104], eyes: "half", brows: "raised", mouth: "smirk" });
      pop(() => {
        fillIn(k, (op) => rc.rectangle(520, 178, 300, 28, op), C.yellow, { outline: C.gold, sw: 4 });
        fillIn(k, (op) => rc.rectangle(752, 206, 24, 42, op), C.yellow, { outline: C.gold, sw: 3.5 });
        fillIn(k, (op) => rc.rectangle(794, 206, 24, 60, op), C.yellow, { outline: C.gold, sw: 3.5 });
        coin(k, 450, 192, 150);
      });
      pop(() => { sparkle(k, 600, 110, 22); sparkle(k, 860, 140, 16); sparkle(k, 690, 290, 14); });
      ground(150, 760, 588);
    },

    // 05 — with money, you get to choose later
    open(k) {
      const { person, ground, pop } = k;
      [[40, C.blue, "여행"], [260, C.green, "공부"], [480, C.red, "창업"]].forEach(([x, color, label]) =>
        pop(() => door(k, x, 210, 170, 360, color, { label, state: "open" })));
      pop(() => person({ x: 790, y: 300, armL: [-90, -24], armR: [40, 60], legL: [-38, 104], legR: [38, 104], eyes: "happy", brows: "raised", mouth: "grin" }));
      ground(20, 880, 588, C.gray);
    },

    // 06 — without money, the same doors lock
    locked(k) {
      const { rc, person, ground, pop } = k;
      [[40, C.blue, "여행"], [260, C.green, "공부"], [480, C.red, "창업"]].forEach(([x, color, label]) =>
        pop(() => door(k, x, 210, 170, 360, color, { label, state: "locked" })));
      pop(() => {
        person({ x: 790, y: 300, armL: [-50, 60], armR: [46, -58], legL: [-38, 104], legR: [38, 104], eyes: "dead", brows: "worried", mouth: "frown", gloom: true });
        fillIn(k, (op) => rc.rectangle(820, 222, 76, 48, op), C.brown, { outline: C.darkBrown, sw: 4 });
        moth(k, 872, 186);
      });
      ground(20, 880, 588, C.gray);
    },

    // 07 — the piggy bank had exactly one coin
    piggy(k) {
      const { rc, add, o, line, curve, dot, person, drop, ground, pop } = k;
      pop(() => {
        person({ x: 250, y: 300, armL: [-56, 60], armR: [60, -70], legL: [-40, 104], legR: [40, 104], eyes: "dead", brows: "flat", mouth: "flat", gloom: true });
        line(325, 212, 360, 140, C.brown, 9);
        fillIn(k, (op) => rc.rectangle(326, 112, 70, 38, op), C.darkGray, { outline: C.ink, sw: 4 });
        drop(196, 210);
      });
      pop(() => {
        fillIn(k, (op) => rc.rectangle(540, 530, 26, 40, op), C.pig, { outline: C.pigDark, sw: 4 });
        fillIn(k, (op) => rc.rectangle(650, 530, 26, 40, op), C.pig, { outline: C.pigDark, sw: 4 });
        fillIn(k, (op) => rc.ellipse(610, 470, 250, 170, op), C.pig, { outline: C.pigDark });
        fillIn(k, (op) => rc.polygon([[548, 404], [560, 356], [590, 398]], op), C.pig, { outline: C.pigDark, sw: 4 });
        fillIn(k, (op) => rc.ellipse(734, 474, 54, 42, op), C.snout, { outline: C.pigDark, sw: 4 });
        dot(726, 474, 4.5);
        dot(744, 474, 4.5);
        dot(692, 444, 6);
        line(588, 392, 634, 392, C.ink, 5);
        curve([[486, 466], [466, 450], [474, 432], [490, 444]], C.pigDark, 4);
        add(rc.linearPath([[612, 390], [598, 428], [622, 462], [598, 504], [616, 552]], o({ strokeWidth: 4.5 })));
      });
      pop(() => coin(k, 470, 560, 46));
      pop(() => moth(k, 712, 330));
      ground(100, 860, 588);
    },
  };

