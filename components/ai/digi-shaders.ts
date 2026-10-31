/* ————————————————————————————————————————————————————————————————
   Shaders for the AI page's stage (DigiStage.tsx).

   – SWARM: 16,384 points simulated on the GPU (GPGPU: positions and
     velocities live in two float textures, one texel per point, and a
     fragment shader steps them every frame). Each chapter defines a
     shape — dust, a data landscape, a workflow loop, a library of pages,
     a fan of content cards, three integration rings, a halo — and every
     point is sprung toward its place in it, through a curl-noise flow
     field (divergence-free, so the swarm streams in ribbons instead of
     clumping), with real momentum: the pointer shoves points aside and
     they swing back, a click on Digi sends a shock ring through them.
     Rendered as glowing sprites (a hot core with a long falloff),
     additive, with depth of field: points off the focal plane grow into
     soft, dim bokeh discs.
   – VISOR: patched into the head's material. The mascot's mirror visor
     becomes dark glass, and the site robot's eyes (components/
     assistant/RobotFace.tsx: an outlined rounded rectangle, split at
     its sides) are drawn on it as signed distances, so they can blink,
     look, smile, scan, read and boot.
   – BACKDROP and SHEET: the navy room, and the light sheet Digi scans
     the landscape with.

   Bloom is selective (DigiStage's <Post>): only what writes to the
   bloom pass glows — the eyes, the points, the sheet — never the shell.

   Colours are linear (the output pass converts to sRGB): SKY ≈ #6FB8F2,
   ICE ≈ #CFE3FF, LIME ≈ #CEDB58 — lime marks a win, as on the rest of
   the site, so here it is only the opportunities found and the
   integrations connected.
   ———————————————————————————————————————————————————————————————— */

/** Visor UV → visor-local coordinates (the dome's centre at 0, radius ≈ 1),
 *  fitted off the head mesh: the visor is mapped almost flat in its UVs. */
const VISOR_MAP = /* glsl */ `
  vec2 dgVisorLocal(vec2 uv) {
    vec2 d = uv - vec2(0.3964, 0.1148);
    return vec2(672.1 * d.x + 72.5 * d.y, -69.1 * d.x + 639.0 * d.y) / 74.0;
  }
`;


/** Each point's place in each chapter's shape, with its colour,
 *  brightness and size. Shared by the simulation and the render. */
