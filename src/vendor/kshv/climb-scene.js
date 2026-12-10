// The Climb by Keshav Bagaade — https://www.kshv.me/
// Adapted from the published scene module. The renderer and assets run locally.
import * as t from "react/jsx-runtime";
import * as l from "react";
import * as n from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
let i = [
  "        ",
  "..:'\\|//",
  "..:*=*##",
  "..:+*ooo",
  "..:-===#",
  "..:+=###",
  ".~~ssSS$",
  " ...:::o",
  ".:+*%&#@",
  "..:sSS$S",
  "|\\-/|\\-/",
  "*%&@*%&@",
];
async function s() {
  let e = new Image();
  ((e.src = "/illustrations/the-climb/clouds.webp"), await e.decode());
  let t = new n.Texture(e);
  return (
    (t.colorSpace = n.SRGBColorSpace),
    (t.wrapS = n.RepeatWrapping),
    (t.magFilter = n.LinearFilter),
    (t.minFilter = n.LinearMipmapLinearFilter),
    (t.generateMipmaps = !0),
    (t.needsUpdate = !0),
    t
  );
}
function f(e, t = !1) {
  let o = null !== e[0].index,
    r = new Set(Object.keys(e[0].attributes)),
    a = new Set(Object.keys(e[0].morphAttributes)),
    l = {},
    i = {},
    s = e[0].morphTargetsRelative,
    u = new n.BufferGeometry(),
    d = 0;
  for (let n = 0; n < e.length; ++n) {
    let f = e[n],
      c = 0;
    if (o !== (null !== f.index))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            n +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
        ),
        null
      );
    for (let e in f.attributes) {
      if (!r.has(e))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              n +
              '. All geometries must have compatible attributes; make sure "' +
              e +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      (void 0 === l[e] && (l[e] = []), l[e].push(f.attributes[e]), c++);
    }
    if (c !== r.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            n +
            ". Make sure all geometries have the same number of attributes.",
        ),
        null
      );
    if (s !== f.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            n +
            ". .morphTargetsRelative must be consistent throughout all geometries.",
        ),
        null
      );
    for (let e in f.morphAttributes) {
      if (!a.has(e))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              n +
              ".  .morphAttributes must be consistent throughout all geometries.",
          ),
          null
        );
      (void 0 === i[e] && (i[e] = []), i[e].push(f.morphAttributes[e]));
    }
    if (t) {
      let e;
      if (o) e = f.index.count;
      else {
        if (void 0 === f.attributes.position)
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
                n +
                ". The geometry must have either an index or a position attribute",
            ),
            null
          );
        e = f.attributes.position.count;
      }
      (u.addGroup(d, e, n), (d += e));
    }
  }
  if (o) {
    let t = 0,
      o = [];
    for (let r = 0; r < e.length; ++r) {
      let a = e[r].index;
      for (let e = 0; e < a.count; ++e) o.push(a.getX(e) + t);
      t += e[r].attributes.position.count;
    }
    u.setIndex(o);
  }
  for (let e in l) {
    let t = c(l[e]);
    if (!t)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
            e +
            " attribute.",
        ),
        null
      );
    u.setAttribute(e, t);
  }
  for (let e in i) {
    let t = i[e][0].length;
    if (0 !== t) {
      ((u.morphAttributes = u.morphAttributes || {}),
        (u.morphAttributes[e] = []));
      for (let o = 0; o < t; ++o) {
        let t = [];
        for (let r = 0; r < i[e].length; ++r) t.push(i[e][r][o]);
        let r = c(t);
        if (!r)
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
                e +
                " morphAttribute.",
            ),
            null
          );
        u.morphAttributes[e].push(r);
      }
    }
  }
  return u;
}
function c(e) {
  let t,
    o,
    r,
    a = -1,
    l = 0;
  for (let n = 0; n < e.length; ++n) {
    let i = e[n];
    if ((void 0 === t && (t = i.array.constructor), t !== i.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
        ),
        null
      );
    if ((void 0 === o && (o = i.itemSize), o !== i.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
        ),
        null
      );
    if ((void 0 === r && (r = i.normalized), r !== i.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
        ),
        null
      );
    if ((-1 === a && (a = i.gpuType), a !== i.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
        ),
        null
      );
    l += i.count * o;
  }
  let i = new t(l),
    s = new n.BufferAttribute(i, o, r),
    f = 0;
  for (let t = 0; t < e.length; ++t) {
    let r = e[t];
    if (r.isInterleavedBufferAttribute) {
      let e = f / o;
      for (let t = 0, a = r.count; t < a; t++)
        for (let a = 0; a < o; a++) {
          let o = r.getComponent(t, a);
          s.setComponent(t + e, a, o);
        }
    } else i.set(r.array, f);
    f += r.count * o;
  }
  return (void 0 !== a && (s.gpuType = a), s);
}
let u = [0.35, 6.35],
  d = [1.9, -7.4],
  m = [4.4, -16.5],
  h = (e, t, o) => {
    let r = Math.min(1, Math.max(0, (o - e) / (t - e)));
    return r * r * (3 - 2 * r);
  },
  p = (e, t) => {
    let o = 15.5 * Math.exp(-((e - 1.5) ** 2 / 578 + (t + 17) ** 2 / 420.5)),
      r =
        0.35 * Math.sin(0.21 * e + 1.2) * Math.sin(0.17 * t - 0.6) +
        0.18 * Math.sin(0.53 * e + 0.37 * t),
      a = Math.hypot(e - 1.5, t + 12),
      l = h(48, 130, a),
      n = h(150, 225, a + 22 * Math.sin(0.019 * e + 0.7) * Math.sin(0.023 * t));
    return (
      o +
      r +
      l *
        (5.5 +
          3.8 * Math.sin(0.021 * e + 1.3) * Math.sin(0.017 * t + 0.4) +
          2.3 * Math.sin(0.053 * e + 0.041 * t) +
          1.1 * Math.sin(0.11 * e - 0.09 * t)) *
        (1 - n) -
      12 * n
    );
  },
  v = p(...u),
  y = p(...d) + 0.3,
  b = p(...m) + 1.5,
  g = [2.3, 32],
  x = [
    { a: g, b: u, ya: p(...g), yb: v - 0.1, inner: 1.2, outer: 3 },
    { a: m, b: m, ya: b, yb: b, inner: 5, outer: 7.5 },
    { a: d, b: d, ya: y, yb: y, inner: 4.2, outer: 6.6 },
    { a: u, b: d, ya: v, yb: y, inner: 1.45, outer: 3.6 },
    { a: d, b: m, ya: y, yb: b, inner: 1.4, outer: 3.2 },
  ];