const SHAPES = /* glsl */ `
  #define PI 3.141592653589793
  #define TAU 6.283185307179586

  uniform float uTime;
  /* The shapes' clock: uTime, or a moment ahead of it when the
     simulation measures how fast a target is moving. */
  float T;
  uniform float uChapter;
  uniform float uLocal[7];
  uniform vec3 uVisor;

  const vec3 SKY = vec3(0.16, 0.48, 0.89);
  const vec3 ICE = vec3(0.62, 0.77, 1.0);
  const vec3 LIME = vec3(0.62, 0.70, 0.10);

  struct Pt { vec3 p; vec3 c; float a; float s; };

  float hash11(float n) { return fract(sin(n * 127.1 + 1.7) * 43758.5453); }
  mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
  /* A normal-distributed offset from two seeds (Box–Muller): most points
     sit on the line, a few stray from it — a line of light, not a band. */
  float gauss(float u1, float u2) { return sqrt(-2.0 * log(max(u1, 0.0001))) * cos(TAU * u2); }

  /* A point on a page's or card's outline, from one seed. */
  vec2 outline(float t) {
    float e = t * 4.0;
    if (e < 1.0) return vec2(e, 0.0);
    if (e < 2.0) return vec2(1.0, e - 1.0);
    if (e < 3.0) return vec2(3.0 - e, 1.0);
    return vec2(0.0, 4.0 - e);
  }

  /* 0 — hero: dust drifting in the room. */
  Pt dust(vec4 r) {
    float th = r.x * TAU + T * 0.025 * (0.4 + r.w);
    float ph = acos(2.0 * r.y - 1.0);
    float rad = 2.5 + pow(r.z, 0.7) * 5.5;
    vec3 p = vec3(sin(ph) * cos(th), cos(ph) * 0.62, sin(ph) * sin(th)) * rad;
    p.z -= 1.4;
    p += 0.12 * vec3(sin(T * 0.5 + r.w * 40.0), sin(T * 0.43 + r.z * 31.0), cos(T * 0.37 + r.x * 27.0));
    float star = step(0.9, r.w);
    Pt o;
    o.p = p;
    o.c = mix(SKY, ICE, r.z);
    o.a = (0.16 + 0.62 * star) * (0.55 + 0.45 * sin(T * (0.6 + r.y) + r.x * 30.0));
    o.s = 0.55 + 0.9 * star;
    return o;
  }

  /* 1 — strategy: a landscape of the business, scanned for its peaks. */
  float hill(vec2 q, vec2 c, float r) { vec2 d = q - c; return exp(-dot(d, d) / r); }
  float terrain(vec2 q) {
    float h = 1.15 * hill(q, vec2(0.2, -0.3), 0.42)
            + 1.3 * hill(q, vec2(1.9, -2.4), 0.6)
            + 1.08 * hill(q, vec2(4.1, 0.2), 0.42)
            + 0.5 * hill(q, vec2(0.6, 1.2), 1.7)
            + 0.45 * hill(q, vec2(-4.2, -1.6), 1.6);
    return h + 0.16 * sin(q.x * 1.6 + 0.7) * sin(q.y * 1.9 - 0.4);
  }
  Pt field(vec4 r, vec2 g) {
    vec2 q = vec2((g.x - 0.5) * 12.5, (g.y - 0.5) * 7.6 - 1.1);
    float h = terrain(q);
    float wave = 0.05 * sin(T * 0.9 + q.x * 1.1 + q.y * 0.8);
    vec3 p = vec3(q.x, -2.3 + h * 0.85 + wave, q.y);
    float scanX = mix(-6.8, 6.8, uLocal[1]);
    float band = exp(-pow((q.x - scanX) * 1.7, 2.0));
    float seen = smoothstep(scanX + 0.35, scanX - 0.35, q.x);
    float peak = smoothstep(0.8, 1.02, h);
    float edge = smoothstep(6.25, 4.4, abs(q.x)) * smoothstep(3.8, 2.4, abs(q.y + 1.1));
    Pt o;
    o.p = p;
    o.c = mix(SKY * 0.85, ICE, band * 0.85);
    o.c = mix(o.c, LIME * 1.7, peak * seen);
    o.a = (0.42 + 0.8 * band + 0.95 * peak * seen) * edge;
    o.s = 0.75 + 0.8 * band + 1.1 * peak * seen;
    return o;
  }

  /* 2 — workflows: an endless loop, work travelling along it in packets. */
  vec3 lemniscate(float t) {
    float th = t * TAU;
    float s = sin(th), c = cos(th);
    float d = 1.0 + s * s;
    return vec3(2.45 * c / d + 0.45, 0.0, 2.2 * s * c / d);
  }
  Pt loop(vec4 r) {
    bool packet = r.w > 0.955;
    float lane = packet ? floor(r.y * 11.0) / 11.0 + gauss(fract(r.x * 31.7), r.z) * 0.003 : r.x;
    float t = fract(lane + T * 0.045);
    vec3 c = lemniscate(t);
    vec3 tangent = normalize(lemniscate(t + 0.002) - c);
    vec3 N = normalize(cross(tangent, vec3(0.0, 1.0, 0.0)));
    float strand = floor(fract(r.y * 5.3) * 3.0) - 1.0;
    float off = packet ? gauss(r.z, fract(r.y * 9.1)) * 0.03 : strand * 0.055 + gauss(r.z, fract(r.y * 9.1)) * 0.014;
    float lift = gauss(fract(r.z * 7.7), fract(r.x * 3.3)) * (packet ? 0.03 : 0.012);
    vec3 p = c + N * off + vec3(0.0, lift, 0.0);
    p.yz = rot(0.62) * p.yz;
    p.xy = rot(-0.1) * p.xy;
    p.y += 0.02;
    // A pulse of light runs round the loop with the work.
    float pulse = pow(0.5 + 0.5 * sin(t * TAU * 3.0 - T * 2.2), 6.0);
    Pt o;
    o.p = p;
    o.c = packet ? ICE * 1.6 : mix(SKY, ICE, 0.35 + 0.65 * pulse);
    o.a = packet ? 0.6 : 0.3 + 0.45 * pulse;
    o.s = packet ? 1.1 : 0.6 + 0.25 * pulse;
    return o;
  }

  /* 3 — knowledge: pages orbit, then stream into the visor. */
  Pt pages(vec4 r) {
    const float K = 30.0;
    float id = floor(r.x * K);
    float u = fract(r.x * K);
    bool edge = r.y < 0.32;
    vec2 uv;
    if (edge) {
      uv = outline(r.z);
    } else {
      float line = floor(r.z * 8.0);
      float len = line < 0.5 ? 0.42 : 0.55 + 0.4 * hash11(id * 7.0 + line);
      uv = vec2(0.14 + u * len * 0.72, 0.84 - line * 0.09);
    }
    vec2 local = (uv - 0.5) * vec2(0.5, 0.66);
    float phi = acos(1.0 - 2.0 * (id + 0.5) / K);
    float th = 2.39996 * id + T * 0.07;
    vec3 n = normalize(vec3(sin(phi) * cos(th), cos(phi) * 0.8, sin(phi) * sin(th)));
    vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), n) + vec3(0.0001));
    vec3 up = cross(n, right);
    vec3 p = n * 2.75 + vec3(0.0, 0.3, 0.0) + right * local.x + up * local.y;
    float k = smoothstep(0.0, 1.0, (uLocal[3] * 1.9 - 0.55 - hash11(id + 3.0) * 0.6) / 0.45);
    vec3 rel = p - uVisor;
    rel.xz = rot(k * 2.6) * rel.xz;
    p = uVisor + rel * (1.0 - k);
    Pt o;
    o.p = p;
    o.c = mix(ICE, vec3(1.0), 0.3) * (1.0 + k * 1.6);
    o.a = (edge ? 0.78 : 0.55) * (1.0 - smoothstep(0.82, 1.0, k));
    o.s = edge ? 0.75 : 0.6;
    return o;
  }

  /* 4 — content: a carousel of what Digi makes — a post, a video, a
     campaign chart, an article, a story, an ad, a content calendar —
     drawn the way print is: outlines and type as fine, evenly spaced
     rules, pictures as halftone. Every card is busy (the like lands,
     the video plays, the bars grow, posts get scheduled) and the ring
     turns with time and with the scroll: content, moving fast. Points
     are given out by index, not at random, so every line is even. */
  vec2 gS;
  vec2 cl(vec2 uv) { return (uv - 0.5) * gS; }
  vec2 cline(vec2 a, vec2 b, float t) { return mix(cl(a), cl(b), t); }
  vec2 ccirc(vec2 c, float r, float t) { float a = t * TAU; return cl(c) + vec2(cos(a), sin(a)) * r; }
  vec2 rrect(float t, vec2 hs, float rr) {
    float sx = 2.0 * (hs.x - rr), sy = 2.0 * (hs.y - rr), arc = 1.5707963 * rr;
    float d = t * (2.0 * sx + 2.0 * sy + 4.0 * arc);
    if (d < sx) return vec2(-hs.x + rr + d, -hs.y);
    d -= sx;
    if (d < arc) { float a = -1.5707963 + d / rr; return vec2(hs.x - rr, -hs.y + rr) + vec2(cos(a), sin(a)) * rr; }
    d -= arc;
    if (d < sy) return vec2(hs.x, -hs.y + rr + d);
    d -= sy;
    if (d < arc) { float a = d / rr; return vec2(hs.x - rr, hs.y - rr) + vec2(cos(a), sin(a)) * rr; }
    d -= arc;
    if (d < sx) return vec2(hs.x - rr - d, hs.y);
    d -= sx;
    if (d < arc) { float a = 1.5707963 + d / rr; return vec2(-hs.x + rr, hs.y - rr) + vec2(cos(a), sin(a)) * rr; }
    d -= arc;
    if (d < sy) return vec2(-hs.x, hs.y - rr - d);
    d -= sy;
    float a = 3.1415927 + d / rr;
    return vec2(-hs.x + rr, -hs.y + rr) + vec2(cos(a), sin(a)) * rr;
  }
  /* Lines of type: n lines down from \`at\`, \`count\` points shared out;
     weight 2 sets each line in two rows (a heading). */
  vec2 ctext(float m, float n, float count, vec2 at, float dy, float maxLen, float seed, float weight) {
    float per = floor(count / n);
    float li = min(floor(m / per), n - 1.0);
    float k = m - li * per;
    float len = maxLen * ((li == n - 1.0 && n > 1.0) ? 0.58 : 0.8 + 0.2 * hash11(seed + li));
    float row = mod(k, weight);
    float t = (floor(k / weight) + 0.5) / (per / weight);
    vec2 a = at - vec2(0.0, dy * li);
    return cline(a, a + vec2(len, 0.0), t) - vec2(0.0, row * 0.0085);
  }
  vec2 heart(vec2 c, float r, float t) {
    float a = t * TAU;
    float sa = sin(a);
    vec2 h = vec2(16.0 * sa * sa * sa, 13.0 * cos(a) - 5.0 * cos(2.0 * a) - 2.0 * cos(3.0 * a) - cos(4.0 * a));
    return cl(c) + h / 17.0 * r;
  }
  float boxD(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  float barH(float i) { return (0.22 + 0.11 * i + 0.07 * sin(i * 2.3)) * smoothstep(0.0, 0.5, uLocal[4] + 0.15 * (i / 5.0) - 0.1); }

  /* The picture on a card (halftone value, and whether it's lime). */
  vec2 picture(float card, vec2 q) {
    if (card < 0.5) {
      // a photo: sun over two ridges
      float v = 0.08 + 0.2 * q.y;
      v = max(v, 0.95 * smoothstep(0.15, 0.11, length((q - vec2(0.72, 0.74)) * vec2(1.0, 0.8))));
      v = mix(v, 0.5, step(q.y, 0.4 + 0.24 * max(0.0, 1.0 - abs(q.x - 0.32) * 2.7)));
      v = mix(v, 0.82, step(q.y, 0.24 + 0.17 * max(0.0, 1.0 - abs(q.x - 0.78) * 3.0)));
      return vec2(v, 0.0);
    }
    if (card < 1.5) {
      // a video: someone talking to camera
      float v = 0.12 + 0.3 * exp(-dot(q - vec2(0.7, 0.55), q - vec2(0.7, 0.55)) * 5.0);
      float head = step(length((q - vec2(0.72, 0.64)) * vec2(1.6, 1.0)), 0.13);
      float body = step(length((q - vec2(0.72, 0.15)) * vec2(1.0, 1.3)), 0.33);
      return vec2(max(v, 0.8 * max(head, body)), 0.0);
    }
    if (card < 2.5) {
      // a campaign chart: bars, the last one a win
      float i = floor(q.x * 6.0);
      float inBar = step(abs(fract(q.x * 6.0) - 0.5), 0.32) * step(q.y, barH(i));
      return vec2(0.03 + 0.72 * inBar, inBar * step(4.5, i));
    }
    if (card < 3.5) {
      // an article's header image: a disc and a band
      float v = 0.1 + 0.15 * q.x;
      v = max(v, 0.75 * smoothstep(0.3, 0.27, length((q - vec2(0.32, 0.5)) * vec2(1.0, 0.55))));
      v = max(v, 0.45 * step(abs(q.x + q.y * 0.6 - 0.95), 0.07));
      return vec2(v, 0.0);
    }
    if (card < 4.5) {
      // a story: sunset over the sea
      float sun = step(length((q - vec2(0.5, 0.5)) * vec2(1.0, 0.62)), 0.26) * step(0.5, q.y);
      float sea = step(q.y, 0.5) * (0.18 + 0.45 * step(0.5, fract(q.y * 16.0)) * exp(-pow((q.x - 0.5) * 3.2, 2.0)));
      return vec2(max(max(0.1 + 0.18 * q.y, sun * 0.9), sea), 0.0);
    }
    if (card < 5.5) {
      // an ad: the product, lit
      float d = boxD(q - vec2(0.5, 0.5), vec2(0.22, 0.38), 0.08);
      float screen = boxD(q - vec2(0.5, 0.53), vec2(0.17, 0.3), 0.04);
      float v = 0.08 + 0.35 * exp(-dot(q - vec2(0.5), q - vec2(0.5)) * 6.0);
      v = mix(v, 0.85, step(d, 0.0));
      v = mix(v, 0.35 + 0.3 * q.y, step(screen, 0.0));
      return vec2(v, 0.0);
    }
    // a content calendar: posts get scheduled, today in lime
    vec2 cell = floor(q * vec2(7.0, 5.0));
    vec2 f = fract(q * vec2(7.0, 5.0));
    float id = cell.x + (4.0 - cell.y) * 7.0;
    float planned = step(0.52, hash11(id * 3.7 + 1.0));
    float lit = step(id, fract(T * 0.11) * 40.0) * planned;
    float inner = step(abs(f.x - 0.5), 0.34) * step(abs(f.y - 0.5), 0.3);
    float today = step(abs(id - 17.0), 0.5);
    return vec2(0.03 + inner * max(lit * 0.75, today * 0.9), today * inner);
  }

  void glyph(float card, float m, out vec2 lp, out float a, out float s, out vec3 col) {
    a = 0.75;
    s = 0.6;
    col = ICE;
    if (card < 0.5) {
      float liked = smoothstep(0.55, 0.6, fract(T * 0.22));
      if (m < 90.0) lp = ccirc(vec2(0.13, 0.905), 0.042, (m + 0.5) / 90.0);
      else if (m < 230.0) lp = ctext(m - 90.0, 2.0, 140.0, vec2(0.23, 0.92), 0.034, 0.3, 5.0, 1.0);
      else if (m < 380.0) {
        float pop = 1.0 + 0.35 * liked * exp(-fract(T * 0.22) * 8.0 + 4.6);
        lp = heart(vec2(0.12, 0.2), 0.045 * pop, (m - 230.0 + 0.5) / 150.0);
        col = mix(ICE, LIME * 1.6, liked);
        a = 0.85;
      } else if (m < 470.0) lp = ccirc(vec2(0.27, 0.2), 0.034, (m - 380.0 + 0.5) / 90.0);
      else lp = ctext(m - 470.0, 2.0, 370.0, vec2(0.07, 0.115), 0.045, 0.84, 9.0, 1.0);
    } else if (card < 1.5) {
      float prog = fract(T * 0.09 + 0.3);
      if (m < 200.0) { lp = ccirc(vec2(0.5, 0.52), 0.1, (m + 0.5) / 200.0); a = 0.9; }
      else if (m < 380.0) {
        float t = (m - 200.0 + 0.5) / 180.0 * 3.0;
        vec2 c = cl(vec2(0.5, 0.52)) + vec2(0.008, 0.0);
        vec2 v0 = c + vec2(-0.03, 0.045), v1 = c + vec2(-0.03, -0.045), v2 = c + vec2(0.052, 0.0);
        lp = t < 1.0 ? mix(v0, v1, t) : t < 2.0 ? mix(v1, v2, t - 1.0) : mix(v2, v0, t - 2.0);
        a = 1.0;
        col = ICE * 1.4;
      } else if (m < 540.0) { lp = cline(vec2(0.06, 0.07), vec2(0.94, 0.07), (m - 380.0 + 0.5) / 160.0); a = 0.35; }
      else if (m < 700.0) {
        lp = cline(vec2(0.06, 0.07), vec2(0.06 + 0.88 * prog, 0.07), (m - 540.0 + 0.5) / 160.0) + vec2(0.0, 0.004);
        col = LIME * 1.6;
        a = 0.95;
      } else lp = ctext(m - 700.0, 1.0, 140.0, vec2(0.06, 0.92), 0.0, 0.42, 3.0, 2.0);
    } else if (card < 2.5) {
      if (m < 110.0) { lp = cline(vec2(0.1, 0.84), vec2(0.1, 0.12), (m + 0.5) / 110.0); a = 0.55; }
      else if (m < 220.0) { lp = cline(vec2(0.1, 0.12), vec2(0.95, 0.12), (m - 110.0 + 0.5) / 110.0); a = 0.55; }
      else if (m < 520.0) {
        float t = (m - 220.0 + 0.5) / 300.0 * 5.0;
        float i = floor(t);
        vec2 pa = vec2(0.13 + 0.8 * (i + 0.5) / 6.0, 0.13 + 0.7 * barH(i) + 0.05);
        vec2 pb = vec2(0.13 + 0.8 * (i + 1.5) / 6.0, 0.13 + 0.7 * barH(i + 1.0) + 0.05);
        lp = cline(pa, pb, fract(t));
        col = LIME * 1.5;
        a = 0.9;
      } else if (m < 640.0) lp = ctext(m - 520.0, 1.0, 120.0, vec2(0.1, 0.93), 0.0, 0.46, 7.0, 2.0);
      else {
        float k = m - 640.0;
        float line = floor(k / 67.0);
        float t = (mod(k, 67.0) + 0.5) / 67.0;
        float y = 0.36 + line * 0.22;
        lp = cline(vec2(0.1, y), vec2(0.95, y), t);
        a = 0.22 * step(0.5, fract(t * 22.0));
      }
    } else if (card < 3.5) {
      if (m < 300.0) lp = ctext(m, 2.0, 300.0, vec2(0.07, 0.47), 0.05, 0.84, 11.0, 2.0);
      else { lp = ctext(m - 300.0, 5.0, 540.0, vec2(0.07, 0.34), 0.058, 0.86, 13.0, 1.0); a = 0.55; }
    } else if (card < 4.5) {
      if (m < 240.0) {
        float seg = floor(m / 60.0);
        float t = (mod(m, 60.0) + 0.5) / 60.0;
        float now = fract(T * 0.1) * 4.0;
        float x0 = 0.06 + seg * 0.225;
        lp = cline(vec2(x0, 0.965), vec2(x0 + 0.2, 0.965), t);
        float done = step(seg + t, now);
        col = mix(ICE, ICE * 1.4, done);
        a = mix(0.3, 0.95, done);
      } else if (m < 320.0) lp = ccirc(vec2(0.14, 0.9), 0.032, (m - 240.0 + 0.5) / 80.0);
      else if (m < 560.0) {
        lp = cl(vec2(0.5, 0.1)) + rrect((m - 320.0 + 0.5) / 240.0, vec2(0.21 * gS.x, 0.045 * gS.y), 0.04);
        a = 0.9;
      } else if (m < 660.0) {
        float t = (m - 560.0 + 0.5) / 100.0 * 2.0;
        lp = t < 1.0 ? cline(vec2(0.44, 0.17), vec2(0.5, 0.2), t) : cline(vec2(0.5, 0.2), vec2(0.56, 0.17), t - 1.0);
      } else lp = ctext(m - 660.0, 2.0, 180.0, vec2(0.1, 0.36), 0.05, 0.62, 17.0, 2.0);
    } else if (card < 5.5) {
      if (m < 330.0) lp = ctext(m, 3.0, 330.0, vec2(0.07, 0.78), 0.075, 0.38, 19.0, 2.0);
      else if (m < 470.0) { lp = ctext(m - 330.0, 2.0, 140.0, vec2(0.07, 0.5), 0.05, 0.36, 23.0, 1.0); a = 0.5; }
      else if (m < 720.0) {
        lp = cl(vec2(0.22, 0.2)) + rrect((m - 470.0 + 0.5) / 250.0, vec2(0.15 * gS.x, 0.065 * gS.y), 0.04);
        col = LIME * 1.5;
        a = 0.95;
      } else if (m < 780.0) lp = ccirc(vec2(0.1, 0.93), 0.026, (m - 720.0 + 0.5) / 60.0);
      else lp = cline(vec2(0.16, 0.93), vec2(0.34, 0.93), (m - 780.0 + 0.5) / 60.0);
    } else {
      if (m < 160.0) lp = ctext(m, 1.0, 160.0, vec2(0.07, 0.88), 0.0, 0.4, 29.0, 2.0);
      else if (m < 230.0) { lp = cline(vec2(0.8, 0.88), vec2(0.93, 0.88), (m - 160.0 + 0.5) / 70.0); a = 0.4; }
      else {
        float k = m - 230.0;
        float line = floor(k / 43.0);
        float t = (mod(k, 43.0) + 0.5) / 43.0;
        if (line < 6.0) { float y = 0.08 + line * 0.136; lp = cline(vec2(0.07, y), vec2(0.93, y), t); }
        else { float x = 0.07 + min(line - 6.0, 7.0) * 0.1229; lp = cline(vec2(x, 0.08), vec2(x, 0.76), t); }
        a = 0.3;
      }
    }
  }

  Pt cards(vec4 r, vec2 g) {
    float idx = floor(g.x * 127.0 + 0.5) + floor(g.y * 127.0 + 0.5) * 128.0;
    const float PER = 2340.0;
    float card = floor(idx / PER);
    float j = idx - card * PER;
    Pt o;
    if (card > 6.5) { o.p = uVisor; o.c = vec3(0.0); o.a = 0.0; o.s = 0.0; return o; }
    gS = card < 0.5 ? vec2(0.78, 0.98) : card < 1.5 ? vec2(1.12, 0.68) : card < 2.5 ? vec2(0.92, 0.82)
       : card < 3.5 ? vec2(0.78, 1.0) : card < 4.5 ? vec2(0.6, 1.06) : card < 5.5 ? vec2(1.04, 0.7) : vec2(0.92, 0.86);
    vec2 lp;
    float a, s;
    vec3 col;
    if (j < 420.0) {
      lp = rrect((j + 0.5) / 420.0, gS * 0.5, 0.06);
      col = ICE;
      a = 0.72;
      s = 0.55;
    } else if (j < 1500.0) {
      vec4 reg = card < 0.5 ? vec4(0.07, 0.3, 0.86, 0.53) : card < 1.5 ? vec4(0.03, 0.13, 0.94, 0.71)
               : card < 2.5 ? vec4(0.13, 0.13, 0.8, 0.7) : card < 3.5 ? vec4(0.07, 0.56, 0.86, 0.37)
               : card < 4.5 ? vec4(0.04, 0.04, 0.92, 0.88) : card < 5.5 ? vec4(0.5, 0.06, 0.45, 0.88) : vec4(0.07, 0.08, 0.86, 0.68);
      float aspect = (reg.z * gS.x) / (reg.w * gS.y);
      float cols = floor(sqrt(1080.0 * aspect) + 0.5);
      float rows = floor(1080.0 / cols);
      float m = j - 420.0;
      float ci = mod(m, cols);
      float ri = floor(m / cols);
      vec2 q = vec2((ci + 0.5) / cols, (ri + 0.5) / rows);
      vec2 pv = picture(card, q);
      float v = ri < rows ? pv.x : 0.0;
      lp = cl(reg.xy + q * reg.zw);
      col = pv.y > 0.5 ? LIME * 1.5 : mix(SKY * 0.9, ICE * 1.15, v);
      a = 0.06 + 0.7 * v;
      s = 0.22 + 0.9 * v;
    } else {
      glyph(card, j - 1500.0, lp, a, s, col);
    }
    // On the ring, tilted so the near side passes low, in front of Digi's legs.
    float spin = T * 0.16 + uLocal[4] * 1.3;
    float th = card / 7.0 * TAU + spin;
    vec3 c = vec3(sin(th) * 1.8, 0.0, cos(th) * 2.4);
    c.yz = rot(0.3) * c.yz;
    c += vec3(0.05, 0.4 + sin(T * 0.9 + card * 1.3) * 0.035, -0.35);
    float yaw = sin(th) * 0.55;
    o.p = c + vec3(cos(yaw), 0.0, -sin(yaw)) * lp.x + vec3(0.0, lp.y, 0.0);
    o.c = col;
    o.a = a * (0.5 + 0.5 * (0.5 + 0.5 * cos(th)));
    o.s = s;
    return o;
  }

  /* 5 — integrations: three rings turning like a gyroscope. Each ring
     carries three connection points; through the beat they light lime
     one by one, ping, and send a stream of light into Digi. */
  vec3 ringPoint(float ring, float t, float R) {
    vec3 p = vec3(cos(t) * R, sin(t) * R, 0.0);
    p.yz = rot(1.15 + ring * 0.42 + sin(T * 0.2 + ring) * 0.1) * p.yz;
    p.xz = rot(ring * 1.05 + T * 0.12) * p.xz;
    p.y += 0.1;
    return p;
  }
  Pt rings(vec4 r) {
    float ring = floor(r.x * 3.0);
    float u = fract(r.x * 3.0);
    float dir = ring == 1.0 ? -1.0 : 1.0;
    float spin = T * (0.22 + ring * 0.07) * dir;
    float R = 1.6 + ring * 0.5;
    float nodeId = floor(fract(r.y * 7.13) * 3.0);
    float lit = step(0.06 + hash11(ring * 3.0 + nodeId + 1.0) * 0.78, uLocal[5]);
    vec3 node = ringPoint(ring, (nodeId / 3.0 + ring * 0.17) * TAU + spin, R);
    Pt o;
    if (r.w > 0.972) {
      // the connection point: a bright core in a small ring that pings once lit
      float ping = fract(T * 0.85 + nodeId * 0.31 + ring * 0.17);
      bool core = r.z < 0.3;
      float a = r.y * TAU * 7.0;
      float rad = core ? abs(gauss(fract(r.z * 13.1), fract(r.y * 3.7))) * 0.012 : 0.075 + lit * ping * 0.16;
      o.p = node + vec3(cos(a), sin(a), 0.0) * rad;
      o.c = mix(ICE * 1.3, LIME * 1.6, lit);
      o.a = core ? 0.9 : (lit > 0.5 ? 0.85 * (1.0 - ping) : 0.5);
      o.s = core ? 1.1 : 0.7;
    } else if (r.w > 0.93) {
      // once connected, light streams from the point into Digi
      float f = fract(r.z + T * 0.55);
      vec3 home = vec3(0.0, 0.05, 0.1);
      vec3 wob = vec3(gauss(fract(r.y * 5.1), r.x), gauss(fract(r.x * 9.7), r.y), 0.0) * 0.012;
      o.p = mix(node, home, f * lit) + wob;
      o.c = LIME * 1.4;
      o.a = lit * 0.6 * sin(PI * f);
      o.s = 0.65;
    } else {
      // the ring itself: three fine strands
      float strand = floor(fract(r.y * 11.3) * 3.0) - 1.0;
      float rr = R + strand * 0.028 + gauss(r.z, fract(r.y * 2.9)) * 0.008;
      float t = u * TAU + spin * 0.3;
      o.p = ringPoint(ring, t, rr);
      float comet = pow(0.5 + 0.5 * sin(t * 2.0 - T * (1.1 + ring * 0.3) * dir), 8.0);
      o.c = mix(SKY, ICE, 0.3 + 0.7 * comet);
      o.a = 0.3 + 0.55 * comet;
      o.s = 0.55 + 0.3 * comet;
    }
    return o;
  }

  /* 6 — the close: a halo behind Digi. */
  Pt halo(vec4 r) {
    float t = r.x * TAU + T * 0.08;
    float strand = floor(fract(r.y * 7.9) * 4.0);
    float R = 1.5 + strand * 0.035 + gauss(r.z, fract(r.y * 3.1)) * 0.02;
    vec3 p = vec3(cos(t) * R, sin(t) * R + 0.1, -0.8 + gauss(fract(r.z * 5.3), r.w) * 0.05);
    float spark = step(0.95, r.w);
    float shimmer = pow(0.5 + 0.5 * sin(t * 3.0 + T * 0.9), 6.0);
    Pt o;
    o.p = p;
    o.c = mix(SKY, ICE, 0.4 + 0.6 * shimmer) * (1.0 + spark);
    o.a = 0.28 + 0.45 * shimmer + 0.5 * spark;
    o.s = 0.6 + 0.3 * shimmer + spark;
    return o;
  }

  Pt shapeAt(float k, vec4 r, vec2 g) {
    if (k < 0.5) return dust(r);
    if (k < 1.5) return field(r, g);
    if (k < 2.5) return loop(r);
    if (k < 3.5) return pages(r);
    if (k < 4.5) return cards(r, g);
    if (k < 5.5) return rings(r);
    return halo(r);
  }

  /* Between two chapters: where a point is headed, and how far along.
     The change sweeps across the swarm (left first), with some scatter. */
  void morph(vec4 r, vec2 g, out Pt A, out Pt B, out float st) {
    float c = clamp(uChapter, 0.0, 6.0);
    float k0 = floor(c);
    float f = c - k0;
    A = shapeAt(k0, r, g);
    B = A;
    st = 0.0;
    if (f > 0.0001) {
      B = shapeAt(min(k0 + 1.0, 6.0), r, g);
      float delay = clamp(0.5 + A.p.x * 0.07, 0.0, 1.0) * 0.25 + r.w * 0.15;
      st = clamp((f - delay) / 0.6, 0.0, 1.0);
      st = st * st * (3.0 - 2.0 * st);
    }
  }
`;

/** Simplex noise (Ashima Arts / Stefan Gustavson, MIT) and its curl. */
const NOISE = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }
  vec3 snoise3(vec3 x) {
    return vec3(snoise(x), snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 47.2)), snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4)));
  }
  vec3 curlNoise(vec3 p) {
    const float e = 0.1;
    vec3 dx = vec3(e, 0.0, 0.0);
    vec3 dy = vec3(0.0, e, 0.0);
    vec3 dz = vec3(0.0, 0.0, e);
    vec3 x0 = snoise3(p - dx), x1 = snoise3(p + dx);
    vec3 y0 = snoise3(p - dy), y1 = snoise3(p + dy);
    vec3 z0 = snoise3(p - dz), z1 = snoise3(p + dz);
    vec3 c = vec3(y1.z - y0.z - z1.y + z0.y, z1.x - z0.x - x1.z + x0.z, x1.y - x0.y - y1.x + y0.x);
    return c / (2.0 * e);
  }
`;

/* ——— The simulation (GPUComputationRenderer: tPos and tVel are its
   textures; `resolution` is defined by it) ——— */

export const SIM_VEL = /* glsl */ `
  ${SHAPES}
  ${NOISE}
  uniform sampler2D tSeed;
  uniform float uDt;
  uniform float uPower;
  uniform vec3 uPointer;
  uniform float uPointerOn;
  uniform float uPulse;
  uniform vec3 uCentre;

  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec2 g = floor(gl_FragCoord.xy) / (resolution.xy - 1.0);
    vec4 r = texture2D(tSeed, uv);
    vec3 pos = texture2D(tPos, uv).xyz;
    vec3 vel = texture2D(tVel, uv).xyz;

    T = uTime;
    Pt A; Pt B; float st;
    morph(r, g, A, B, st);
    vec3 target = mix(A.p, B.p, st);
    float transit = sin(PI * st);
    // How fast the target itself is moving: the spring damps motion
    // relative to it, so turning rings and travelling cards stay crisp.
    T = uTime + 0.02;
    Pt A2; Pt B2; float st2;
    morph(r, g, A2, B2, st2);
    vec3 targetVel = (mix(A2.p, B2.p, st2) - target) / 0.02;
    if (length(targetVel) > 8.0) targetVel = vec3(0.0);
    T = uTime;

    // Sprung to its place in the shape, each point a little differently.
    // Slack until Digi wakes, so the swarm pours out of it.
    float wake = smoothstep(0.25, 0.9, uPower);
    float k = (14.0 + r.y * 10.0) * wake;
    vec3 acc = (target - pos) * k;

    // The flow field: a breath while a shape holds, a current between shapes.
    vec3 flow = curlNoise(pos * 0.42 + vec3(0.0, uTime * 0.07, uTime * 0.03));
    acc += flow * (0.1 + 6.5 * transit + 3.0 * wake * (1.0 - wake));

    // The pointer shoves points aside; they swing back.
    vec3 dp = pos - uPointer;
    acc += normalize(dp + vec3(0.0001)) * uPointerOn * 28.0 * exp(-dot(dp, dp) / 0.28);

    // A boop: a shock ring out from Digi.
    vec3 fromC = pos - uCentre;
    float ripple = exp(-pow((length(fromC) - uPulse * 5.0) * 2.2, 2.0)) * exp(-uPulse * 1.2);
    acc += normalize(fromC + vec3(0.0001)) * ripple * 42.0;

    vel += acc * uDt;
    // A little under critical damping: shapes settle with a touch of overshoot.
    vec3 follow = targetVel * wake * (1.0 - transit);
    vel = follow + (vel - follow) * exp(-(2.0 * sqrt(max(k, 1.0)) * 0.8) * uDt);
    float sp = length(vel);
    if (sp > 12.0) vel *= 12.0 / sp;
    gl_FragColor = vec4(vel, 1.0);
  }