function w(e, t, o) {
  let r = e.b[0] - e.a[0],
    a = e.b[1] - e.a[1],
    l = r * r + a * a,
    n =
      0 === l
        ? 0
        : Math.min(1, Math.max(0, ((t - e.a[0]) * r + (o - e.a[1]) * a) / l)),
    i = Math.hypot(t - (e.a[0] + r * n), o - (e.a[1] + a * n));
  return {
    y: e.ya + (e.yb - e.ya) * n,
    k: 1 - h(e.inner, e.outer, i),
    dist: i,
  };
}
function M(e, t) {
  let o = p(e, t);
  for (let r of x) {
    let { y: a, k: l } = w(r, e, t);
    o += (a - o) * l;
  }
  return o;
}
function S(e, t) {
  let { dist: o } = w(x[0], e, t);
  return 1 - h(0.85, 1.35, o);
}
function C(e, t) {
  if (S(e, t) > 0.4) return !0;
  for (let o of x.slice(1)) if (w(o, e, t).dist < 0.92 * o.inner) return !0;
  return !1;
}
function A(e) {
  let t = e;
  return () => {
    t |= 0;
    let e = Math.imul((t = (t + 0x6d2b79f5) | 0) ^ (t >>> 15), 1 | t);
    return (
      (((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e) ^ (e >>> 14)) >>> 0) /
      0x100000000
    );
  };
}
let k = (e) => {
    let t = new n.Color(e);
    return `vec3(${t.r.toFixed(4)},${t.g.toFixed(4)},${t.b.toFixed(4)})`;
  },
  T = `
uniform float uT;
// 0 is midday, .5 is dusk, 1 is deep night.
uniform float uDay;
vec3 byTime(vec3 day, vec3 dusk, vec3 night) {
    return uDay < .5 ? mix(day, dusk, smoothstep(0., .5, uDay)) : mix(dusk, night, smoothstep(.5, 1., uDay));
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
    float a = .5, v = 0.;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.; a *= .5; }
    return v;
}
// Wind arrives in long bands running across the hill, each one laying the grass over as it passes.
float gust(vec2 p) {
    vec2 d = vec2(.82, .57);
    float s = dot(p, d);
    float band = sin(s * .62 - uT * 1.25 + 3.2 * fbm(p * .09 + uT * .03));
    float fine = noise(p * .7 - d * uT * .9);
    return clamp(.5 + .42 * band + .36 * (fine - .5), 0., 1.);
}
// The shadow of a cloud nobody can see. 1 is full sun, and the lit fields slide slowly across the land.
float cloudSun(vec2 p) {
    return smoothstep(.26, .46, fbm(p * .042 + vec2(-uT * .018, uT * .007) + vec2(4.4, 1.9)));
}
float meadow(vec2 p) {
    float drift = fbm(p * .15 + vec2(7.3, 2.1));
    float fleck = noise(p * 2.6);
    // Kept clear around the gate and the hall, so the red has dark ground to sit on.
    vec2 foot = vec2(${u[0]}, ${u[1]}), run = vec2(${d[0]}, ${d[1]}) - foot;
    float climb = length(p - foot - run * clamp(dot(p - foot, run) / dot(run, run), 0., 1.));
    float clearing = smoothstep(3.2, 6., climb) * smoothstep(5., 10., length(p - vec2(${d[0]}, ${d[1]}))) * smoothstep(6., 10., length(p - vec2(${m[0]}, ${m[1]})));
    // Out on the plain it would only read as grey at this distance, so the pampas stays on the hill.
    float onHill = 1. - smoothstep(26., 44., length(p - vec2(1.5, -12.)));
    return smoothstep(.52, .6, drift + (fleck - .5) * .14) * clearing * onHill;
}
vec3 grassAt(vec2 p, float g) {
    float n = fbm(p * .33);
    vec3 c = mix(${k("#2c6426")}, ${k("#7c9f38")}, smoothstep(.25, .72, n));
    c = mix(c, ${k("#a8b348")}, smoothstep(.55, .85, fbm(p * .11 + 40.)) * .55);
    c = mix(c, ${k("#d2b04e")}, smoothstep(.6, .78, fbm(p * .08 + 83.)) * .5);
    // Dark hollows in the long grass, so it never reads as one flat colour.
    c *= mix(.16, 1.12, smoothstep(.3, .56, fbm(p * .46 + 9.)));
    c = mix(c, ${k("#c6dfae")}, g * g * .3);
    c = mix(c, ${k("#f8f5ea")}, meadow(p) * (.72 + .28 * noise(p * 5.)));
    return c;
}
vec3 skyAt(float el) {
    vec3 day = mix(${k("#f6d9a8")}, ${k("#7fb6d6")}, smoothstep(.0, 1.1, el));
    day = mix(day, ${k("#1f74b4")}, smoothstep(.9, 3.2, el));
    day = mix(day, ${k("#0a3a86")}, smoothstep(2.6, 8., el));
    vec3 dusk = mix(${k("#ffc65a")}, ${k("#ff7a2a")}, smoothstep(.0, 2.4, el));
    dusk = mix(dusk, ${k("#ea4f76")}, smoothstep(3., 6.5, el));
    dusk = mix(dusk, ${k("#6a30a4")}, smoothstep(6., 14., el));
    vec3 night = mix(${k("#27356e")}, ${k("#101a4c")}, smoothstep(.0, 3., el));
    night = mix(night, ${k("#050a22")}, smoothstep(2.5, 10., el));
    return byTime(day, dusk, night);
}
`;
function E(e, t, o) {
  return (
    (e.onBeforeCompile = (r) => {
      ((r.uniforms.uT = t.uT),
        (r.uniforms.uDay = t.uDay),
        (r.vertexShader = r.vertexShader
          .replace(
            "#include <common>",
            `#include <common>
                ${T}
                varying vec3 vW;
                varying float vH;
                varying float vLean;
                varying float vSeed;`,
          )
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
                vec4 originW = vec4(0., 0., 0., 1.);
                #ifdef USE_INSTANCING
                    originW = instanceMatrix * originW;
                #endif
                originW = modelMatrix * originW;
                vLean = gust(originW.xz);
                ${o.terrain ? "vH = .45;" : ""}
                ${
                  o.grass && !o.terrain
                    ? `vH = position.y;
                           // Pampas stands taller than the grass around it, and goes over further.
                           float plume = meadow(originW.xz);
                           float bend = vLean * (1. + plume * .5) + .08 * sin(uT * 2.3 + originW.x * 3.);
                           transformed.y *= 1. + plume * 1.1;
                           transformed.x += position.y * position.y * bend * 1.3;
                           transformed.y -= position.y * position.y * bend * .55;`
                    : o.terrain
                      ? ""
                      : "vH = 1.;"
                }
                ${o.flame ? `transformed *= smoothstep(${o.festive ? ".34, .5" : ".56, .78"}, uDay);` : ""}
                ${o.flutter ? "transformed.xz += .05 * sin(uT * 3.4 + position.x * 7. + position.y * 11.) * vec2(.8, .6);" : ""}
                ${
                  o.cloak
                    ? `float ripple = uv.y * uv.y;
                           transformed.x -= ripple * (.42 + .5 * vLean + .14 * sin(uv.y * 6. - uT * 3.1 + uv.x * 2.2));
                           transformed.z += ripple * .13 * sin(uv.y * 8. - uT * 3.7 + uv.x * 4.);
                           transformed.y += ripple * (.1 * sin(uv.y * 9. - uT * 2.8 + uv.x * 5.) + .14 * vLean);`
                    : ""
                }
                ${
                  o.drift
                    ? `float seed = hash(originW.xz);
                           vSeed = seed;
                           float spin = uT * (1.2 + seed * 2.4) + seed * 40.;
                           transformed.xy = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * transformed.xy;
                           transformed.yz = mat2(cos(spin * .7), -sin(spin * .7), sin(spin * .7), cos(spin * .7)) * transformed.yz;
                           // Carried on the same wind as the grass, wrapping round a box around the hill.
                           vec3 box0 = vec3(-13., 0., -18.);
                           vec3 boxSize = vec3(27., 24., 34.);
                           vec3 carried = originW.xyz + vec3(.82, -.17, .57) * uT * (1.2 + seed * 1.1);
                           carried.y += sin(uT * .9 + seed * 30.) * .7;
                           transformed += mod(carried - box0, boxSize) + box0 - originW.xyz;`
                    : ""
                }`,
          )
          .replace(
            "#include <project_vertex>",
            `#include <project_vertex>
                vec4 worldW = vec4(transformed, 1.);
                #ifdef USE_INSTANCING
                    worldW = instanceMatrix * worldW;
                #endif
                vW = (modelMatrix * worldW).xyz;`,
          )),
        (r.fragmentShader = r.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
                ${T}
                varying vec3 vW;
                varying float vH;
                varying float vLean;
                varying float vSeed;`,
          )
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
                ${
                  o.grass
                    ? `vec3 turf = grassAt(vW.xz, vLean) * mix(mix(.62, .98, meadow(vW.xz)), 1.18, clamp(vH * 1.5, 0., 1.));
                           #ifdef IS_TERRAIN
                               turf = mix(turf, ${k("#2c2a26")}, vColor.r);
                           #endif
                           diffuseColor.rgb = turf;`
                    : ""
                }`,
          )
          .replace(
            "#include <dithering_fragment>",
            `#include <dithering_fragment>
                ${
                  o.leafy
                    ? `// Canopies break up into lit clumps with black shade between them.
                           float clump = fbm(vW.xz * 1.5 + vW.y * vec2(1.3, -.9));
                           gl_FragColor.rgb *= mix(.2, 1.35, smoothstep(.3, .52, clump));`
                    : ""
                }
                float sunlit = cloudSun(vW.xz);
                gl_FragColor.rgb *= mix(${k("#7f93b4")}, vec3(1.), sunlit);
                float dist = length(vW - cameraPosition);
                float air = 1. - exp(-pow(max(dist - 130., 0.) * .0034, 1.15));
                gl_FragColor.rgb = mix(gl_FragColor.rgb, skyAt(.5), air);
                ${
                  o.grass
                    ? `float kind = meadow(vW.xz) > .55 ? 2. : 1.;
                           #ifdef IS_TERRAIN
                               if (vColor.r > .5) kind = 4.;
                           #endif
                           gl_FragColor.a = kind + clamp(vLean, 0., 1.) * .9;`
                    : `gl_FragColor.a = ${o.family}.;`
                }
                ${
                  o.flame
                    ? `// Lit from within, so no shade or haze touches it, and it's well past white for the halation to catch.
                           float flicker = .78 + .22 * sin(uT * (5. + hash(vW.xz) * 6.) + hash(vW.zx) * 40.);
                           gl_FragColor.rgb = diffuseColor.rgb * 5.5 * flicker;`
                    : ""
                }
                ${
                  o.drift
                    ? `// The petals of the day are fireflies by night.
                           // Only some of them, and only low over the land: higher up they'd read as stars.
                           float lit = step(vSeed, .28) * smoothstep(15., 9., vW.y);
                           gl_FragColor.rgb = mix(gl_FragColor.rgb * mix(1., .25, smoothstep(.62, .9, uDay)), ${k("#ffc45a")} * 3.4, lit * smoothstep(.62, .9, uDay));`
                    : ""
                }`,
          )),
        o.grass &&
          e.vertexColors &&
          (r.fragmentShader = `#define IS_TERRAIN
${r.fragmentShader}`));
    }),
    (e.customProgramCacheKey = () => JSON.stringify(o) + e.vertexColors),
    e
  );
}
class G {
  parts = [];
  add(e, t, o) {
    let r = e.index ? e.toNonIndexed() : e.clone();
    (r.deleteAttribute("uv"), r.applyMatrix4(o));
    let a = "string" == typeof t ? new n.Color(t) : t,
      l = r.attributes.position.count,
      i = new Float32Array(3 * l);
    for (let e = 0; e < l; e++) i.set([a.r, a.g, a.b], 3 * e);
    return (
      r.setAttribute("color", new n.BufferAttribute(i, 3)),
      this.parts.push(r),
      this
    );
  }
  box(e, t, o, r, a) {
    return this.add(new n.BoxGeometry(e, t, o), r, a);
  }
  bake() {
    let e = f(this.parts, !1);
    return (this.parts.forEach((e) => e.dispose()), e);
  }
}
let $ = (e, t, o, r = 0, a = 1, l = 1, i = 1, s = 0, f = 0) =>
    new n.Matrix4().compose(
      new n.Vector3(e, t, o),
      new n.Quaternion().setFromEuler(new n.Euler(s, r, f, "YXZ")),
      new n.Vector3(a, l, i),
    ),
  L = (e, t, o, r, a = 0, l = 0, n = 0) =>
    e.clone().multiply($(t, o, r, a, 1, 1, 1, l, n)),
  z = (e, t) => [d[0] + 0.958 * e - 0.286 * t, d[1] - 0.286 * e - 0.958 * t];
function R(e, t) {
  let o = new n.IcosahedronGeometry(1, e),
    r = o.attributes.position,
    a = new n.Vector3();
  for (let e = 0; e < r.count; e++) {
    a.fromBufferAttribute(r, e);
    let o =
      0.11 * Math.sin(4.1 * a.x + t) * Math.sin(3.7 * a.y + 2 * t) +
      0.08 * Math.sin(7.3 * a.z + 5.1 * a.x + t) +
      0.05 * Math.sin(11 * a.y + 9 * a.z);
    (a.multiplyScalar(1 + o), r.setXYZ(e, a.x, a.y, a.z));
  }
  return (o.computeVertexNormals(), o);
}
let F = [
    "#fbd09a",
    "#f5b882",
    "#ffe0b0",
    "#e8995f",
    "#c9703f",
    "#f7c48c",
    "#a85a30",
  ],
  I = "#ffd9a6",
  D = "#f2ae74",
  _ = "#c0642f",
  P = "#dc2a1a",
  B = "#1f3fb0",
  W = "#f7b51b",
  U = "#f5761a";
function N(e, t) {
  for (let [o, r] of (e.box(0.62, 0.16, 0.62, D, L(t, 0, 0.08, 0)),
  e.add(new n.CylinderGeometry(0.1, 0.15, 1.2, 10), I, L(t, 0, 0.74, 0)),
  [
    [0.62, 0.3],
    [0.98, 0.25],
    [1.32, 0.2],
  ])) {
    e.add(new n.CylinderGeometry(r, 0.8 * r, 0.07, 12), _, L(t, 0, o, 0));
    for (let a = 0; a < 5; a++) {
      let l = (a / 5) * Math.PI * 2;
      e.add(
        new n.ConeGeometry(0.05, 0.16, 6),
        "#ffb021",
        L(t, Math.cos(l) * r, o + 0.11, Math.sin(l) * r),
      );
    }
  }
  (e.add(new n.ConeGeometry(0.11, 0.36, 8), "#ff8a1a", L(t, 0, 1.56, 0)),
    e.add(new n.ConeGeometry(0.05, 0.2, 8), "#ffe27a", L(t, 0, 1.52, 0.03)));
}
function H(e, t, o, r, a, l) {
  for (let n = 0; n < 9; n++) {
    let i = (n + 0.5) / 9 - 0.5,
      s = -0.26 * (2 * i) ** 2;
    (e.box(
      a / 9 + 0.04,
      0.3,
      0.44,
      n % 2 ? I : D,
      L(o, i * a, r + s, 0, 0, 0, -(0.5 * i * 0.5)),
    ),
      t.box(
        (a / 9) * 0.7,
        0.14,
        0.05,
        l,
        L(o, i * a, r + s, 0.24, 0, 0, -(0.5 * i * 0.5)),
      ));
  }
  for (let l of [-1, 1])
    (t.add(
      new n.CylinderGeometry(0.28, 0.28, 0.46, 18),
      W,
      L(o, (l * a) / 2 + 0.16 * l, r - 0.2, 0, 0, Math.PI / 2),
    ),
      e.add(
        new n.CylinderGeometry(0.14, 0.14, 0.5, 12),
        _,
        L(o, (l * a) / 2 + 0.16 * l, r - 0.2, 0, 0, Math.PI / 2),
      ));
}
function j(e, t, o, r, a, l, i) {
  let s = o;
  for (let o = 0; o < a; o++) {
    let f = o / (a - 1),
      c = r * (1 - f ** 3.2 * 0.68),
      u = o % 3 == 2;
    for (let [r, a] of (e.box(
      c,
      0.84 * l,
      c,
      u ? _ : o % 2 ? I : D,
      L(t, 0, s + l / 2, 0),
    ),
    [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])) {
      let d = 0.3 * c;
      if (
        (e.box(
          r ? 0.7 * l : d,
          0.9 * l,
          a ? 0.7 * l : d,
          u ? P : I,
          L(t, (r * c) / 2, s + l / 2, (a * c) / 2),
        ),
        i && f < 0.86)
      ) {
        let e = c / 2 + 0.36 * l;
        u
          ? i.paint.add(
              new n.SphereGeometry(0.46 * l, 8, 6),
              W,
              L(t, r * e, s + l / 2, a * e),
            )
          : o % 3 == 0 &&
            i.dark.box(
              r ? 0.04 : 0.7 * d,
              0.8 * l,
              a ? 0.04 : 0.7 * d,
              "#6a3018",
              L(t, r * e, s + l / 2, a * e),
            );
      }
    }
    s += l;
  }
  return s;
}
function q(e, t, o, r, a, l) {
  let i = $(o, M(o, r) - 0.02, r, a, l, l, l),
    s = "#5a4f62",
    f = (e, t, o, r, a, l = 0) => i.clone().multiply($(r, a, l, 0, e, t, o));
  for (let [t, o] of [
    [-0.72, -0.34],
    [0.62, -0.34],
    [-0.72, 0.34],
    [0.62, 0.34],
  ])
    e.add(new n.CylinderGeometry(0.17, 0.21, 0.92, 10), s, L(i, t, 0.46, o));
  for (let t of (e.add(
    new n.SphereGeometry(1, 16, 12),
    s,
    f(1.1, 0.74, 0.66, 0, 1.3),
  ),
  e.add(new n.SphereGeometry(1, 14, 10), s, f(0.46, 0.46, 0.42, 1.1, 1.5)),
  [-1, 1]))
    (e.add(
      new n.SphereGeometry(1, 10, 8),
      "#6f5f72",
      f(0.3, 0.38, 0.06, 0.96, 1.5, 0.45 * t),
    ),
      e.add(
        new n.ConeGeometry(0.05, 0.48, 6),
        "#fff4dc",
        L(i, 1.42, 1.08, 0.16 * t, 0, 0, 2.2),
      ));
  for (let t = 0; t < 6; t++) {
    let o = t / 5;
    e.add(
      new n.CylinderGeometry(0.12 - 0.07 * o, 0.14 - 0.07 * o, 0.3, 8),
      s,
      L(i, 1.46 + 0.2 * o, 1.3 - 1.04 * o, 0, 0, 0, 0.3 - 0.5 * o),
    );
  }
  (e.box(0.04, 0.5, 0.04, s, L(i, -1.14, 1.05, 0)),
    t.add(new n.SphereGeometry(1, 14, 10), B, f(0.72, 0.76, 0.69, -0.08, 1.31)),
    t.box(1.36, 0.08, 1.3, W, L(i, -0.08, 0.92, 0)),
    t.box(0.84, 0.3, 0.72, W, L(i, -0.08, 2.06, 0)),
    t.box(0.2, 0.2, 0.05, W, L(i, 1.32, 1.68, 0)));
}
function O(e, t, o, r, a) {
  let l = $(t, M(t, o), o, r, a, a, a);
  for (let t = 0; t < 15; t++) {
    let o = L(l, 0, 0.5, -0.1, 0, 0, -1.32 + (t / 14) * 2.64);
    (e.box(0.09, 1.1, 0.02, t % 2 ? "#0f9d8a" : "#14866f", L(o, 0, 0.55, 0)),
      e.box(0.15, 0.17, 0.03, W, L(o, 0, 1.05, 0)),
      e.box(0.08, 0.09, 0.04, B, L(o, 0, 1.05, 0.01)));
  }
  for (let t of (e.add(
    new n.SphereGeometry(0.2, 12, 10),
    "#1f4fd0",
    L(l, 0, 0.42, 0.05),
  ),
  e.add(
    new n.CylinderGeometry(0.05, 0.09, 0.42, 8),
    "#1f6fe0",
    L(l, 0, 0.74, 0.12),
  ),
  e.add(new n.SphereGeometry(0.08, 8, 8), "#1f6fe0", L(l, 0, 0.98, 0.14)),
  [-1, 1]))
    e.box(0.03, 0.34, 0.03, "#c7863a", L(l, 0.07 * t, 0.15, 0.05));
}
let V = (e, t) => {
    let o = e - d[0],
      r = t - d[1];
    return { across: 0.958 * o - 0.286 * r, back: -(0.286 * o) - 0.958 * r };
  },
  K = ["#7f9a4a", "#92a856", "#a6a652", "#6f8c46"],
  X = ["#d9592a", "#c94a24", "#e26a30"],
  Y = ["#2a6636", "#35733c", "#44803e", "#578c42", "#225632"],
  Z = new n.Vector3(20.8, 21, 55.8),
  J = new n.Vector3(0.9, 12.3, -7.4);
function Q({ font: e, clouds: o, onReady: s, time: c, festive: h }) {
  let {
      gl: p,
      size: g,
      viewport: x,
      invalidate: w,
      scene: ee,
      camera: et,
    } = (0, useThree)(),
    eo = (0, l.useMemo)(
      () =>
        (function (e, t = !1, o = !1) {
          let r,
            a,
            l = { uT: { value: 0 }, uDay: { value: 0.5 } },
            i = new n.Group(),
            s = A(23),
            c = new G(),
            h = new G(),
            p = new G(),
            g = new G(),
            x = new G(),
            w = new G(),
            Z = new G(),
            J = d[0] - u[0],
            Q = d[1] - u[1],
            ee = Math.hypot(J, Q),
            et = Math.atan2(J, Q),
            eo = ee / 21,
            er = (y - v) / 21;
          for (let e = 0; e < 21; e++) {
            let t = (e + 0.5) / 21,
              o = $(u[0] + J * t, v + (y - v) * t, u[1] + Q * t, et),
              r = -1.25;
            for (; r < 1.2; ) {
              let e = Math.min(1.25 - r, 0.5 + 0.95 * s()),
                t = F[Math.floor(s() * F.length)];
              (c.box(
                e - 0.03,
                2 * er + 0.3,
                0.98 * eo,
                t,
                L(o, r + e / 2, -0.15 - 0.25 * er * s(), 0),
              ),
                (r += e));
            }
            p.box(
              2.5,
              0.3 * er,
              0.05,
              "#6a2f1a",
              L(o, 0, 0.62 * er, -(0.5 * eo) - 0.01),
            );
          }
          let ea = Math.hypot(ee, y - v),
            el = -Math.atan2(y - v, ee);
          for (let e of [-1, 1]) {
            let t = (2.84 * e) / 2,
              o = Math.cos(et) * t,
              r = -Math.sin(et) * t;
            for (let e of (c.box(
              0.3,
              0.4,
              ea,
              "#e8995f",
              $(
                u[0] + J / 2 + o,
                (v + y) / 2 + 0.28,
                u[1] + Q / 2 + r,
                et,
                1,
                1,
                1,
                el,
              ),
            ),
            [0.015, 0.34, 0.67])) {
              let t = u[0] + J * e + 1.55 * o,
                a = u[1] + Q * e + 1.55 * r;
              N(c, $(t, v + (y - v) * e + 0.3, a, et, 1.6, 1.6, 1.6));
            }
            for (let e = 1; e < 12; e++) {
              let t = e / 12,
                a = u[0] + J * t + o,
                l = v + (y - v) * t + 0.28,
                i = u[1] + Q * t + r;
              (c.box(0.3, 0.72, 0.3, e % 2 ? I : D, $(a, l + 0.34, i, et)),
                h.add(new n.SphereGeometry(0.2, 8, 6), W, $(a, l + 0.84, i)));
            }
          }
          c.box(10.4, 0.4, 5, "#f2b078", $(d[0], y - 0.17, d[1], et));
          for (let e = 0; e < 11; e++) {
            let t = -4 + 0.8 * e;
            c.box(
              0.012,
              0.42,
              5,
              "#7d3a22",
              $(d[0] + Math.cos(et) * t, y - 0.16, d[1] - Math.sin(et) * t, et),
            );
          }
          for (let e of (!(function (e, t, o, r) {
            for (let o of [-1, 1]) {
              let a = 2 * o;
              for (let o of (e.box(0.6, 0.3, 0.6, _, L(r, a, 0.15, 0)),
              e.box(0.44, 4, 0.44, I, L(r, a, 2, 0)),
              [1, 2.1, 3.2]))
                t.add(
                  new n.CylinderGeometry(0.2, 0.2, 0.46, 14),
                  W,
                  L(r, a, o, 0, 0, Math.PI / 2),
                );
              (e.box(0.86, 0.5, 0.7, D, L(r, a, 4.25, 0)),
                t.box(0.9, 0.08, 0.74, P, L(r, a, 4.04, 0)));
            }
            for (let o of (H(e, t, r, 4.7, 6.4, P),
            H(e, t, r, 5.42, 5.8, B),
            H(e, t, r, 4 + 2.14, 5.2, P),
            [-1.2, 0, 1.2]))
              (e.box(0.14, 0.5, 0.14, D, L(r, o, 5.02, 0)),
                e.box(0.14, 0.5, 0.14, D, L(r, o, 5.74, 0)));
            let a = L(r, 0, 7.02, 0, 0, Math.PI / 2);
            (t.add(new n.CylinderGeometry(0.56, 0.56, 0.1, 24), W, a),
              e.add(new n.CylinderGeometry(0.34, 0.34, 0.14, 16), _, a),
              t.add(new n.CylinderGeometry(0.12, 0.12, 0.18, 12), P, a));
            for (let e = 0; e <= 22; e++) {
              let t = e / 22,
                a = -1.8 + 3.6 * t,
                l = 4.3 - 0.7 * Math.sin(t * Math.PI);
              o.box(0.17, 0.17, 0.05, e % 2 ? U : W, L(r, a, l, 0.1, e));
            }
          })(c, h, g, $(d[0], y, d[1], et, 1.05, 1.05, 1.05)),
          [-1, 1])) {
            let t = 5 * e;
            N(
              c,
              $(
                d[0] + Math.cos(et) * t + 0.9 * Math.sin(et),
                y,
                d[1] - Math.sin(et) * t + 0.9 * Math.cos(et),
                et,
                1.6,
                1.6,
                1.6,
              ),
            );
          }
          let en = m[0] - d[0],
            ei = m[1] - d[1],
            es = Math.atan2(en, ei);
          for (let e = 0; e < 9; e++) {
            let t = (e + 0.5) / 9,
              o = $(d[0] + en * t, y + (b - y) * t, d[1] + ei * t, es);
            c.box(
              2.1,
              0.62,
              Math.hypot(en, ei) / 9,
              F[e % F.length],
              L(o, 0, -0.2, 0),
            );
          }
          let ef = $(m[0], b, m[1], es);
          (c.box(11, 0.4, 11, "#f2b078", L(ef, 0, -0.18, 0.4)),
            (function (e, t, o, r, a) {
              for (let t = 0; t < 3; t++)
                e.box(
                  9.2 - 0.6 * t,
                  0.2,
                  4.8 + 5.6 - 0.6 * t,
                  F[t],
                  L(a, 0, 0.1 + 0.2 * t, 0.5),
                );
              let l = L(a, 0, 0.6, 0);
              for (let t of (e.box(4.8, 2.5, 4.8, I, L(l, 0, 1.25, 0)),
              [0.32, 1.25, 2.2]))
                o.box(4.88, 0.26, 4.88, P, L(l, 0, t, 0));
              for (let t of [-1, 1]) {
                for (let e of [-1.5, 0, 1.5])
                  (r.box(
                    0.05,
                    1.3,
                    0.72,
                    "#3a1a12",
                    L(l, (4.8 * t) / 2 + 0.01, 1.25, e),
                  ),
                    o.box(
                      0.08,
                      0.12,
                      0.92,
                      W,
                      L(l, (4.8 * t) / 2 + 0.02, 1.97, e),
                    ),
                    o.add(
                      new n.ConeGeometry(0.2, 0.26, 4),
                      W,
                      L(l, (4.8 * t) / 2 + 0.02, 2.17, e, Math.PI / 4),
                    ));
                for (let o of [-2.2, -0.75, 0.75, 2.2])
                  e.box(0.14, 2, 0.3, _, L(l, (4.8 * t) / 2 + 0.05, 1.25, o));
                for (let o of [1.5, 2.2])
                  e.box(0.3, 2, 0.14, _, L(l, t * o, 1.25, 2.4 + 0.05));
                o.box(0.24, 2.1, 0.1, W, L(l, 0.85 * t, 1.05, 2.48));
              }
              o.box(1.94, 0.26, 0.1, W, L(l, 0, 2.08, 2.48));
              for (let e = 0; e < 15; e++)
                o.box(
                  0.43733333333333335,
                  0.2,
                  0.05,
                  e % 2 ? B : W,
                  L(
                    a,
                    -4.1 + 0.5466666666666666 * (e + 0.5),
                    0.5,
                    5.130000000000001,
                  ),
                );
              e.box(5.3, 0.2, 5.3, D, L(l, 0, 2.6, 0));
              let i = j(e, l, 2.7, 4.416, 18, 0.42, { paint: o, dark: r });
              for (let [t, o] of [
                [-1, 1],
                [1, 1],
                [-1, -1],
                [1, -1],
              ]) {
                let r = L(l, 2.1 * t, 0, 2.1 * o),
                  a = j(e, r, 2.7, 1.9, 10, 0.34);
                e.add(
                  new n.CylinderGeometry(0.42, 0.42, 0.14, 14),
                  _,
                  L(r, 0, a + 0.07, 0),
                );
              }
              (e.add(
                new n.CylinderGeometry(0.95, 0.95, 0.3, 24),
                _,
                L(l, 0, i + 0.15, 0),
              ),
                o.add(
                  new n.SphereGeometry(0.2, 12, 10),
                  W,
                  L(l, 0, i + 0.44, 0),
                ),
                o.add(
                  new n.ConeGeometry(0.1, 0.38, 10),
                  W,
                  L(l, 0, i + 0.72, 0),
                ),
                e.add(
                  new n.CylinderGeometry(0.02, 0.02, 1.1, 6),
                  _,
                  L(l, 0, i + 1.1, 0),
                ),
                o.box(0.72, 0.34, 0.03, U, L(l, 0.38, i + 1.46, 0)));
              for (let t of [-1, 1])
                for (let r of [2.8, 5])
                  (e.box(0.34, 2.05, 0.34, I, L(l, 2.4 * t * 0.72, 1.025, r)),
                    o.box(
                      0.42,
                      0.1,
                      0.42,
                      W,
                      L(l, 2.4 * t * 0.72, 2.05 - 0.1, r),
                    ),
                    o.box(0.4, 0.08, 0.4, P, L(l, 2.4 * t * 0.72, 1.025, r)),
                    e.box(0.46, 0.16, 0.46, _, L(l, 2.4 * t * 0.72, 0.08, r)));
              (r.box(1.5, 2, 0.06, "#1a0c08", L(l, 0, 1, 2.4 + 0.03)),
                e.box(5.2, 0.2, 3.1, D, L(l, 0, 2.15, 3.9)),
                (function (e, t, o) {
                  for (let r = 0; r < 9; r++)
                    e.box(
                      (5.1 / 9) * 0.84,
                      0.15,
                      0.05,
                      r % 2 ? B : P,
                      L(t, -5.1 / 2 + (5.1 / 9) * (r + 0.5), 2.15, o),
                    );
                })(o, l, 5.47));
              for (let e = 0; e < 4; e++)
                t.add(
                  new n.ConeGeometry((5 - 0.95 * e) * 0.72, 0.62, 4),
                  e % 2 ? I : D,
                  L(l, 0, 2.51 + 0.36 * e, 3.9, Math.PI / 4),
                );
              o.add(
                new n.SphereGeometry(0.13, 10, 8),
                W,
                L(l, 0, 2.05 + 1.94, 3.9),
              );
            })(
              c,
              Z,
              h,
              p,
              L(ef, 0, 0, -1).multiply($(0, 0, 0, 0, 1.25, 1.25, 1.25)),
            ));
          {
            let [e, t] = z(-5.8, -2.2);
            !(function (e, t) {
              (e.box(1.3, 0.5, 1.3, D, L(t, 0, 0.25, 0)),
                e.add(
                  new n.CylinderGeometry(0.2, 0.3, 6, 16),
                  "#f4dfb4",
                  L(t, 0, 3.5, 0),
                ),
                e.add(
                  new n.CylinderGeometry(0.46, 0.22, 0.5, 16),
                  "#f7c55e",
                  L(t, 0, 6.75, 0),
                ),
                e.add(
                  new n.CylinderGeometry(0.48, 0.48, 0.2, 18),
                  B,
                  L(t, 0, 7.1, 0),
                ));
              for (let o = 0; o < 4; o++) {
                let r = (o / 4) * Math.PI * 2,
                  a = 0.24 * Math.cos(r),
                  l = 0.24 * Math.sin(r);
                (e.box(0.26, 0.5, 0.26, W, L(t, a, 7.45, l, -r)),
                  e.add(
                    new n.SphereGeometry(0.2, 10, 8),
                    "#f7c55e",
                    L(t, 1.3 * a, 7.8, 1.3 * l),
                  ));
              }
            })(c, $(e, M(e, t) - 0.1, t, -0.25 + et, 1.2, 1.2, 1.2));
          }
          !(function (e, t, o, r) {
            let a = $(t, M(t, o) - 0.05, o, r);
            for (let [t, o, r] of [
              [0, 0, 3.2],
              [1.8, 0.2, 3.2],
              [3.6, 0, 1.4],
              [-1.8, 0.1, 2.5],
            ])
              (e.box(
                0.5,
                r,
                0.5,
                F[Math.abs(Math.round(t)) % F.length],
                L(a, t, r / 2, o),
              ),
                e.box(0.7, 0.16, 0.7, _, L(a, t, r, o)));
            e.box(2.6, 0.3, 0.62, D, L(a, 0.9, 3.4, 0.08));
          })(c, ...z(8.2, -6.5), et + 0.5);
          let ec = [U, W, U, P];
          for (let e = 0; e < 90; e++) {
            let t = s(),
              o = (0.5 > s() ? -1 : 1) * 2.5 * (0.18 + 0.3 * s()),
              r = $(
                u[0] + J * t + Math.cos(et) * o,
                v + (y - v) * t + 1.15 * er,
                u[1] + Q * t - Math.sin(et) * o,
                6 * s(),
              );
            h.box(0.26, 0.05, 0.26, ec[e % ec.length], r);
          }
          for (let e of [-1, 1]) {
            for (let t = 1.6; t < 5.4; t += 0.76)
              (c.box(0.2, 0.56, 0.2, D, L(ef, e * t, 0.28, -5)),
                h.add(
                  new n.SphereGeometry(0.11, 8, 6),
                  W,
                  L(ef, e * t, 0.62, -5),
                ));
            c.box(3.8, 0.1, 0.12, I, L(ef, 3.5 * e, 0.44, -5));
            for (let t = -4.2; t < 5.8; t += 1.1)
              (c.box(0.2, 0.56, 0.2, D, L(ef, 5.3 * e, 0.28, t)),
                h.add(
                  new n.SphereGeometry(0.11, 8, 6),
                  W,
                  L(ef, 5.3 * e, 0.62, t),
                ));
            N(
              c,
              L(ef, 2.9 * e, 0, -3.5).multiply($(0, 0, 0, 0, 1.45, 1.45, 1.45)),
            );
          }
          let eu = (e, t, o, r) => {
            let a = $(
              u[0] + J * e + Math.cos(et) * t,
              v + (y - v) * e + 0.1,
              u[1] + Q * e - Math.sin(et) * t,
              r,
              1.3,
              1.3,
              1.3,
            );
            (c.add(
              new n.CylinderGeometry(0.16, 0.26, 1.15, 10),
              o,
              L(a, 0, 0.6, 0),
            ),
              c.add(
                new n.SphereGeometry(0.13, 10, 8),
                "#a9714a",
                L(a, 0, 1.32, 0),
              ),
              c.add(new n.SphereGeometry(0.15, 10, 6), o, L(a, 0, 1.4, -0.02)));
          };
          (eu(0.28, 0.5, "#e8e2d2", et + Math.PI),
            eu(0.8, -0.55, "#d9311f", et + Math.PI),
            eu(0.86, 0.45, "#f7b51b", et));
          let ed = ["#35803e", "#4a913f", "#2a7040", "#619c42"],
            em = ["#e0602a", "#d04f26", "#ea7433", "#c94a24"];
          ([
            [-6, 5, 1.7, ed],
            [-3.5, 8, 1.9, ed],
            [-9, 7, 2, ed],
            [-11, 3, 1.8, ed],
            [-5.5, 11.5, 1.9, ed],
            [-7, 0, 1.35, em],
            [-4.4, 1.5, 1.2, em],
            [8.4, 0.5, 1.3, ed],
            [11, 4, 1.7, ed],
            [10, 9, 1.7, ed],
            [-12, -6, 1.2, ed],
            [-7.6, -7, 1.05, ed],
            [7.4, -10, 1, ed],
            [8.4, -5, 1, ed],
          ].forEach(([e, t, o, r], a) => {
            let [l, i] = z(e, t),
              f = M(l, i),
              c = $(l, f, i, 2.1 * a, o, o, o);
            x.add(
              new n.CylinderGeometry(0.1, 0.2, 2.3, 6),
              "#5a4a3a",
              L(c, 0, 1.1, 0, 0, 0, (a % 2 ? 1 : -1) * 0.1),
            );
            for (let e = 0; e < 18; e++) {
              let t = 2.399 * e + a,
                o = e / 18,
                l = 1.3 * Math.sqrt(1 - o) + 0.1,
                i = 0.42 + 0.34 * s(),
                f = L(
                  c,
                  Math.cos(t) * l,
                  2.2 + 1.5 * o + 0.2 * s(),
                  Math.sin(t) * l,
                );
              (f.scale(new n.Vector3(i, 0.72 * i, i)),
                x.add(R(2, 3 * a + e), r[(a + e) % r.length], f));
            }
          }),
            [
              [-3, 13, 13],
              [-1, 14.5, 10.5],
              [-5.5, 15, 11.5],
              [-8.5, 13, 9.5],
              [9, 13.5, 12.5],
              [11, 15, 10],
              [-14, 11, 11],
              [14, 11, 10],
            ].forEach(([e, t, o], r) => {
              let [a, l] = z(e, t),
                i = M(a, l) - 0.2,
                f = ["#14663f", "#1b7445", "#0f5a3a"];
              for (let e = 0; e < 7; e++) {
                let t = e / 6,
                  c = (1 - t) ** 0.65 * (0.55 + 0.1 * o) + 0.12,
                  u = $(
                    a + (s() - 0.5) * 0.14,
                    i + t * o * 0.86 + 0.08 * o,
                    l + (s() - 0.5) * 0.14,
                    0,
                    c,
                    0.16 * o,
                    c,
                  );
                x.add(
                  R(2, r + e),
                  new n.Color(f[(r + e) % 3]).multiplyScalar(1 + 0.45 * t),
                  u,
                );
              }
            }));
          let eh = $(
              u[0] + 0.9 * J + 0.25 * Math.cos(et),
              v + (y - v) * 0.9 + 0.2,
              u[1] + 0.9 * Q - 0.25 * Math.sin(et),
              et + 0.5,
              1.65,
              1.65,
              1.65,
            ),
            ep = "#f4ead6",
            ev = "#dccdb2";
          for (let e of (w.box(0.2, 0.17, 0.2, ep, L(eh, 0, 0.52, 0.02)),
          w.box(0.3, 0.3, 0.34, ep, L(eh, 0, 0.3, -0.16)),
          w.box(0.26, 0.42, 0.25, ep, L(eh, 0, 0.48, 0.1, 0, -0.32)),
          w.box(0.17, 0.26, 0.05, ev, L(eh, 0, 0.46, 0.25, 0, -0.32)),
          [-1, 1]))
            (w.box(0.07, 0.34, 0.08, ev, L(eh, 0.09 * e, 0.17, 0.2)),
              w.box(0.1, 0.12, 0.18, ep, L(eh, 0.15 * e, 0.1, -0.2)));
          let ey = new G(),
            eb = $(0, 0, 0);
          for (let e of (ey.box(0.27, 0.23, 0.25, ep, L(eb, 0, 0, 0)),
          ey.box(0.15, 0.11, 0.14, ev, L(eb, 0, -0.04, 0.17)),
          ey.box(0.05, 0.05, 0.03, "#15151a", L(eb, 0, -0.01, 0.25)),
          [-1, 1]))
            ey.box(
              0.035,
              0.15,
              0.035,
              W,
              L(eb, 0.1 * e, 0.2, 0.03, 0, 0, -0.3 * e),
            );
          for (let e of (ey.box(0.2, 0.05, 0.27, P, L(eb, 0, -0.14, 0.02)),
          [-1, 1]))
            ey.box(
              0.08,
              0.12,
              0.05,
              "#d6c4a4",
              L(eb, 0.09 * e, 0.17, -0.03, 0, 0, -0.12 * e),
            );
          let eg = new G();
          (eg.box(0.09, 0.09, 0.26, ev, L($(0, 0, 0), 0, 0.03, -0.1, 0, 0.8)),
            q(w, h, ...z(6, -7.5), -0.3, 1.5),
            q(w, h, ...z(-9.5, -6), 2.9, 1.3),
            O(w, ...z(2.7, -8.2), et + 0.4, 1.35),
            O(w, ...z(-3.1, -5.2), et - 0.5, 1.2));
          let ex = (e, t = !1) =>
            E(
              new n.MeshLambertMaterial({
                vertexColors: !0,
                side: t ? n.DoubleSide : 0,
              }),
              l,
              { family: e, flutter: t, leafy: 3 === e },
            );
          for (let { kit: e, family: t, flutter: o } of [
            { kit: c, family: 4 },
            { kit: h, family: 5 },
            { kit: p, family: 4 },
            { kit: g, family: 9, flutter: !0 },
            { kit: x, family: 3 },
            { kit: w, family: 8 },
          ]) {
            let r = new n.Mesh(e.bake(), ex(t, o));
            ((r.castShadow = !0),
              (r.receiveShadow = !0),
              (r.frustumCulled = !1),
              i.add(r));
          }
          let ew = new n.Mesh(
            Z.bake(),
            E(
              new n.MeshLambertMaterial({
                vertexColors: !0,
                side: n.DoubleSide,
              }),
              l,
              { family: 4 },
            ),
          );
          ((ew.castShadow = !0),
            (ew.receiveShadow = !0),
            (ew.frustumCulled = !1),
            i.add(ew));
          let eM = new n.Mesh(ey.bake(), ex(8));
          (eM.position.copy(new n.Vector3(0, 0.76, 0.2).applyMatrix4(eh)),
            (eM.rotation.y = et + 0.5),
            eM.scale.setScalar(1.65),
            (eM.castShadow = !0));
          let eS = eM.rotation.y,
            eC = new n.Mesh(eg.bake(), ex(8));
          (eC.position.copy(new n.Vector3(0, 0.34, -0.33).applyMatrix4(eh)),
            (eC.rotation.y = et + 0.5),
            eC.scale.setScalar(1.65));
          let eA = eC.rotation.y;
          i.add(eM, eC);
          let ek = new n.Group();
          (ek.position.set(
            u[0] + 0.56 * J - 0.45 * Math.cos(et),
            v + (y - v) * 0.56 + 0.1,
            u[1] + 0.56 * Q + 0.45 * Math.sin(et),
          ),
            (ek.rotation.y = et + Math.PI),
            ek.scale.setScalar(1.4));
          let eT = new n.Mesh(
            (function () {
              let e = new n.PlaneGeometry(1, 1, 10, 26),
                t = e.attributes.position,
                o = e.attributes.uv;
              for (let e = 0; e < t.count; e++) {
                let r = 2 * o.getX(e) - 1,
                  a = 1 - o.getY(e);
                o.setXY(e, r, a);
                let l = 0.25 + 0.42 * Math.min(1, 1.5 * a);
                t.setXYZ(
                  e,
                  r * l,
                  1.46 - 1.02 * a,
                  0.2 + 0.72 * a * a + (1 - r * r) * 0.08,
                );
              }
              return (e.computeVertexNormals(), e);
            })(),
            E(
              new n.MeshLambertMaterial({
                color: "#1c3fa8",
                side: n.DoubleSide,
              }),
              l,
              { family: 6, cloak: !0 },
            ),
          );
          ((eT.castShadow = !0), (eT.frustumCulled = !1));
          let eE = new G(),
            eG = $(0, 0, 0);
          for (let e of [-1, 1])
            eE.box(0.15, 0.8, 0.17, "#a9714a", L(eG, 0.12 * e, 0.4, 0.09 * e));
          (eE.add(
            new n.CylinderGeometry(0.2, 0.3, 1, 10),
            "#f5861a",
            L(eG, 0, 0.98, 0),
          ),
            eE.box(0.54, 0.09, 0.3, "#f7c531", L(eG, 0, 0.8, 0)),
            eE.add(
              new n.CylinderGeometry(0.02, 0.02, 2.6, 6),
              "#5a3a20",
              L(eG, 0.34, 1.2, 0.04, 0, 0.08),
            ),
            eE.add(
              new n.SphereGeometry(0.15, 12, 10),
              "#a9714a",
              L(eG, 0, 1.6, 0),
            ),
            eE.add(
              new n.SphereGeometry(0.18, 12, 8),
              "#f7c531",
              L(eG, 0, 1.7, 0),
            ));
          let e$ = new n.Mesh(eE.bake(), ex(6));
          ((e$.castShadow = !0), ek.add(e$, eT), i.add(ek));
          let eL = new n.InstancedMesh(
              new n.PlaneGeometry(0.24, 0.16),
              E(new n.MeshLambertMaterial({ side: n.DoubleSide }), l, {
                family: 11,
                drift: !0,
              }),
              300,
            ),
            ez = new n.Object3D(),
            eR = new n.Color(),
            eF = [
              "#fff6dc",
              "#ffffff",
              "#f7c866",
              "#fff6dc",
              "#ffffff",
              "#ee8a3c",
            ];
          for (let e = 0; e < eL.count; e++)
            (ez.position.set(27 * s(), 24 * s(), 34 * s()),
              ez.updateMatrix(),
              eL.setMatrixAt(e, ez.matrix),
              eL.setColorAt(e, eR.set(eF[e % eF.length])));
          ((eL.frustumCulled = !1), i.add(eL));
          let eI = (function (e, t) {
              let o = t ? 340 : 420,
                r = (e) => Math.sign(e) * Math.abs(e) ** 2.3 * 900,
                a = (o + 1) ** 2,
                l = new Float32Array(3 * a),
                i = new Float32Array(3 * a),
                s = new Float32Array(3 * a),
                f = new n.Vector3(),
                c = 0;
              for (let e = 0; e <= o; e++)
                for (let t = 0; t <= o; t++) {
                  let a = 1 + r((t / o) * 2 - 1),
                    n = -8 + r((e / o) * 2 - 1),
                    u = M(a, n);
                  (l.set([a, u, n], 3 * c),
                    f
                      .set(
                        M(a - 0.2, n) - M(a + 0.2, n),
                        0.4,
                        M(a, n - 0.2) - M(a, n + 0.2),
                      )
                      .normalize(),
                    i.set([f.x, f.y, f.z], 3 * c),
                    (s[3 * c] = S(a, n)),
                    c++);
                }
              let u = new Uint32Array(o * o * 6),
                d = 0;
              for (let e = 0; e < o; e++)
                for (let t = 0; t < o; t++) {
                  let r = e * (o + 1) + t;
                  (u.set([r, r + o + 1, r + 1, r + 1, r + o + 1, r + o + 2], d),
                    (d += 6));
                }
              let m = new n.BufferGeometry();
              (m.setAttribute("position", new n.BufferAttribute(l, 3)),
                m.setAttribute("normal", new n.BufferAttribute(i, 3)),
                m.setAttribute("color", new n.BufferAttribute(s, 3)),
                m.setIndex(new n.BufferAttribute(u, 1)));
              let h = E(new n.MeshLambertMaterial({ vertexColors: !0 }), e, {
                  family: 1,
                  grass: !0,
                  terrain: !0,
                }),
                p = new n.Mesh(m, h);
              return ((p.receiveShadow = !0), (p.frustumCulled = !1), p);
            })(l, t),
            eD = (function (e, t) {
              let o = new n.BufferGeometry(),
                r = [],
                a = [],
                l = [];
              for (let e = 0; e <= 3; e++) {
                let t = e / 3,
                  o = 0.075 * (1 - t) ** 0.8 + 0.005;
                (r.push(-o, t, 0, o, t, 0), a.push(0, 1, 0, 0, 1, 0));
              }
              for (let e = 0; e < 3; e++) {
                let t = 2 * e;
                l.push(t, t + 1, t + 2, t + 1, t + 3, t + 2);
              }
              (o.setAttribute(
                "position",
                new n.BufferAttribute(new Float32Array(r), 3),
              ),
                o.setAttribute(
                  "normal",
                  new n.BufferAttribute(new Float32Array(a), 3),
                ),
                o.setIndex(l));
              let i = t ? 8e4 : 12e4,
                s = E(new n.MeshLambertMaterial({ side: n.DoubleSide }), e, {
                  family: 1,
                  grass: !0,
                }),
                f = new n.InstancedMesh(o, s, i),
                c = A(5),
                u = new n.Object3D(),
                d = 0;
              for (let e = 0; e < 4 * i && d < i; e++) {
                let e = 6 + (2 * c() - 1) * 30,
                  o = -9 + (2 * c() - 1) * 33;
                if (C(e, o)) continue;
                (u.position.set(e, M(e, o) - 0.02, o),
                  u.rotation.set(0, 0.9 * c() - 0.45, 0));
                let r = 0.55 + 0.75 * c();
                (u.scale.set((1 + 1.2 * c()) * (t ? 1.25 : 1), r, 1),
                  u.updateMatrix(),
                  f.setMatrixAt(d++, u.matrix));
              }
              return (
                (f.count = d),
                (f.receiveShadow = !0),
                (f.frustumCulled = !1),
                f
              );
            })(l, t),
            e_ = (function (e, t, o = !1) {
              let r = new n.ShaderMaterial({
                  side: n.BackSide,
                  depthWrite: !1,
                  uniforms: { uT: e.uT, uDay: e.uDay, tCloud: { value: t } },
                  vertexShader: `
            varying vec3 vDir;
            void main() {
                vDir = (modelMatrix * vec4(position, 0.)).xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
            }`,
                  fragmentShader: `
            ${T}
            uniform sampler2D tCloud;
            varying vec3 vDir;
            const float DEG = 57.29578;
            const float PEAK_AZ = .6;
            const float PEAK_EL = 5.3;
            const float PEAK_SPREAD = 12.5;
            void main() {
                vec3 dir = normalize(vDir);
                float el = asin(dir.y) * DEG;
                float az = atan(dir.x, -dir.z) * DEG + 16.6;
                vec3 col = skyAt(max(el, 0.));

                // Stars, once it's dark enough to see them.
                vec2 starCell = vec2(az, el) * 2.1;
                float starSeed = hash(floor(starCell));
                float twinkle = .6 + .4 * sin(uT * (1. + starSeed * 3.) + starSeed * 40.);
                // Bright enough to survive the blur the sky is shown through.
                col += step(.95, starSeed) * smoothstep(.22, .03, length(fract(starCell) - .5)) * twinkle * 2.4 * smoothstep(.68, .95, uDay) * smoothstep(.5, 3., el);

                // The sun, low and huge at dusk, climbing out of frame by day and gone by night.
                float sunEl = byTime(vec3(24.), vec3(5.2), vec3(-4.)).x;
                vec2 m = vec2(az - 6.4, el - sunEl);
                float r = length(m) / 1.5;
                col += byTime(${k("#fff0c8")}, ${k("#ff8a3a")}, vec3(0.)) * smoothstep(3.2, .9, r) * .28;
                if (r < 1.02) {
                    vec3 face = mix(${k("#fff0a8")}, byTime(${k("#fff4c4")}, ${k("#ff6a1f")}, ${k("#ff6a1f")}), smoothstep(.1, 1., r));
                    col = mix(col, face, smoothstep(1.02, .98, r));
                }

                // 3072px cover 48 degrees, and the same scale runs upward.
                const float SPAN = 48.;
                float height = SPAN * 560. / 3072.;
                vec2 uv = vec2((az + 11.3 + uT * .02) / SPAN, (el - .1) / height);
                vec4 cloud = (uv.y > 0. && uv.y < 1.) ? texture2D(tCloud, uv) : vec4(0.);
                cloud.a *= smoothstep(.97, .86, uv.y);
                float air = smoothstep(3., .2, el) * .35;
                vec3 lightOnCloud = byTime(vec3(1.), ${k("#ffd2bc")} * 1.22, ${k("#3c4a86")});
                vec3 tinted = mix(cloud.rgb * .8 * lightOnCloud, skyAt(.6), air);
                col = mix(col, tinted, cloud.a);

                // The moon comes up the other side. Not on Diwali: it falls on amavasya, the moonless night.
                vec2 mq = vec2(az + 8.5, el - 7.4) / 1.2;
                float moonUp = smoothstep(.66, .92, uDay) * ${o ? "0." : "1."};
                float mr = length(mq);
                col += ${k("#9fb6ff")} * smoothstep(3.4, 1., mr) * .14 * moonUp;
                if (mr < 1.02) {
                    float maria = fbm(mq * 2.8 + 11.);
                    vec3 face = mix(${k("#b8c6e4")}, ${k("#fbfcff")}, smoothstep(.34, .6, maria));
                    col = mix(col, face, smoothstep(1.02, .98, mr) * moonUp);
                }

                // Far off across the water, Kailash under snow, with a belt of cloud across its knees.
                float dm = abs(az - PEAK_AZ);
                float wobble = (fbm(vec2(az * .9, 3.)) - .5) * .22 * smoothstep(.6, 3.2, dm);
                float ridge = min(PEAK_EL * pow(clamp(1. - dm / PEAK_SPREAD, 0., 1.), 1.65), PEAK_EL * .94) + wobble;
                float mountain = smoothstep(ridge + .035, ridge - .035, el);
                if (mountain > 0.) {
                    float side = az - PEAK_AZ;
                    float gully = fbm(vec2(atan(side, max(PEAK_EL + 1. - el, .01)) * 22., el * .22));
                    float snowline = 2.2 + gully * 2.6;
                    float snow = smoothstep(snowline, snowline + .12, el + (gully - .5) * 1.);
                    vec3 rock = mix(${k("#2e6193")}, ${k("#1d4a7d")}, smoothstep(.5, 3.4, el) * .8 + gully * .2);
                    vec3 ice = mix(${k("#ffffff")}, ${k("#9ab9d8")}, smoothstep(-.6, 1.5, side + (gully - .5) * 3.));
                    vec3 slope = mix(rock, ice, snow) * byTime(vec3(1.), ${k("#ffc0c8")}, ${k("#47578f")});
                    slope = mix(slope, skyAt(.5), smoothstep(2.6, 0., el) * .7);
                    col = mix(col, slope, mountain);
                }
                vec2 beltUv = vec2((az + 23. - uT * .06) / 24. * 1.9, (el - .15) / height * 7.);
                vec4 belt = (beltUv.y > 0. && beltUv.y < 1.) ? texture2D(tCloud, beltUv) : vec4(0.);
                col = mix(col, mix(belt.rgb * .8 * lightOnCloud, skyAt(.6), .12), belt.a);
                float solid = max(max(cloud.a, belt.a), mountain);

                gl_FragColor = vec4(col, solid > .5 ? 7. + .5 : 0.);
            }`,
                }),
                a = new n.Mesh(new n.SphereGeometry(1400, 48, 32), r);
              return ((a.frustumCulled = !1), (a.renderOrder = -1), a);
            })(l, e, o);
          (i.add(
            eI,
            eD,
            (function (e, t) {
              let o = [
                  $(0, 1.1, 0, 0, 1, 0.95, 1),
                  $(0.72, 0.72, 0.2, 1, 0.68, 0.62, 0.68),
                  $(-0.62, 0.66, -0.34, 2, 0.72, 0.6, 0.72),
                  $(0.05, 0.62, 0.72, 3, 0.66, 0.56, 0.66),
                ].map((e, t) => R(1, 5 * t).applyMatrix4(e)),
                r = f(o, !1);
              o.forEach((e) => e.dispose());
              let a = t ? 2100 : 2400,
                l = new n.InstancedMesh(
                  r,
                  E(new n.MeshLambertMaterial(), e, { family: 3, leafy: !0 }),
                  a,
                ),
                i = A(41),
                s = new n.Object3D(),
                c = new n.Color(),
                u = 0;
              for (let e = 0; e < 12 * a && u < a; e++) {
                let e = 15 + 240 * i() ** 1.7,
                  t = i() * Math.PI * 2,
                  o = 1.5 + Math.cos(t) * e,
                  r = -12 + Math.sin(t) * e;
                if (C(o, r) || 2.5 > M(o, r)) continue;
                let a = Math.hypot(o - 20.8, r - 55.8);
                if (a < 34) continue;
                let { across: n, back: f } = V(o, r);
                if (
                  (f < 7 &&
                    n > -(0.145 * (66 + f) + 11) &&
                    n < 0.145 * (66 + f) + 1) ||
                  8.5 > Math.hypot(o - m[0], r - m[1])
                )
                  continue;
                let d = Math.min((1.7 + 1.5 * i()) * (1 + e / 110), 0.052 * a);
                (s.position.set(o, M(o, r) - 0.15 * d, r),
                  s.rotation.set(0, 6.28 * i(), 0),
                  s.scale.set(d, d * (0.95 + 0.4 * i()), d),
                  s.updateMatrix(),
                  l.setMatrixAt(u, s.matrix));
                let h =
                    Math.sin(0.07 * o + 1) * Math.sin(0.09 * r) +
                    0.45 * Math.sin(0.19 * o - 0.13 * r) +
                    (i() - 0.5) * 0.55,
                  p = h > 0.28 ? K : h < -1.1 && e < 90 ? X : Y;
                (l.setColorAt(u, c.set(p[Math.floor(i() * p.length)])), u++);
              }
              return (
                (l.count = u),
                (l.castShadow = !0),
                (l.receiveShadow = !0),
                (l.frustumCulled = !1),
                l
              );
            })(l, t),
            (function (e, t) {
              let o = t ? 1500 : 1800,
                r = new n.InstancedMesh(
                  R(2, 3),
                  E(new n.MeshLambertMaterial(), e, { family: 3, leafy: !0 }),
                  o,
                ),
                a = A(77),
                l = new n.Object3D(),
                i = new n.Color(),
                s = 0;
              for (let e = 0; e < 8 * o && s < o; e++) {
                let e = 6 + (2 * a() - 1) * 30,
                  t = -9 + (2 * a() - 1) * 33;
                if (
                  C(e, t) ||
                  (Math.sin(0.41 * e + 2) * Math.sin(0.37 * t) +
                    Math.sin(0.17 * e - 0.23 * t) <
                    0.25 &&
                    0.85 > a()) ||
                  6.5 > Math.hypot(V(e, t).across + 3, V(e, t).back + 6)
                )
                  continue;
                let o = 0.22 + a() * a() * 0.42;
                (l.position.set(e, M(e, t) + 0.2 * o, t),
                  l.rotation.set(0, 6.28 * a(), 0),
                  l.scale.set(o, 0.72 * o, o),
                  l.updateMatrix(),
                  r.setMatrixAt(s, l.matrix));
                let n = a(),
                  f = n > 0.97 ? X : n > 0.93 ? K : Y;
                (r.setColorAt(s, i.set(f[Math.floor(a() * f.length)])), s++);
              }
              return (
                (r.count = s),
                (r.castShadow = !0),
                (r.receiveShadow = !0),
                (r.frustumCulled = !1),
                r
              );
            })(l, t),
            ((r = new n.ShaderMaterial({
              uniforms: { uT: l.uT, uDay: l.uDay },
              vertexShader: `
            varying vec3 vWorld;
            void main() {
                vec4 w = modelMatrix * vec4(position, 1.);
                vWorld = w.xyz;
                gl_Position = projectionMatrix * viewMatrix * w;
            }`,
              fragmentShader: `
            ${T}
            varying vec3 vWorld;
            void main() {
                vec2 p = vWorld.xz;
                float far = smoothstep(200., 900., length(p));
                vec3 col = mix(byTime(${k("#0a5aa8")}, ${k("#6a2a9a")}, ${k("#060c2c")}), byTime(${k("#2f97c8")}, ${k("#ff7a3a")}, ${k("#141f58")}), far);
                float swell = fbm(p * .035 + vec2(uT * .05, -uT * .03));
                col = mix(col, byTime(${k("#0a3f86")}, ${k("#2a1f8a")}, ${k("#03061c")}), smoothstep(.55, .3, swell) * .6);
                float glint = smoothstep(.72, .86, noise(p * .16 + vec2(uT * .25, uT * .1)));
                col = mix(col, byTime(${k("#f4fbff")}, ${k("#ffd76a")}, ${k("#c6d4ff")}), glint * byTime(vec3(.75), vec3(.8), vec3(.4)).x);
                col = mix(col, skyAt(.4), smoothstep(500., 1300., length(p)) * .75);
                gl_FragColor = vec4(col, 7. + .5);
            }`,
            })),
            ((a = new n.Mesh(new n.CircleGeometry(1385, 64), r)).rotation.x =
              -Math.PI / 2),
            (a.position.y = 1.5),
            (a.frustumCulled = !1),
            a),
            (function (e, t) {
              let o = [],
                r = (e, t, r, a, l, n, i, s) => {
                  for (let f = 0; f <= i; f++) {
                    let c = f / i;
                    o.push([
                      e + (a - e) * c,
                      t + (l - t) * c,
                      r + (n - r) * c,
                      s,
                    ]);
                  }
                },
                a = Math.atan2(d[0] - u[0], d[1] - u[1]),
                l = Math.cos(a),
                i = -Math.sin(a);
              for (let e of [-1, 1]) {
                let t = 1.5 * e;
                r(
                  u[0] + l * t,
                  v + 0.72,
                  u[1] + i * t,
                  d[0] + l * t,
                  y + 0.42,
                  d[1] + i * t,
                  12,
                  0.13,
                );
                let o = 5.1 * e;
                r(
                  d[0] + l * e * 1.5 + 2.4 * Math.sin(a),
                  y + 0.18,
                  d[1] + i * e * 1.5 + -2.4 * Math.cos(a),
                  d[0] + l * o + -2.4 * Math.sin(a),
                  y + 0.18,
                  d[1] + i * o + -2.4 * Math.cos(a),
                  4,
                  0.13,
                );
              }
              let s = Math.atan2(m[0] - d[0], m[1] - d[1]),
                f = (e, t) => [
                  m[0] + Math.cos(s) * e + Math.sin(s) * t,
                  b + 0.18,
                  m[1] - Math.sin(s) * e + Math.cos(s) * t,
                ];
              for (let e of [-1, 1])
                (r(...f(1.3 * e, -5), ...f(5.2 * e, -5), 4, 0.13),
                  r(...f(5.2 * e, -5), ...f(5.2 * e, 5.6), 8, 0.13));
              let c = A(61);
              for (let e = 0, t = 0; e < 800 && t < 11; e++) {
                let e = 58 + 130 * c(),
                  r = c() * Math.PI * 2,
                  a = 1.5 + Math.cos(r) * e,
                  l = -12 + Math.sin(r) * e;
                if (V(a, l).back < 8 || 2.5 > M(a, l)) continue;
                t++;
                let n = 0.16 + 0.0028 * e;
                for (let t = 0, r = 2 + Math.floor(3 * c()); t < r; t++) {
                  let t = a + (c() - 0.5) * e * 0.05,
                    r = l + (c() - 0.5) * e * 0.05;
                  o.push([t, M(t, r) + 2.6 + c() * e * 0.012, r, n]);
                }
              }
              for (let e = 0; e < 26; e++) {
                let e = -0.9 + 1.8 * c(),
                  t = 300 + 500 * c();
                o.push([
                  1.5 + Math.sin(e) * t,
                  1.9,
                  -12 - Math.cos(e) * t,
                  0.5 + 0.0022 * t,
                ]);
              }
              let h = E(new n.MeshLambertMaterial(), e, {
                  family: 11,
                  flame: !0,
                  festive: t,
                }),
                p = new n.InstancedMesh(
                  new n.IcosahedronGeometry(1, 0),
                  h,
                  o.length,
                ),
                g = new n.Object3D(),
                x = new n.Color(),
                w = ["#ffb347", "#ff9a2e", "#ffd27a"];
              return (
                o.forEach(([e, t, o, r], a) => {
                  (g.position.set(e, t, o),
                    g.scale.set(r, 1.25 * r, r),
                    g.updateMatrix(),
                    p.setMatrixAt(a, g.matrix),
                    p.setColorAt(a, x.set(w[a % w.length])));
                }),
                (p.frustumCulled = !1),
                p
              );
            })(l, o),
            e_,
          ),
            o &&
              i.add(
                (function (e) {
                  let t = new n.IcosahedronGeometry(1, 0),
                    o = new Float32Array(1568),
                    r = A(108);
                  for (let e = 0; e < 7; e++)
                    for (let t = 0; t < 56; t++) {
                      let a = 1 - ((t + 0.5) / 56) * 2,
                        l = Math.sqrt(1 - a * a),
                        n = 2.39996 * t + 0.3 * r();
                      o.set(
                        [Math.cos(n) * l, a, Math.sin(n) * l, e],
                        (56 * e + t) * 4,
                      );
                    }
                  t.setAttribute(
                    "aSpark",
                    new n.InstancedBufferAttribute(o, 4),
                  );
                  let a = new n.ShaderMaterial({
                      uniforms: { uT: e.uT, uDay: e.uDay },
                      vertexShader: `
            uniform float uT;
            uniform float uDay;
            attribute vec4 aSpark;
            varying vec3 vColor;
            float h(float n) { return fract(sin(n * 127.1) * 43758.5453); }
            vec3 hue(float n) {
                // Marigold, kumkum, sindoor, leaf and gold. No silver: a pale round burst reads as a moon.
                n = floor(n * 5.);
                return n < 1. ? vec3(1., .72, .2) : n < 2. ? vec3(1., .25, .55) : n < 3. ? vec3(1., .42, .12) : n < 4. ? vec3(.45, 1., .5) : vec3(1., .85, .35);
            }
            void main() {
                float shell = aSpark.w;
                float period = 5.4 + h(shell * 3.7) * 3.;
                float clock = uT + h(shell * 9.1) * period;
                float cycle = floor(clock / period);
                float sec = clock - cycle * period;
                float seed = shell * 13.17 + cycle * 7.31;
                vec3 burst = vec3(mix(-68., 22., h(seed)), mix(27., 33., h(seed + 1.)), mix(-72., -100., h(seed + 2.)));
                float climb = .9 + h(seed + 4.) * .3;
                vec3 col;
                vec3 p;
                float size;
                if (sec < climb) {
                    float k = sec / climb;
                    p = mix(vec3(burst.x + 3., burst.y - 26., burst.z), burst, 1. - (1. - k) * (1. - k));
                    size = .55 * step(.5, aSpark.y) * step(aSpark.y, .56);
                    col = vec3(1., .78, .45) * 1.6;
                } else {
                    float t = sec - climb;
                    float speed = 12. + h(seed + 3.) * 6.;
                    p = burst + aSpark.xyz * speed * (1. - exp(-t * 2.2)) / 2.2;
                    p.y -= .8 * t * t;
                    size = 1.05 * smoothstep(2.4, .3, t) * (.75 + .5 * h(shell + aSpark.x * 31.));
                    float two = step(.6, h(seed + 5.)) * step(.5, fract(aSpark.x * 7. + aSpark.z * 3.));
                    col = mix(hue(h(seed + 6.)), hue(h(seed + 7.)), two);
                    // White hot as it breaks, the colour as it spreads, a twinkle as it dies.
                    col = mix(vec3(1.6, 1.35, .9), col, smoothstep(0., .12, t)) * (1.5 + .6 * sin(t * 24. + aSpark.x * 40.) * smoothstep(1., 1.8, t));
                }
                size *= smoothstep(.36, .5, uDay);
                vColor = col;
                vec3 transformed = position * size + p;
                gl_Position = projectionMatrix * viewMatrix * vec4(transformed, 1.);
            }`,
                      fragmentShader: `
            varying vec3 vColor;
            void main() {
                gl_FragColor = vec4(vColor, 11.);
            }`,
                    }),
                    l = new n.InstancedMesh(t, a, 392);
                  return ((l.frustumCulled = !1), l);
                })(l),
              ));
          let eP = new n.DirectionalLight("#fff0d2", 5.4);
          (eP.position.set(-28, 36, 24),
            eP.target.position.set(1, 8, -6),
            (eP.castShadow = !0),
            eP.shadow.mapSize.setScalar(t ? 2048 : 4096),
            (eP.shadow.autoUpdate = !1));
          let eB = 3;
          (Object.assign(eP.shadow.camera, {
            left: -38,
            right: 38,
            top: 38,
            bottom: -38,
            near: 1,
            far: 150,
          }),
            (eP.shadow.bias = -6e-4),
            (eP.shadow.normalBias = 0.05));
          let eW = new n.HemisphereLight("#cfe2ff", "#4f6a48", 1.4);
          i.add(eP, eP.target, eW);
          let eU = [
              [d[0], y + 3, d[1] + 2, 34],
              [m[0] + 1, b + 4.5, m[1] + 9, 46],
              [
                u[0] + (d[0] - u[0]) * 0.55,
                v + (y - v) * 0.55 + 2.5,
                u[1] + (d[1] - u[1]) * 0.55,
                26,
              ],
              [u[0], v + 2.5, u[1], 22],
            ].map(([e, t, o, r]) => {
              let a = new n.PointLight("#ffb066", 0, 30, 2);
              return (a.position.set(e, t, o), i.add(a), { lamp: a, power: r });
            }),
            eN = [
              {
                sun: new n.Color("#fff0d2"),
                sunI: 5.4,
                sky: new n.Color("#cfe2ff"),
                ground: new n.Color("#4f6a48"),
                fill: 1.4,
              },
              {
                sun: new n.Color("#ffc89a"),
                sunI: 4.6,
                sky: new n.Color("#ffbfa0"),
                ground: new n.Color("#5a4a7a"),
                fill: 1.5,
              },
              {
                sun: new n.Color("#a9bcff"),
                sunI: 2.5,
                sky: new n.Color("#5a70c4"),
                ground: new n.Color("#1e2a52"),
                fill: 1.15,
              },
            ],
            eH = (e, t, o) => e + (t - e) * o;
          function ej(e) {
            l.uDay.value = e;
            let [t, o] = e < 0.5 ? [eN[0], eN[1]] : [eN[1], eN[2]],
              r = n.MathUtils.smoothstep(e < 0.5 ? 2 * e : 2 * e - 1, 0, 1);
            (eP.color.lerpColors(t.sun, o.sun, r),
              (eP.intensity = eH(t.sunI, o.sunI, r)),
              eW.color.lerpColors(t.sky, o.sky, r),
              eW.groundColor.lerpColors(t.ground, o.ground, r),
              (eW.intensity = eH(t.fill, o.fill, r)));
            let a = n.MathUtils.smoothstep(e, 0.55, 0.95);
            for (let { lamp: e, power: t } of eU) e.intensity = t * a;
          }
          return (
            ej(0.5),
            {
              group: i,
              setTime: ej,
              tick(e, t) {
                ((l.uT.value = e),
                  eB-- > 0 && (eP.shadow.needsUpdate = !0),
                  e_.position.copy(t),
                  (eC.rotation.y = eA + 0.32 * Math.sin(7 * e)));
                let o = Math.sin(0.42 * e);
                eM.rotation.y = eS + 0.42 * Math.max(-1, Math.min(1, 3 * o));
              },
              dispose() {
                (i.traverse((e) => {
                  e instanceof n.Mesh &&
                    (e.geometry.dispose(), e.material.dispose());
                }),
                  eP.shadow.map?.dispose());
              },
            }
          );
        })(o, window.innerWidth < 768, h),
      [o, h],
    ),
    er = (0, l.useMemo)(() => {
      let e, t, o;
      return (
        (e = new n.ShaderMaterial({
          depthTest: !1,
          depthWrite: !1,
          uniforms: {
            tScene: { value: null },
            tAtlas: { value: null },
            uRes: { value: new n.Vector2(1, 1) },
            uCell: { value: new n.Vector2(6, 10) },
            uT: { value: 0 },
          },
          vertexShader: `
            varying vec2 vUv;
            void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
          fragmentShader: `
            uniform sampler2D tScene, tAtlas;
            uniform vec2 uRes, uCell;
            uniform float uT;
            varying vec2 vUv;
            const float SCENE_SCALE = 0.50;

            float luma(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
            vec3 tone(vec3 c) {
                c = 1. - exp(-c * 1.95);
                c = mix(vec3(luma(c)), c, 1.1);
                return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
            }
            // 1 where this cell shows the picture (open sky), .85 for cloud, 0 where it's type on black.
            float openAt(vec2 at) {
                float f = floor(texelFetch(tScene, ivec2(at * SCENE_SCALE), 0).a + .001);
                if (f == 11.) f = floor(texelFetch(tScene, ivec2((at + uCell * 2.) * SCENE_SCALE), 0).a + .001);
                return f < .5 ? 1. : f == 7. ? .85 : 0.;
            }

            // Mip levels alone look boxy once they're this far down, so spread a few taps over them.
            vec3 soft(vec2 uv, float lod) {
                vec2 r = pow(2., lod) * .75 / uRes;
                lod = max(lod - 1., 0.);
                vec3 c = textureLod(tScene, uv, lod).rgb * 2.;
                c += textureLod(tScene, uv + r * vec2(1., .4), lod).rgb;
                c += textureLod(tScene, uv + r * vec2(-.4, 1.), lod).rgb;
                c += textureLod(tScene, uv + r * vec2(-1., -.4), lod).rgb;
                c += textureLod(tScene, uv + r * vec2(.4, -1.), lod).rgb;
                return c / 6.;
            }

            void main() {
                vec2 px = gl_FragCoord.xy;
                vec2 id = floor(px / uCell);
                vec2 f = px / uCell - id;
                vec2 center = (id + .5) * uCell;
                vec2 cuv = center / uRes;

                // The tilt-shift: a band of focus through the middle, melting away at top and bottom.
                float blur = max(smoothstep(.84, 1.08, cuv.y), smoothstep(.12, .0, cuv.y));

                float meta = texelFetch(tScene, ivec2(center * SCENE_SCALE), 0).a;
                float family = floor(meta + .001);
                float lean = clamp(fract(meta) / .9, 0., 1.);

                float cellLod = max(log2(uCell.x) - .8, 0.);
                vec3 ink = textureLod(tScene, cuv, cellLod).rgb;
                // Picks the character by how lit a colour is, not its luma, which would turn pure red into dots.
                vec3 lit = tone(ink);
                float l = mix(luma(lit), max(lit.r, max(lit.g, lit.b)), .62);
                vec2 dc = uCell / uRes;
                float gx = luma(tone(textureLod(tScene, cuv + vec2(dc.x, 0.), cellLod).rgb)) - luma(tone(textureLod(tScene, cuv - vec2(dc.x, 0.), cellLod).rgb));
                float gy = luma(tone(textureLod(tScene, cuv + vec2(0., dc.y), cellLod).rgb)) - luma(tone(textureLod(tScene, cuv - vec2(0., dc.y), cellLod).rgb));
                float edge = length(vec2(gx, gy));

                float col = min(floor(l * 8.), 7.);
                float row = family;
                if (family < 1.5 && family > .5) {
                    col = l < .24 ? floor(l * 16.) : 4. + min(floor(lean * 3.6), 3.);
                }
                // Stone needs a harder edge to break its run, or the treads turn to outlines instead of bars.
                if (edge > (family == 4. ? .34 : .16) && family > 2.5 && family != 7. && family != 3. && family != 11.) {
                    float a = atan(gy, gx);
                    if (a < 0.) a += 3.14159265;
                    col = mod(floor(a / .78539816 + .5), 4.);
                    row = 10.;
                }

                vec2 tile = vec2(8., ${i.length}.);
                vec2 g = (vec2(col, tile.y - 1. - row) + vec2(f.x, f.y)) / tile;
                float lod = log2(72. / uCell.y);
                float mask = textureLod(tAtlas, g, lod - .4).r;

                bool bare = family < .5;
                float show = (family < .5 ? 0. : 1.) * (1. - smoothstep(.25, .85, blur));
                if (family == 7.) show *= .3;
                bool mote = family == 11.;
                mask *= show;

                vec3 base = tone(soft(vUv, mix(bare ? 0.7 : 1.0, 2.6, blur)));
                if (mote) ink = texelFetch(tScene, ivec2(center * SCENE_SCALE), 0).rgb;

                // The land is bright type on near-black; the sky stays picture. Reading that from the
                // four nearest cells and blending keeps the line between them from stepping.
                vec2 q = px / uCell - .5;
                vec2 qi = floor(q);
                vec2 qf = smoothstep(0., 1., q - qi);
                float open = mix(
                    mix(openAt((qi + vec2(.5, .5)) * uCell), openAt((qi + vec2(1.5, .5)) * uCell), qf.x),
                    mix(openAt((qi + vec2(.5, 1.5)) * uCell), openAt((qi + vec2(1.5, 1.5)) * uCell), qf.x),
                    qf.y
                );
                float under = mix(.39, 1., open);
                under = mix(under, mix(.66, 1., open), smoothstep(.0, .55, blur));

                // Type keeps its hue when it dims, so gold stays gold in the shade.
                vec3 glyph = tone(ink * 1.75);
                float peak = max(glyph.r, max(glyph.g, glyph.b));
                glyph = mix(vec3(luma(glyph)), glyph, 1.28) * (1.14 + .34 * (1. - peak));
                vec3 color = mix(base * under, glyph, mask);

                // The grade: a little halation off anything bright, deep corners, warmth in the blacks.
                vec3 glow = tone(textureLod(tScene, vUv, 4.5).rgb);
                color += glow * glow * .09;
                color = mix(color, color * color * (3. - 2. * color), .42);
                color *= vec3(1.015, 1., .965);
                color += vec3(.012, .009, .006);
                vec2 v = (vUv - .5) * vec2(1.1, 1.);
                color *= 1. - .36 * pow(dot(v, v) * 1.7, 1.4);

                float grain = fract(sin(dot(px + fract(uT) * 91., vec2(12.9898, 78.233))) * 43758.5453) - .5;
                gl_FragColor = vec4(color + grain * .011, 1.);
            }`,
        })),
        ((t = new n.Mesh(new n.PlaneGeometry(2, 2), e)).frustumCulled = !1),
        (o = new n.Scene()).add(t),
        {
          scene: o,
          camera: new n.OrthographicCamera(-1, 1, 1, -1, 0, 1),
          fit(t, o, r, a) {
            (e.uniforms.uRes.value.set(t, o),
              e.uniforms.uCell.value.copy(r),
              (e.uniforms.tAtlas.value = a));
          },
          frame(t, o) {
            ((e.uniforms.tScene.value = t), (e.uniforms.uT.value = o));
          },
          dispose() {
            (t.geometry.dispose(), e.dispose());
          },
        }
      );
    }, []),
    ea = (0, l.useMemo)(() => {
      let t, o, r;
      return (
        ((t = document.createElement("canvas")).width = 368),
        (t.height = 72 * i.length),
        ((o = t.getContext("2d")).fillStyle = "#000"),
        o.fillRect(0, 0, t.width, t.height),
        (o.fillStyle = "#fff"),
        (o.textAlign = "center"),
        (o.textBaseline = "middle"),
        (o.font = `700 61.92px ${e}`),
        i.forEach((e, t) => {
          [...e].forEach((e, r) => {
            (o.save(),
              o.translate((r + 0.5) * 46, (t + 0.5) * 72),
              o.scale("-=_".includes(e) ? 1.75 : 1.12, 1),
              o.fillText(e, 0, 0),
              o.restore());
          });
        }),
        ((r = new n.CanvasTexture(t)).magFilter = n.LinearFilter),
        (r.minFilter = n.LinearMipmapLinearFilter),
        (r.generateMipmaps = !0),
        r
      );
    }, [e]),
    el = (0, l.useMemo)(
      () =>
        new n.WebGLRenderTarget(1, 1, {
          type: n.HalfFloatType,
          generateMipmaps: !0,
          minFilter: n.LinearMipmapLinearFilter,
          magFilter: n.LinearFilter,
          depthBuffer: !0,
        }),
      [],
    ),
    en = (0, l.useRef)(!1),
    ei = (0, l.useRef)(!1),
    es = (0, l.useRef)(!1),
    ef = (0, l.useRef)(c?.current ?? 0.5),
    ec = (0, l.useRef)(new n.Vector2()),
    eu = (0, l.useRef)(new n.Vector2());
  return (
    (0, l.useEffect)(
      () => (
        (en.current = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches),
        () => {
          (eo.dispose(), er.dispose(), el.dispose());
        }
      ),
      [eo, er, el],
    ),
    (0, l.useEffect)(() => () => ea.dispose(), [ea]),
    (0, l.useEffect)(() => {
      let e = x.dpr,
        t = Math.max(1, Math.round(g.width * e)),
        o = Math.max(1, Math.round(g.height * e));
      el.setSize(Math.ceil(0.75 * t), Math.ceil(0.75 * o));
      let r = Math.max(4, Math.round(o / 256));
      er.fit(t, o, new n.Vector2(Math.max(3, Math.round(0.74 * r)), r), ea);
    }, [er, ea, g, el, x.dpr]),
    (0, l.useEffect)(() => {
      let e = !0;
      p.setRenderTarget(el);
      let t = p.compileAsync(ee, et);
      return (
        p.setRenderTarget(null),
        Promise.all([t, p.compileAsync(er.scene, er.camera)]).finally(() => {
          e && ((es.current = !0), w());
        }),
        () => {
          e = !1;
        }
      );
    }, [p, ee, et, el, er, w]),
    (0, useFrame)((e) => {
      if (!es.current) return;
      let t = en.current ? 8 : e.clock.elapsedTime + 8;
      eu.current.lerp(ec.current, 0.03);
      let o = e.camera,
        r = e.size.width / e.size.height,
        a = n.MathUtils.smoothstep(r, 0.65, 1.6),
        l = Math.min(60, n.MathUtils.lerp(28, 31, a) * Math.max(1, 0.5625 / r));
      (o.fov !== l && ((o.fov = l), o.updateProjectionMatrix()),
        o.position.set(
          Z.x + 1.5 * Math.sin(0.13 * t) + 1.1 * eu.current.x,
          Z.y + 0.4 * Math.sin(0.09 * t + 1) + 0.5 * eu.current.y,
          Z.z,
        ),
        o.lookAt(J.x, J.y + 3.4 * a, J.z),
        c &&
          ((ef.current += (c.current - ef.current) * 0.14),
          eo.setTime(ef.current)),
        eo.tick(t, o.position),
        p.setRenderTarget(el),
        p.clear(),
        p.render(e.scene, o),
        p.setRenderTarget(null),
        er.frame(el.texture, t),
        p.render(er.scene, er.camera),
        ei.current || ((ei.current = !0), s?.()));
    }, 1),
    (0, l.useEffect)(() => {
      let e = p.domElement,
        t = (t) => {
          let o = e.getBoundingClientRect();
          ec.current.set(
            ((t.clientX - o.left) / o.width) * 2 - 1,
            1 - ((t.clientY - o.top) / o.height) * 2,
          );
        };
      return (
        window.addEventListener("pointermove", t, { passive: !0 }),
        () => window.removeEventListener("pointermove", t)
      );
    }, [p]),
    (0, l.useEffect)(() => {
      let e = 0,
        t = 0,
        o = 0,
        r = () => {
          o = performance.now();
        },
        a = (r) => {
          ((e = requestAnimationFrame(a)),
            r - t < 32 || r - o < 160 || ((t = r), w()));
        };
      return (
        window.addEventListener("scroll", r, { passive: !0 }),
        (e = requestAnimationFrame(a)),
        () => {
          (cancelAnimationFrame(e), window.removeEventListener("scroll", r));
        }
      );
    }, [w]),
    (0, t.jsx)("primitive", { object: eo.group })
  );
}
export default function ClimbScene({ onReady: e, time: r, festive: a }) {
  let n = (0, l.useRef)(null),
    [i, f] = (0, l.useState)(null),
    [c, u] = (0, l.useState)(null),
    [d, m] = (0, l.useState)(!0);
  return (
    (0, l.useEffect)(() => {
      let e = n.current,
        t = () => f(getComputedStyle(e).fontFamily);
      (document.fonts.ready.then(t),
        window.addEventListener("voice-commit", t));
      let o = new IntersectionObserver(([e]) => m(e.isIntersecting));
      return (
        o.observe(e),
        () => {
          (o.disconnect(), window.removeEventListener("voice-commit", t));
        }
      );
    }, []),
    (0, l.useEffect)(() => {
      let e,
        t = !0;
      return (
        s()
          .then((o) => {
            ((e = o), t ? u(o) : o.dispose());
          })
          .catch(() => {}),
        () => {
          ((t = !1), e?.dispose());
        }
      );
    }, []),
    (0, t.jsx)("div", {
      ref: n,
      className: "relative size-full overflow-hidden bg-[#0a3a86] font-mono",
      children:
        i &&
        c &&
        (0, t.jsx)(Canvas, {
          resize: { offsetSize: !0, debounce: 0 },
          dpr: [1, 2],
          frameloop: d ? "demand" : "never",
          style: { pointerEvents: "none" },
          shadows: "percentage",
          flat: !0,
          className: "!absolute inset-0",
          camera: { position: Z.toArray(), fov: 28, near: 1, far: 4e3 },
          gl: { antialias: !1, alpha: !1 },
          children: (0, t.jsx)(Q, {
            font: i,
            clouds: c,
            onReady: e,
            time: r,
            festive: a,
          }),
        }),
    })
  );
}