`;

export const SIM_POS = /* glsl */ `
  uniform float uDt;
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 p = texture2D(tPos, uv);
    p.xyz += texture2D(tVel, uv).xyz * uDt;
    gl_FragColor = p;
  }
`;

/* ——— Drawing the points ——— */

export const SWARM_VERT = /* glsl */ `
  ${SHAPES}
  uniform sampler2D tPos;
  uniform sampler2D tVel;
  uniform float uSize;
  uniform float uPower;
  uniform float uFocus;
  uniform float uAperture;
  uniform float uPulse;
  uniform vec3 uCentre;

  attribute vec4 aSeed;
  attribute vec2 aGrid;
  attribute vec2 aRef;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;

  void main() {
    T = uTime;
    vec4 r = aSeed;
    Pt A; Pt B; float st;
    morph(r, aGrid, A, B, st);
    vec3 p = texture2D(tPos, aRef).xyz;
    float speed = length(texture2D(tVel, aRef).xyz);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float depth = max(0.5, -mv.z);

    // Depth of field: off the focal plane a point grows into a soft, dim disc.
    float coc = min(abs(depth - uFocus) * uAperture, 0.9);
    float size = mix(A.s, B.s, st) * (1.0 + coc * 1.3);
    float twinkle = 0.8 + 0.2 * sin(uTime * (1.3 + r.y * 2.7) + r.x * 61.0);
    float ripple = exp(-pow((length(p - uCentre) - uPulse * 5.0) * 2.2, 2.0)) * exp(-uPulse * 1.2);

    vColor = mix(A.c, B.c, st) * (1.0 + min(speed * 0.1, 0.8) + ripple * 1.4);
    vAlpha = mix(A.a, B.a, st) * twinkle / (1.0 + coc * coc * 9.0) * smoothstep(0.1, 0.6, uPower);
    vSoft = clamp(coc * 1.6, 0.0, 1.0);
    gl_PointSize = uSize * size / depth;
  }
`;

export const SWARM_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // In focus: a hot core with a long falloff. Out of focus: a flat disc.
    float glow = 0.022 / max(d, 0.004) - 0.044;
    float core = smoothstep(0.14, 0.0, d);
    float sharp = clamp(glow * 0.55 + core, 0.0, 1.6);
    float disc = smoothstep(0.5, 0.4, d) * 0.22;
    float a = mix(sharp, disc, vSoft);
    gl_FragColor = vec4(vColor * a * vAlpha * 0.62, 1.0);
  }
`;

/* ——— The visor ——— */

export const VISOR_COMMON = /* glsl */ `
  uniform float uPower;
  uniform float uOpen;
  uniform float uHappy;
  uniform float uLove;
  uniform float uScan;
  uniform float uRead;
  uniform float uDing;
  uniform float uSeam;
  uniform vec2 uLook;
  uniform float uDgTime;
  varying vec2 vDgUv;
  ${VISOR_MAP}

  float dgBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  float dgArc(vec2 p, float ap, float ra, float rb) {
    vec2 sc = vec2(sin(ap), cos(ap));
    p.x = abs(p.x);
    return ((sc.y * p.x > sc.x * p.y) ? length(p - sc * ra) : abs(length(p) - ra)) - rb;
  }
  float dgHeart(vec2 p) {
    p.x = abs(p.x);
    if (p.y + p.x > 1.0) return sqrt(dot(p - vec2(0.25, 0.75), p - vec2(0.25, 0.75))) - sqrt(2.0) / 4.0;
    vec2 a = p - vec2(0.0, 1.0);
    vec2 b = p - 0.5 * max(p.x + p.y, 0.0);
    return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
  }
  /* One eye, as on the site robot: an outlined rounded rectangle with
     a gap at each side; blinking squeezes it to a line. Happy bends it
     into an arc, love fills it as a heart. */
  float dgEye(vec2 p) {
    float hy = mix(0.022, 0.215, uOpen);
    vec2 b = vec2(0.135, hy);
    float ring = abs(dgBox(p, b, min(0.105, hy))) - 0.031;
    float gap = dgBox(vec2(abs(p.x) - b.x, p.y), vec2(0.07, 0.03 * smoothstep(0.06, 0.13, hy)), 0.0);
    float d = max(ring, -gap);
    float happy = dgArc(p - vec2(0.0, -0.1), 1.05, 0.165, 0.031);
    d = mix(d, happy, uHappy);
    float heart = dgHeart(p * 3.1 + vec2(0.0, 0.52)) / 3.1;
    return mix(d, heart, uLove);
  }
`;

/** Runs after the metalness map is read: the visor is wherever the map
 *  says metal, inside the dome. It becomes dark glass. */
export const VISOR_SURFACE = /* glsl */ `
  vec2 dgL = dgVisorLocal(vDgUv);
  float dgVisor = 0.0;
  #ifdef USE_METALNESSMAP
    dgVisor = smoothstep(0.45, 0.75, texelMetalness.b) * (1.0 - smoothstep(1.12, 1.2, length(dgL)));
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.003, 0.006, 0.013), dgVisor);
  metalnessFactor = mix(metalnessFactor, 0.0, dgVisor);
  roughnessFactor = mix(roughnessFactor, 0.035, dgVisor);
`;

/** Runs after the environment light is gathered: the glass reflects the
 *  room at less than half strength, so it reads dark with crisp highlights. */
export const VISOR_REFLECTIONS = /* glsl */ `
  #if defined( RE_IndirectSpecular )
    radiance *= mix(1.0, 0.45, dgVisor);
    #ifdef USE_CLEARCOAT
      clearcoatRadiance *= mix(1.0, 0.4, dgVisor);
    #endif
  #endif
`;

/** Runs after the emissive map: the face. */
export const VISOR_EMISSIVE = /* glsl */ `
  {
    totalEmissiveRadiance *= uSeam;
    vec2 L = dgL;
    vec2 look = uLook * vec2(0.13, 0.09);
    float dl = dgEye(L - vec2(-0.37, 0.02) - look);
    float dr = dgEye(L - vec2(0.37, 0.02) - look);
    float d = min(dl, dr);
    float aa = max(fwidth(d), 0.0015) * 1.1;
    float eye = 1.0 - smoothstep(-aa, aa, d);
    float glow = exp(-max(d, 0.0) * 20.0) * 0.32;

    // Boot: a line across the visor, opening like an old screen.
    float reveal = smoothstep(0.0, 0.035, (uPower - 0.3) * 2.4 - abs(L.y));
    float line = (1.0 - smoothstep(0.0, 0.022, abs(L.y))) * step(abs(L.x), uPower * 3.6)
               * (1.0 - smoothstep(0.32, 0.55, uPower)) * step(0.001, uPower);
    float flick = mix(1.0, 0.5 + 0.5 * step(0.42, fract(uDgTime * 17.0)),
                      smoothstep(0.3, 0.42, uPower) * (1.0 - smoothstep(0.62, 0.82, uPower)));

    // Scanning: a bar of light sweeping the visor.
    float sy = sin(uDgTime * 2.3) * 0.5;
    float scan = exp(-pow((L.y - sy) * 15.0, 2.0)) * uScan * (1.0 - smoothstep(0.75, 1.05, abs(L.x)));

    // Reading: rows of text running up behind the eyes.
    float rowPos = L.y * 7.0 - uDgTime * 1.6;
    float rowId = floor(rowPos);
    float rowLen = 3.0 + 4.0 * fract(sin(rowId * 91.3) * 437.5);
    float dash = step(0.45, fract(L.x * rowLen + rowId * 0.37));
    float text = (1.0 - smoothstep(0.1, 0.18, abs(fract(rowPos) - 0.5))) * dash * uRead
               * (1.0 - smoothstep(0.62, 0.95, length(L))) * smoothstep(0.0, 0.07, d);

    vec3 eyeCol = vec3(0.84, 0.92, 1.0);
    vec3 glowCol = vec3(0.16, 0.48, 0.89);
    vec3 face = eyeCol * eye * 2.7 + glowCol * glow + glowCol * scan * 2.6 + glowCol * text * 1.1
              + glowCol * 0.03 * (1.0 - smoothstep(0.2, 1.1, length(L)));
    face *= reveal * flick;
    face += eyeCol * line * 6.0;
    face += vec3(1.0, 0.97, 0.88) * uDing * exp(-length(L) * 2.2) * 1.4;
    totalEmissiveRadiance = mix(totalEmissiveRadiance, face, dgVisor);
  }
`;

/* ——— The room ——— */

export const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const BACKDROP_FRAG = /* glsl */ `
  uniform vec2 uGlow;
  uniform float uAspect;
  uniform float uLift;
  uniform float uWarm;
  uniform float uBloomPass;
  varying vec2 vUv;
  float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 q = vUv - uGlow;
    q.x *= uAspect;
    float g = exp(-dot(q, q) * 2.6);
    vec3 base = mix(vec3(0.0018, 0.0042, 0.0095), vec3(0.004, 0.0085, 0.018), vUv.y);
    vec3 glow = mix(vec3(0.02, 0.07, 0.17), vec3(0.06, 0.07, 0.03), uWarm) * g * (0.85 + uLift);
    float vig = smoothstep(1.25, 0.35, length((vUv - 0.5) * vec2(uAspect, 1.0)));
    vec3 col = (base + glow) * mix(0.55, 1.0, vig);
    col += (grain(gl_FragCoord.xy) - 0.5) * 0.0025;
    gl_FragColor = vec4(col * (1.0 - uBloomPass), 1.0);
  }
`;

/** The scanning sheet: a fan of light from the visor to the scan line. */
export const SHEET_VERT = /* glsl */ `
  attribute float aAlong;
  attribute float aAcross;
  varying float vAlong;
  varying float vAcross;
  void main() {
    vAlong = aAlong;
    vAcross = aAcross;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const SHEET_FRAG = /* glsl */ `
  uniform float uOpacity;
  uniform float uTime;
  varying float vAlong;
  varying float vAcross;
  void main() {
    float edge = smoothstep(0.0, 0.12, vAcross) * smoothstep(1.0, 0.88, vAcross);
    float fade = mix(1.0, 0.3, vAlong) * smoothstep(0.0, 0.08, vAlong);
    float ripple = 0.75 + 0.25 * sin(vAlong * 40.0 - uTime * 6.0);
    vec3 col = vec3(0.16, 0.48, 0.89) * fade * ripple * edge * uOpacity * 0.1;
    col += vec3(0.62, 0.77, 1.0) * smoothstep(0.97, 1.0, vAlong) * edge * uOpacity * 0.55;
    gl_FragColor = vec4(col, 1.0);
  }
`;
