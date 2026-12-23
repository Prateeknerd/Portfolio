import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const V = T.Vector3,
  pi = Math.PI;
function createBust() {
  const root = new T.Group(),
    head = new T.Group();
  root.add(head);
  const mat = (color, roughness = 0.68) =>
    new T.MeshStandardMaterial({ color, roughness });
  const skin = mat(0xb97150),
    ear = mat(0x944a34),
    hair = mat(0x171921, 0.49),
    black = mat(0x16101a),
    shirt = mat(0x242b2f),
    lip = mat(0x914131),
    white = mat(0xfff6e4);
  const ball = new T.SphereGeometry(1, 40, 28);
  function mesh(geo, m, parent = head) {
    let a = new T.Mesh(geo, m);
    parent.add(a);
    return a;
  }
  function oval(m, x, y, z, w, h, d, parent = head) {
    let a = mesh(ball, m, parent);
    a.position.set(x, y, z);
    a.scale.set(w, h, d);
    return a;
  }
  function stroke(m, points, r, tip = 0.1, parent = head) {
    let curve = new T.CatmullRomCurve3(points.map((p) => new V(...p))),
      g = new T.TubeGeometry(curve, 30, 1, 12, false),
      a = g.attributes.position;
    for (let i = 0; i <= 30; i++) {
      let c = curve.getPointAt(i / 30),
        s = r * (tip + (1 - tip) * Math.sin((pi * i) / 30) ** 0.58);
      for (let j = 0; j <= 12; j++) {
        let k = i * 13 + j,
          v = new V().fromBufferAttribute(a, k).sub(c).multiplyScalar(s).add(c);
        a.setXYZ(k, v.x, v.y, v.z);
      }
    }
    g.computeVertexNormals();
    return mesh(g, m, parent);
  }
  function loft(rows, m, parent, face = false) {
    const spline = new T.CatmullRomCurve3(
        rows.map(([y, w, d]) => new V(w, y, d)),
      ),
      pos = [],
      ix = [],
      colors = [];
    const rings = face ? 100 : 44;
    for (let j = 0; j <= rings; j++) {
      let { x: w, y, z: d } = spline.getPoint(j / rings);
      for (let i = 0; i <= 128; i++) {
        const a = (i * pi) / 64,
          x = w * Math.sin(a),
          c = Math.cos(a),
          ax = Math.abs(x);
        const bump = (u, v, s, t) =>
          c > 0 ? Math.exp(-(((ax - u) / s) ** 2 + ((y - v) / t) ** 2)) : 0;
        let z = d * c;
        if (face) {
          z +=
            0.084 * bump(0.49, -0.25, 0.27, 0.23) -
            0.064 * bump(0.36, 0.08, 0.24, 0.14) +
            0.066 * bump(0.36, 0.28, 0.33, 0.15) +
            0.058 * bump(0, -0.59, 0.38, 0.19) +
            0.08 * bump(0, -0.95, 0.28, 0.18) +
            0.17 * bump(0, -0.13, 0.135, 0.32);
          let color = new T.Color(0xbc7856)
            .lerp(new T.Color(0x984734), 0.55 * bump(0.5, -0.28, 0.3, 0.2))
            .multiplyScalar(
              1 -
                0.39 * bump(0.35, 0.12, 0.31, 0.19) -
                0.37 * bump(0.29, 0.61, 0.61, 0.2) -
                0.26 * bump(0, -0.73, 0.45, 0.13),
            );
          colors.push(...color.toArray());
        }
        pos.push(x, y, z);
        if (j * i) {
          let k = j * 129 + i;
          ix.push(k - 130, k - 129, k, k - 130, k, k - 1);
        }
      }
    }
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    if (face) g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return mesh(g, m, parent);
  }
  const faceMesh = loft(
    [
      [-1.13, 0.01, 0.05],
      [-1.07, 0.27, 0.49],
      [-0.94, 0.48, 0.65],
      [-0.72, 0.68, 0.72],
      [-0.43, 0.81, 0.78],
      [-0.15, 0.865, 0.82],
      [0.32, 0.872, 0.815],
      [0.77, 0.8, 0.73],
      [1.1, 0.57, 0.54],
      [1.26, 0.01, 0.01],
    ],
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.61 }),
    head,
    true,
  );
  loft(
    [
      [-2.37, 0.75, 0.54],
      [-1.86, 0.49, 0.44],
      [-1.43, 0.37, 0.37],
      [-0.72, 0.43, 0.42],
    ],
    skin,
    root,
  ).position.z = -0.13;
  loft(
    [
      [-15, 1.85, 0.86],
      [-5, 1.85, 0.86],
      [-4, 1.85, 0.86],
      [-2.8, 1.69, 0.79],
      [-2.34, 1.52, 0.72],
      [-2.13, 1.3, 0.62],
      [-1.94, 0.66, 0.52],
      [-1.89, 0.5, 0.47],
    ],
    shirt,
    root,
  );
  let collar = mesh(
    new T.TorusGeometry(0.55, 0.067, 16, 72),
    mat(0x161c1f),
    root,
  );
  collar.rotation.x = 1.75;
  collar.position.y = -1.92;
  oval(hair, 0, 0.52, -0.23, 1.06, 1.065, 1.01);
  oval(hair, 0, 0.82, 0.13, 0.99, 0.74, 0.74);
  const eyes = [],
    irises = [],
    brows = [];
  for (let s of [-1, 1]) {
    const side = (m, x, y, z, w, h, d) => oval(m, x * s, y, z, w, h, d);
    side(skin, 0.875, -0.26, -0.018, 0.21, 0.32, 0.144).rotation.z = -s * 0.25;
    side(ear, 0.918, -0.247, 0.082, 0.12, 0.207, 0.055);
    side(skin, 0.858, -0.34, 0.129, 0.081, 0.12, 0.056);
    side(hair, 0.83, 0.35, 0.08, 0.16, 0.45, 0.37).rotation.z = -s * 0.19;
    side(ear, 0.093, -0.313, 0.957, 0.073, 0.032, 0.059);
    side(skin, 0.111, -0.278, 0.926, 0.103, 0.072, 0.105);
    const eye = new T.Group();
    head.add(eye);
    eye.position.set(0.35 * s, 0.041, 0.697);
    eye.rotation.y = 0.37 * s;
    eye.rotation.z = 0.062 * s;
    eyes.push(eye);
    oval(ear, 0, 0.01, -0.025, 0.228, 0.157, 0.125, eye);
    oval(white, 0, 0, 0, 0.218, 0.142, 0.137, eye);
    const iris = new T.Group();
    eye.add(iris);
    irises.push(iris);
    iris.position.set(-s * 0.016, 0.002, 0.111);
    oval(mat(0x41271e, 0.32), 0, 0, 0, 0.097, 0.109, 0.036, iris);
    oval(black, 0, 0, 0.022, 0.064, 0.078, 0.029, iris);
    oval(
      new T.MeshBasicMaterial({ color: 0xfff8dd }),
      -0.024,
      0.039,
      0.05,
      0.018,
      0.019,
      0.01,
      iris,
    );
    stroke(
      black,
      [
        [-0.227, 0, 0],
        [-0.12, 0.118, 0.05],
        [0.02, 0.147, 0.044],
        [0.15, 0.1, 0.035],
        [0.228, 0, 0],
      ],
      0.014,
      0.12,
      eye,
    );
    brows.push(
      stroke(
        hair,
        [
          [s * 0.109, 0.269, 0.859],
          [s * 0.246, 0.32, 0.864],
          [s * 0.446, 0.338, 0.769],
          [s * 0.58, 0.301, 0.677],
          [s * 0.667, 0.235, 0.552],
        ],
        0.062,
        0.22,
      ),
    );
  }
  oval(skin, 0, -0.238, 0.983, 0.147, 0.118, 0.142);
  stroke(
    lip,
    [
      [-0.32, -0.55, 0.723],
      [-0.19, -0.56, 0.802],
      [-0.075, -0.55, 0.844],
      [0, -0.567, 0.851],
      [0.075, -0.55, 0.844],
      [0.19, -0.556, 0.802],
      [0.32, -0.531, 0.723],
    ],
    0.048,
  );
  stroke(
    mat(0xbf6555),
    [
      [-0.31, -0.56, 0.725],
      [-0.17, -0.627, 0.813],
      [0.012, -0.645, 0.844],
      [0.18, -0.62, 0.81],
      [0.31, -0.543, 0.725],
    ],
    0.058,
  );
  stroke(
    mat(0x461f21),
    [
      [-0.32, -0.543, 0.736],
      [-0.18, -0.59, 0.85],
      [0, -0.603, 0.897],
      [0.165, -0.583, 0.852],
      [0.32, -0.527, 0.736],
    ],
    0.018,
  );
  // Layered swept locks follow the skull, with tapered tips.
  for (let s of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      let a = i * 0.197;
      stroke(
        hair,
        [
          [0, 1.24, -0.15],
          [s * 0.52, 1.34 - 0.18 * a, 0.38 - a * 0.42],
          [
            s * (0.89 + 0.055 * Math.sin(i * 3)),
            0.91 - 0.14 * a,
            0.54 - a * 0.4,
          ],
          [s * (0.93 - 0.08 * a), 0.49 - 0.22 * a, 0.41 - a * 0.4],
          [s * (0.79 - 0.1 * a), 0.11 - 0.21 * a, 0.33 - a * 0.4],
        ],
        0.19,
      );
    }
    for (let i = 0; i < 10; i++) {
      let t = i / 10,
        x = 0.13 + 0.74 * t,
        y = 0.495 + 0.145 * Math.sin(t * 5 + s * 0.6) + 0.05 * Math.sin(i * 8),
        z = 0.92 - 0.43 * t * t;
      stroke(
        hair,
        [
          [s * (0.08 + 0.32 * t), 1.16, -0.45],
          [s * (0.02 + 0.69 * t), 1.39 - 0.32 * t, 0.22],
          [s * (x - 0.14), 1.19 - 0.28 * t, z - 0.06],
          [s * (x - 0.054), y + 0.29, z + 0.082 * Math.sin(i * 7)],
          [s * (x + 0.13), y + 0.08, z + 0.03],
          [s * (x + 0.07), y - 0.045, z - 0.05],
        ],
        0.13 + 0.046 * Math.cos(i * 5),
      );
    }
  }
  stroke(
    hair,
    [
      [0.24, 1.28, 0.2],
      [0.01, 1.32, 0.71],
      [-0.23, 0.99, 0.956],
      [-0.19, 0.71, 1.01],
      [-0.35, 0.49, 0.91],
      [-0.53, 0.48, 0.835],
    ],
    0.14,
  );

  // Track the silhouette of the original portrait for the responsive camera.
  root.updateMatrixWorld(true);
  const outline = [];
  head.traverse((part) => {
    if (!part.isMesh) return;
    const points = part.geometry.attributes.position;
    for (let i = 0; i < points.count; i += 9)
      outline.push(
        new V().fromBufferAttribute(points, i).applyMatrix4(part.matrixWorld),
      );
  });
  // Batch static parts by material after taking silhouette samples.
  // Brows and eyes still have independent transforms.
  const batches = new Map();
  for (const part of head.children) {
    if (!part.isMesh || brows.includes(part) || part === faceMesh) continue;
    if (!batches.has(part.material)) batches.set(part.material, []);
    batches.get(part.material).push(part);
  }
  for (const [m, parts] of batches) {
    if (parts.length < 2) continue;
    const merged = mergeGeometries(
      parts.map((p) => p.geometry.clone().applyMatrix4(p.matrix)),
    );
    if (merged) {
      head.remove(...parts);
      mesh(merged, m);
    }
  }
  return { root, head, eyes, irises, brows, outline, faceMesh };
}
// Original vinyl illustrations. All artwork is local, with transparent margins for the shadow.
function printSticker(name) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const c = canvas.getContext("2d"),
    paper = "#fffaf0",
    ink = "#12172b";
  c.translate(256, 256);
  c.lineCap = c.lineJoin = "round";
  function circle(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function text(value, x, y, size, color, font = "Arial") {
    c.fillStyle = color;
    c.font = "900 " + size + "px " + font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(value, x, y);
  }
  function cut(path, fill, edge = 21) {
    c.save();
    c.lineWidth = edge * 2;
    c.strokeStyle = paper;
    c.fillStyle = paper;
    c.shadowColor = "#1e0c0aae";
    c.shadowBlur = 12;
    c.shadowOffsetX = 4;
    c.shadowOffsetY = 10;
    c.stroke(path);
    c.fill(path);
    c.restore();
    c.fillStyle = fill;
    c.fill(path);
  }
  const disk = new Path2D();
  disk.arc(0, 0, 204, 0, Math.PI * 2);
  if (name === "mahe") {
    const logo = new Image();
    logo.onload = () => {
      const label = new Path2D();
      label.roundRect(-142, -181, 284, 362, 24);
      cut(label, "white", 14);
      c.save();
      c.clip(label);
      c.drawImage(logo, -263, -230, 500, 453);
      c.restore();
      texture.needsUpdate = true;
    };
    logo.src = "manipal.png";
  } else if (name === "python") {
    const snake = new Path2D(
      "M-101 -103 L-101 -160 Q-101 -213 0 -213 Q101 -213 101 -162 L101 -45 Q101 -6 56 -6 H-48 Q-113 -6 -113 62 V100 H-161 Q-215 100 -215 0 Q-215 -90 -165 -90 H4 V-103Z",
    );
    const shell = new Path2D(snake);
    shell.addPath(snake, new DOMMatrix().rotate(180));
    cut(shell, paper, 17);
    for (const fill of ["#2375b1", "#ffcc33"]) {
      c.fillStyle = fill;
      c.fill(snake);
      circle(-52, -157, 16, paper);
      c.rotate(Math.PI);
    }
  } else if (name === "ml") {
    const star = new Path2D();
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        r = i % 2 ? 168 : 210;
      star.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    star.closePath();
    cut(star, "#c2ec78", 17);
    c.strokeStyle = ink;
    c.lineWidth = 10;
    for (let x of [-98, 98])
      for (let a of [-60, 60])
        for (let b of [-95, 0, 95]) {
          c.beginPath();
          c.moveTo(x, a);
          c.lineTo(0, b);
          c.stroke();
        }
    for (let x of [-98, 98]) for (let a of [-60, 60]) circle(x, a, 25, ink);
    for (let b of [-95, 0, 95]) circle(0, b, 24, ink);
  } else if (name === "github") {
    cut(disk, paper, 19);
    c.save();
    c.scale(17.5, 17.5);
    c.translate(-12, -12);
    c.fillStyle = ink;
    c.fill(
      new Path2D(document.querySelector(".tools svg path").getAttribute("d")),
    );
    c.restore();
  } else {
    const ibm = name === "ibm",
      h = ibm ? 112 : 83,
      base = new Path2D();
    base.roundRect(-210, -h, 420, h * 2, ibm ? 32 : 80);
    cut(base, ibm ? "#104bc4" : "#101315", 17);
    if (ibm) {
      c.save();
      c.beginPath();
      for (let i = 0; i < 8; i++) c.rect(-205, -64 + 17 * i, 410, 12);
      c.clip();
      text("IBM", 0, 8, 184, paper, "Georgia");
      c.restore();
    } else {
      text("Deloitte", -11, 5, 93, paper);
      circle(173, 28, 12, "#93db22");
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function applyStickers(bust) {
  const vertices = bust.faceMesh.geometry.attributes.position;
  // Invert the original head's latitude rings, interpolating the two
  // adjacent rows to place the vinyl along the actual cheek geometry.
  function onSkin(angle, y) {
    let first = 0,
      last = 100;
    while (last - first > 1) {
      const m = (first + last) >> 1;
      if (vertices.getY(m * 129) < y) first = m;
      else last = m;
    }
    const frac =
      (y - vertices.getY(first * 129)) /
      (vertices.getY(last * 129) - vertices.getY(first * 129));
    const u = (128 + (angle * 64) / Math.PI) % 128,
      i = Math.floor(u);
    const row = (r) =>
      new V()
        .fromBufferAttribute(vertices, r * 129 + i)
        .lerp(new V().fromBufferAttribute(vertices, r * 129 + i + 1), u - i);
    return row(first).lerp(row(last), frac);
  }
  function patch(name, angle, y, diameter, tilt, start) {
    const geo = new T.PlaneGeometry(1, 1, 32, 28),
      pos = geo.attributes.position;
    const paper = new T.MeshStandardMaterial({
      map: printSticker(name),
      roughness: 0.43,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.008,
    });
    paper.emissiveMap = paper.map;
    paper.emissive.setHex(0xffffff);
    paper.emissiveIntensity = 0.245;
    const obj = new T.Mesh(geo, paper);
    obj.name = name;
    bust.head.add(obj);
    obj.frustumCulled = false;
    const uv = geo.attributes.uv;
    let previous = -1;
    function update(t) {
      const f = clamp((t - start) / 0.245);
      if (f === previous) return;
      previous = f;
      obj.visible = f > 0;
      if (!f) return;
      const a = f * f * (3 - 2 * f),
        size = diameter * (0.75 + 0.25 * a + 0.07 * Math.sin(a * Math.PI));
      paper.opacity = Math.min(1, a * 2.6);
      for (let i = 0; i < pos.count; i++) {
        const u = uv.getX(i),
          v = uv.getY(i),
          x = (u - 0.5) * size,
          h = (v - 0.5) * size;
        const rot = tilt + 0.18 * (1 - a);
        const lon = angle + (x * Math.cos(rot) - h * Math.sin(rot)) / 0.84;
        const p = onSkin(lon, y + h * Math.cos(rot) + x * Math.sin(rot));
        const lift = 0.005 + 0.11 * (1 - a) * (0.12 + (1 - v) ** 2);
        pos.setXYZ(
          i,
          p.x + lift * Math.sin(lon),
          p.y,
          p.z + lift * Math.cos(lon),
        );
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
    return { diameter, update, point: onSkin(angle, y) };
  }
  const mahe = patch("mahe", 0.645, -0.288, 0.416, -0.13, 0.38);
  const python = patch("python", -0.606, -0.259, 0.317, 0.195, 1.23);
  const ml = patch("ml", -1.012, -0.368, 0.232, -0.21, 1.39);
  const ibm = patch("ibm", 1.007, -0.044, 0.304, -0.24, 2.07);
  const deloitte = patch("deloitte", 0.807, -0.545, 0.394, 0.165, 2.22);
  const github = patch("github", -0.654, -0.556, 0.298, -0.18, 2.98);
  const all = [mahe, python, ml, ibm, deloitte, github];
  return {
    all,
    targets: [
      mahe.point,
      python.point,
      ibm.point.clone().lerp(deloitte.point, 0.43),
      github.point,
    ],
  };
}
// Reproject the surface under each pixel into the preceding frame. The
// scene pass contains the character only, never page copy or controls.
function motionPass(renderer, scene, camera, head, stickers) {
  const previous = new T.Matrix4(),
    delta = new T.Matrix4(),
    pixels = new T.Vector2();
  let last = null,
    target;
  const zones = stickers.map(() => new T.Vector4());
  const material = new T.ShaderMaterial({
    uniforms: {
      zones: { value: zones },
      blurMap: { value: null },
      amount: { value: 0 },
      picture: { value: null },
      depthMap: { value: null },
      previousClip: { value: delta },
      pixels: { value: pixels },
      shutter: { value: 0 },
    },
    vertexShader: `varying vec2 screenUV;
   void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
    uniform sampler2D picture,depthMap;
    uniform mat4 previousClip;
    uniform vec2 pixels;
    uniform float shutter,amount;
    uniform sampler2D blurMap;
    uniform vec4 zones[6];
    varying vec2 screenUV;
    void main(){
      vec4 original=texture2D(picture,screenUV);
      float z=texture2D(depthMap,screenUV).r;
      vec4 old=previousClip*vec4(screenUV*2.-1.,z*2.-1.,1.);
      vec2 shift=(old.xy/old.w*.5+.5-screenUV)*shutter;
      shift*=min(1.,8./max(.001,length(shift*pixels)));
      vec4 accum=original*2.;
      float total=2.;
      if(z<1.&&length(shift*pixels)>.35){
        for(int i=1;i<=9;i++){
          float f=float(i)/9.;
          float w=1.-f*.84;
          vec4 tap=texture2D(picture,screenUV+shift*f);
          accum+=w*tap;total+=w;
        }
      }
      gl_FragColor=accum/total;
      if(amount>0.){
        float keep=0.;
        for(int i=0;i<6;i++){
          vec4 zone=zones[i];
          if(zone.w>0.){
            float r=length((screenUV-zone.xy)*pixels)/zone.z;
            keep=max(keep,zone.w*(1.-smoothstep(.91,1.85,r)));
          }
        }
        gl_FragColor=mix(gl_FragColor,texture2D(blurMap,screenUV),amount*(1.-keep));
      }
      #include <colorspace_fragment>
    }`,
    depthWrite: false,
    depthTest: false,
  });
  const screen = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  // Project feathered focus regions from the moving face. Overlapping
  // envelopes keep the image soft while focus travels between stickers.
  const stages = [0, 1, 1, 2, 2, 3];
  const soft = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const horizontal = soft.clone();
  material.uniforms.blurMap.value = soft.texture;
  const gaussian = new T.ShaderMaterial({
    uniforms: {
      source: { value: null },
      stepUV: { value: new T.Vector2() },
      downsample: { value: false },
    },
    vertexShader: material.vertexShader,
    fragmentShader: `
   uniform sampler2D source;
   uniform vec2 stepUV;
   uniform bool downsample;
   varying vec2 screenUV;
   void main(){
     vec2 d=stepUV;
     if(downsample){
       vec2 k=vec2(d.x,-d.y);
       gl_FragColor=.25*(texture2D(source,screenUV+d)+texture2D(source,screenUV-d)
         +texture2D(source,screenUV+k)+texture2D(source,screenUV-k));
     }else{
       vec4 sum=texture2D(source,screenUV)*.227027;
       sum+=.316216*(texture2D(source,screenUV+1.384615*d)+texture2D(source,screenUV-1.384615*d));
       sum+=.070270*(texture2D(source,screenUV+3.230769*d)+texture2D(source,screenUV-3.230769*d));
       gl_FragColor=sum;
     }
   }`,
    depthTest: false,
    depthWrite: false,
  });
  const quad = screen.children[0];
  function focusPass() {
    const factor = Math.min(
      3,
      Math.max(1.5, Math.min(pixels.x, pixels.y) / 365),
    );
    const w = Math.round(pixels.x / factor),
      h = Math.round(pixels.y / factor);
    soft.setSize(w, h);
    horizontal.setSize(w, h);
    quad.material = gaussian;
    function pass(input, out, x, y) {
      gaussian.uniforms.source.value = input.texture;
      gaussian.uniforms.stepUV.value.set(x, y);
      gaussian.uniforms.downsample.value = input === target;
      renderer.setRenderTarget(out);
      renderer.render(screen, ortho);
    }
    pass(target, soft, 0.25 / w, 0.25 / h);
    pass(soft, horizontal, 1 / w, 0);
    pass(horizontal, soft, 0, 1 / h);
    quad.material = material;
  }
  return (now, enabled, time = 0) => {
    const smooth = T.MathUtils.smootherstep;
    const strength =
      0.72 * smooth(time, 0.28, 0.77) * (1 - smooth(time, 3.39, 4.19));
    material.uniforms.amount.value = strength;
    camera.updateMatrixWorld();
    const clip = camera.projectionMatrix
      .clone()
      .multiply(camera.matrixWorldInverse)
      .multiply(head.matrixWorld);
    const elapsed = now - last;
    const moving = enabled && last !== null && elapsed > 0 && elapsed < 130;
    if (moving) delta.copy(previous).multiply(clip.clone().invert());
    previous.copy(clip);
    last = now;
    if (!moving && !strength) {
      renderer.render(scene, camera);
      return;
    }
    renderer.getDrawingBufferSize(pixels);
    if (!target) {
      target = new T.WebGLRenderTarget(pixels.x, pixels.y, {
        depthTexture: new T.DepthTexture(pixels.x, pixels.y),
      });
      material.uniforms.picture.value = target.texture;
      material.uniforms.depthMap.value = target.depthTexture;
    }
    target.setSize(pixels.x, pixels.y);
    material.uniforms.shutter.value = moving ? Math.min(0.58, 8 / elapsed) : 0;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    if (strength) {
      stickers.forEach(({ point, diameter }, i) => {
        const weight =
          1 - smooth(Math.abs(time - (0.8 + stages[i] * 0.84)), 0.18, 0.68);
        const zone = zones[i];
        zone.set(point.x, point.y, point.z, 1).applyMatrix4(clip);
        const radius =
          (diameter * camera.projectionMatrix.elements[5] * pixels.y) /
          (4 * zone.w);
        zone.set(
          0.5 + (0.5 * zone.x) / zone.w,
          0.5 + (0.5 * zone.y) / zone.w,
          radius,
          weight,
        );
      });
      focusPass();
    }
    renderer.setRenderTarget(null);
    renderer.render(screen, ortho);
  };
}
const clamp = (x) => Math.min(1, Math.max(0, x));
function start() {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];

  const chapters = all(".chapters button");
  const chapterStarts = chapters.map((_, i) => 0.8 + i * 0.84);
  let activeChapter = -1,
    pendingFocus = null;
  let raf = 0,
    delay = 0;
  function wake() {
    clearTimeout(delay);
    if (!plain && !document.hidden && !raf) raf = requestAnimationFrame(frame);
  }
  let renderer, scene, camera, bust, decals, renderPortrait;
  function createPortrait() {
    try {
      renderer = new T.WebGLRenderer({
        canvas: $("canvas"),
        alpha: true,
        antialias: true,
      });
      scene = new T.Scene();
      camera = new T.PerspectiveCamera(32, 1, 0.05, 40);
      bust = createBust();
      scene.add(bust.root);
      decals = applyStickers(bust);
      renderPortrait = motionPass(
        renderer,
        scene,
        camera,
        bust.head,
        decals.all,
      );
      scene.add(new T.HemisphereLight(0xfff6ed, 0xb2a099, 1.51));
      function light(color, k, x, y, z) {
        let l = new T.DirectionalLight(color, k);
        l.position.set(x, y, z);
        scene.add(l);
      }
      light(0xffe0b3, 2.15, 4, 5, 5);
      light(0x9ad4ff, 4.1, -4, 3, -2);
      light(0xffbe82, 2.8, 3, 1, -3);
    } catch (e) {
      console.warn(e);
      renderer = null;
    }
  }
  const events = all(".events section"),
    slides = all("article"),
    arrows = all(".controls button");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let plain,
    mobile,
    h,
    travel,
    target = 0,
    t = 0,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    current = 0;
  let attempted = false,
    reading = false;
  function size() {
    previous = -1;
    mobile = innerWidth <= 760;
    if (!renderer && !attempted && !reduce.matches) {
      attempted = true;
      createPortrait();
    }
    const compactLayout =
      innerHeight < 550 || (!mobile && innerHeight < 710 && innerWidth < 1000);
    plain = reading || reduce.matches || compactLayout || !renderer;
    $("#reading").hidden = reduce.matches || compactLayout || !renderer;
    $("#reading").setAttribute("aria-pressed", String(reading));
    document.body.classList.toggle("plain", plain);
    document.body.classList.toggle(
      "live",
      !!renderer && !reduce.matches && !reading,
    );
    for (const el of all(
      ".intro,header,.shade,#journey,.events section,#work,#work>h2,.gallery,.track,article",
    )) {
      el.style.removeProperty("transform");
      el.style.removeProperty("opacity");
      el.style.removeProperty("visibility");
      el.inert = false;
    }
    h = $(".world").clientHeight;
    travel = $(".story").offsetHeight - h;
    if (renderer && !reduce.matches && !reading) {
      const ratio = Math.min(
        devicePixelRatio,
        1.65,
        Math.sqrt(2300000 / (innerWidth * h)),
      );
      renderer.setDrawingBufferSize(innerWidth, h, ratio);
      camera.aspect = innerWidth / h;
      camera.updateProjectionMatrix();
    }
    scrollRead();
    t = target;
    velocity = 0;
    draw(0);
    wake();
  }
  function scrollRead() {
    $(".gallery").classList.toggle(
      "playing",
      !plain && t > 4.7 && scrollY < travel + h,
    );
    target = plain ? 0 : 9.6 * clamp(scrollY / travel);
    wake();
  }
  function move(el, alpha, offset = 0) {
    el.style.opacity = alpha;
    el.style.visibility = alpha < 0.005 ? "hidden" : "visible";
    el.style.transform = "translate3d(0," + offset + "px,0)";
    el.inert = alpha < 0.15;
  }
  function layout() {
    let intro = 1 - clamp(t * 2.65);
    move($(".intro"), intro, -(1 - intro) * h * 0.38);
    move($("header"), intro);
    $(".shade").style.opacity =
      clamp(t * 1.65) * (mobile ? 1 - 0.71 * clamp((t - 3.56) / 0.68) : 1);
    $(".shade").style.background = mobile
      ? "linear-gradient(#080d1266,transparent 19%,transparent 38%,#080d1229 48%,#080d12ed 59%,#080d12 95%)"
      : "linear-gradient(90deg,transparent 24%,#080c12ce 57%,#080c12ec)";
    if (!mobile && t > 3.35) {
      const end = clamp((t - 3.42) / 1.05);
      $(".shade").style.background =
        "linear-gradient(90deg,rgba(8,12,18," +
        0.23 * end +
        ") 24%,rgba(8,12,18," +
        (0.81 - 0.57 * end) +
        ") 57%,rgba(8,12,18," +
        (0.92 - 0.61 * end) +
        "))";
    }
    const resume = clamp((t - 0.22) * 3) * clamp((3.95 - t) * 3);
    move($("#journey"), resume);
    const chapter = Math.round(clamp((t - 0.8) / 2.52) * 3);
    if (chapter !== activeChapter) {
      activeChapter = chapter;
      chapters.forEach((b, i) =>
        b.setAttribute("aria-current", i === chapter ? "step" : "false"),
      );
    }
    // Keep long paragraphs still in the reading zone. Fade out before
    // bringing in the next block so two lists never overlap.
    events.forEach((e, i) => {
      const d = chapterStarts[i] - t,
        dist = Math.abs(d);
      const fade = T.MathUtils.smoothstep(dist, 0.25, 0.42);
      move(e, 1 - fade, Math.sign(d) * fade * h * 0.085);
    });

    let start = clamp((t - 3.8) / 0.7),
      enter = clamp(mobile ? (t - 4.75) / 1.25 : (t - 4.54) / 1.46),
      raw = 2 * clamp((t - 6) / 3.6);
    // Slow down around each reading position without snapping the page.
    const progress = raw - (0.58 * Math.sin(Math.PI * 2 * raw)) / (Math.PI * 2);
    const shift = mobile ? 0 : 12 * progress;
    $(".controls").style.right = (mobile ? 5 : 29 - shift) + "vw";
    $(".runway").style.setProperty("--offset", progress * 100 + "%");
    $(".runway").style.left = (mobile ? 6 : 5 + shift) + "vw";
    $(".gallery").classList.toggle("playing", t > 4.7 && scrollY < travel + h);
    move($("#work"), start);
    $("#work>h2").style.transform =
      "translateY(" + (mobile ? 0 : (1 - enter) * h * 0.46) + "px)";
    $(".gallery").style.transform =
      "translateX(" + (100 - enter * (mobile ? 100 : 76) - shift) + "vw)";
    $(".track").style.transform =
      "translateX(" + -progress * (mobile ? 100 : 64) + "vw)";
    const changed = current !== Math.round(progress);
    current = Math.round(progress);
    if (changed || previous === -1)
      $(".controls small").textContent = "0" + (current + 1) + " / 03";
    slides.forEach((s, i) => {
      s.inert = i !== current;
      s.style.opacity = 1 - 0.75 * clamp(Math.abs(progress - i));
      s.style.setProperty(
        "--drift",
        clamp(0.5 + (progress - i) * 0.5) * 36 - 18 + "%",
      );
    });
    arrows[0].disabled = current === 0;
    arrows[1].disabled = current === 2;
  }
  function draw(now) {
    if (!plain && t !== previous) layout();
    if (
      !renderer ||
      reading ||
      reduce.matches ||
      (!plain && scrollY > travel + h)
    )
      return;
    // Independent tracks with shape-preserving Hermite slopes. Interpolate
    // distance in log space to control apparent magnification, not world speed.
    const arc = (frames, time = t) => {
      let i = 0;
      while (i < frames.length - 2 && time > frames[i + 1][0]) i++;
      const slope = (k) =>
        (frames[k + 1][1] - frames[k][1]) / (frames[k + 1][0] - frames[k][0]);
      const tangent = (k) => {
        if (!k || k === frames.length - 1) return 0;
        let left = slope(k - 1),
          right = slope(k);
        return left * right <= 0 ? 0 : (2 * left * right) / (left + right);
      };
      let [start, a] = frames[i],
        [end, b] = frames[i + 1],
        span = end - start;
      let f = clamp((time - start) / span);
      return (
        a +
        (b - a) * f * f * (3 - 2 * f) +
        span * f * (1 - f) * ((1 - f) * tangent(i) - f * tangent(i + 1))
      );
    };
    // Follow the four prints alternately, then return to a frontal view.
    const yaw = arc([
      [0, 0],
      [0.18, -0.06],
      [0.7, -0.64],
      [0.97, -0.663],
      [1.54, 0.607],
      [1.81, 0.63],
      [2.41, -0.833],
      [2.67, -0.805],
      [3.22, 0.594],
      [3.52, 0.62],
      [4.3, -0.046],
      [4.67, 0],
      [5.93, 0.31],
      [9.6, 0.41],
    ]);
    const pitch = arc([
      [0, 0.012],
      [0.8, 0.018],
      [1.23, -0.138],
      [1.64, -0.049],
      [2.1, 0.055],
      [2.48, 0.02],
      [2.95, -0.135],
      [3.32, -0.19],
      [4.45, 0.02],
      [6, 0.01],
    ]);
    const roll = arc([
      [0, -0.035],
      [0.86, 0.066],
      [1.67, -0.056],
      [2.46, 0.062],
      [3.28, -0.08],
      [4.39, 0.012],
      [6.2, -0.014],
    ]);
    const close = arc([
      [0, 0],
      [0.8, 1],
      [3.52, 1],
      [4.44, 0],
    ]);
    decals.all.forEach((d) => d.update(plain ? 0 : t));
    const free =
        1 -
        arc([
          [0, 0],
          [0.48, 1],
        ]),
      idle = plain ? 0 : Math.sin(now * 0.0014) * 0.018;
    bust.head.rotation.set(
      pitch * (0.67 - 0.33 * close) + dy * 0.066 * free + idle,
      yaw * (0.61 - 0.34 * close) + dx * 0.21 * free + idle,
      roll * 0.65,
      "YXZ",
    );
    bust.root.rotation.y = yaw * 0.104;
    bust.eyes.forEach((e, k) => {
      // Keep the far eye and brow seated against the face in profile.
      const side = k ? 1 : -1;
      const hidden = T.MathUtils.smoothstep(side * yaw * close, 0.49, 0.78);
      e.position.z = 0.697 - 0.115 * hidden;
      bust.brows[k].position.z = -0.08 * hidden;
      bust.irises[k].position.z = 0.111 - 0.025 * hidden;
      e.scale.y = plain
        ? 1
        : 1 - 0.96 * Math.max(0, 1 - Math.abs((now % 4120) - 3310) / 105);
      bust.irises[k].position.x =
        (k ? -0.016 : 0.016) + dx * 0.048 * free - 0.046 * yaw;
      bust.irises[k].position.y = -dy * 0.034 * free - 0.025 * close;
      bust.brows[k].position.y =
        0.035 * Math.sin(yaw * 2) * (k ? 1 : -1) + idle;
    });
    // Frame the rotated bust by its projected silhouette, not its origin.
    // Width and height are fractions of the viewport occupied by the head.
    const compact = mobile;
    let cx = mobile
      ? 0.5
      : arc([
          [0, 0.5],
          [0.86, 0.309],
          [1.62, 0.282],
          [2.15, 0.318],
          [2.75, 0.275],
          [3.42, 0.285],
          [4.38, 0.5],
          [5.82, 0.12],
        ]);
    let cy = mobile
      ? arc([
          [0, 0.353],
          [1, 0.351],
          [2.3, 0.356],
          [3.45, 0.354],
          [4.46, 0.417],
        ])
      : arc([
          [0, 0.358],
          [0.85, 0.512],
          [1.56, 0.524],
          [2.3, 0.5],
          [3.31, 0.514],
          [4.46, 0.386],
          [5.84, 0.535],
        ]);
    const height = mobile
      ? arc([
          [0, 0.455],
          [1.38, 0.489],
          [2.08, 0.431],
          [3.3, 0.48],
          [4.4, 0.405],
        ])
      : arc([
          [0, 0.544],
          [0.15, 0.558],
          [0.96, 0.75],
          [1.55, 0.793],
          [2.1, 0.661],
          [2.82, 0.761],
          [3.32, 0.794],
          [4.46, 0.547],
          [5.82, 0.523],
        ]);
    let width = mobile
      ? arc([
          [0, 0.842],
          [1.33, 0.91],
          [2.11, 0.789],
          [3.3, 0.899],
          [4.47, 0.746],
        ])
      : arc([
          [0, 0.79],
          [0.71, 0.435],
          [1.6, 0.43],
          [2.06, 0.391],
          [3.36, 0.425],
          [4.4, 0.61],
          [5.72, 0.201],
        ]);
    // Keep both edges inside the viewport while sliding into Works.
    const available =
      1 - (mobile ? clamp((t - 4.75) / 1.25) : 0.76 * clamp((t - 4.54) / 1.46));
    if (!mobile)
      width = Math.min(width, 2 * (Math.min(cx, available - cx) - 0.017));
    const opacity = compact
      ? 1 -
        arc([
          [4.55, 0],
          [4.81, 1],
        ])
      : 1 - clamp((t - 6) / 0.85);
    renderer.domElement.style.opacity = opacity;
    if (!bust.outline.length || !opacity) return;
    bust.root.updateMatrixWorld(true);
    // Orbit the lens about the face while the shoulders turn only slightly.
    const orbit = new T.Euler(
      -pitch * 0.89 * close,
      -yaw * 0.785 * close,
      -roll * 0.27 * close,
      "YXZ",
    );
    camera.quaternion.setFromEuler(orbit);
    const lens = new T.Matrix4().makeRotationFromQuaternion(
      camera.quaternion.clone().invert(),
    );
    const transform = lens.multiply(bust.head.matrixWorld).elements;
    const focal = 1 / (2 * Math.tan((camera.fov * Math.PI) / 360));
    let z = 8,
      midX = 0,
      midY = 0;
    for (let pass = 0; pass < 4; pass++) {
      let left = Infinity,
        right = -Infinity,
        top = -Infinity,
        bottom = Infinity;
      for (const p of bust.outline) {
        const x =
          transform[0] * p.x +
          transform[4] * p.y +
          transform[8] * p.z +
          transform[12];
        const y =
          transform[1] * p.x +
          transform[5] * p.y +
          transform[9] * p.z +
          transform[13];
        const depth =
          transform[2] * p.x +
          transform[6] * p.y +
          transform[10] * p.z +
          transform[14];
        const scale = focal / (z - depth);
        const px = (x * scale) / camera.aspect,
          py = y * scale;
        left = Math.min(left, px);
        right = Math.max(right, px);
        top = Math.max(top, py);
        bottom = Math.min(bottom, py);
      }
      midX = (left + right) / 2;
      midY = (top + bottom) / 2;
      if (pass < 3)
        z *= Math.max((right - left) / width, (top - bottom) / height);
    }
    // Ease from full silhouette framing to a close-up anchored between
    // the nearer eye and cheek. Pull back through the frontal crossing.
    const push = arc([
      [0, 0],
      [0.14, 0.023],
      [0.81, 1],
      [3.39, 1],
      [3.71, 0.84],
      [4.43, 0],
    ]);
    const targetZ = arc([
      [0, 7.2],
      [0.8, 3.24],
      [1.21, 4.63],
      [1.64, 3.1],
      [2.04, 4.47],
      [2.48, 3.48],
      [2.91, 4.45],
      [3.32, 3.13],
      [3.69, 3.95],
      [4.38, 7.9],
    ]);
    const fit = mobile
      ? Math.max(4.45, targetZ, 2.59 / camera.aspect)
      : Math.max(targetZ, 2.14 / camera.aspect);
    const detail = mobile ? Math.min(z * 0.86, fit) : fit;
    z = Math.exp((1 - push) * Math.log(z) + push * Math.log(detail));
    const focus = new T.Vector3();
    for (const key of ["x", "y", "z"]) {
      focus[key] = arc(decals.targets.map((p, i) => [0.8 + i * 0.84, p[key]]));
    }
    focus.applyMatrix4(lens);
    const scale = focal / (z - focus.z);
    midX = midX * (1 - push) + (push * focus.x * scale) / camera.aspect;
    midY = midY * (1 - push) + push * focus.y * scale;
    cy +=
      push *
      (mobile
        ? arc([
            [0, 0],
            [0.8, -0.01],
            [1.64, -0.008],
            [2.48, -0.047],
            [3.32, 0.026],
          ])
        : 0.028);
    camera.position.set(0, 0, z).applyQuaternion(camera.quaternion);
    camera.setViewOffset(
      innerWidth,
      h,
      (0.5 - cx + midX) * innerWidth,
      (0.5 - cy - midY) * h,
      innerWidth,
      h,
    );
    renderPortrait(
      now,
      !plain && Math.abs(velocity) > 0.16 && t < 5.94,
      plain ? 0 : t,
    );
  }
  let last = 0,
    previous = -1,
    velocity = 0;
  function frame(now) {
    let delta = Math.min(100, now - last);
    raf = 0;
    if (plain || document.hidden) return;
    if (delta > 7) {
      last = now;
      let k = 1 - Math.exp(-delta / 78);
      // Exact critically damped response preserves momentum between wheel events.
      const dt = delta / 1000,
        omega = t > 5.7 && target > 5.7 ? 11.8 : 13.2,
        error = t - target,
        impulse = velocity + omega * error,
        decay = Math.exp(-omega * dt);
      t = target + (error + impulse * dt) * decay;
      velocity = (velocity - omega * impulse * dt) * decay;
      if (Math.abs(target - t) < 0.0004 && Math.abs(velocity) < 0.005) {
        t = target;
        velocity = 0;
      }
      dx += (x - dx) * k;
      dy += (y - dy) * k;
      if (t !== previous || t < (mobile ? 4.82 : 6.85)) draw(now);
      previous = t;
      if (pendingFocus && Math.abs(t - pendingFocus.at) < 0.035) {
        pendingFocus.node.focus({ preventScroll: true });
        pendingFocus = null;
      }
    }
    const moving = t !== target || velocity !== 0;
    if (moving || (t < 0.48 && Math.abs(dx - x) + Math.abs(dy - y) > 0.006))
      wake();
    else if (t < (mobile ? 4.82 : 6.85) && scrollY < travel + h) {
      // Keep the idle breathing animation light. A scroll or pointer event
      // immediately cancels the timer and resumes full-rate updates.
      delay = setTimeout(wake, 32);
    }
  }
  addEventListener("pointermove", (e) => {
    x = (e.clientX / innerWidth) * 2 - 1;
    y = (e.clientY / innerHeight) * 2 - 1;
    if (t < 0.48) wake();
  });
  addEventListener("scroll", scrollRead, { passive: true });
  let resizeFrame;
  addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(size);
  });
  document.addEventListener("visibilitychange", wake);
  $("canvas").addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    renderer = null;
    size();
  });
  $("canvas").addEventListener("webglcontextrestored", () => {
    attempted = false;
    size();
  });
  reduce.addEventListener("change", size);
  chapters.forEach(
    (button, i) => (button.onclick = () => jump(chapterStarts[i])),
  );
  function jump(n, node = null) {
    pendingFocus = node ? { at: n, node } : null;
    scrollTo({ top: (travel * n) / 9.6, behavior: "smooth" });
  }
  all('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      let id = a.hash.slice(1);
      if (!plain && ["top", "journey", "work"].includes(id)) {
        e.preventDefault();
        if (location.protocol !== "file:")
          history.replaceState(
            null,
            "",
            location.pathname +
              location.search +
              (id === "top" ? "" : "#" + id),
          );
        const node = id === "top" ? $("h1") : $("#" + id + " h2");
        node.tabIndex = -1;
        jump({ top: 0, journey: 0.8, work: 6 }[id], node);
      }
    }),
  );
  arrows.forEach(
    (a, i) => (a.onclick = () => jump(6 + 1.8 * (current + (i ? 1 : -1)))),
  );
  const gallery = $(".gallery");
  gallery.addEventListener(
    "wheel",
    (e) => {
      if (
        $("dialog[open]") ||
        plain ||
        e.ctrlKey ||
        Math.abs(e.deltaX) <= Math.abs(e.deltaY) ||
        scrollY > travel + 2
      )
        return;
      e.preventDefault();
      scrollBy(
        0,
        (e.deltaX * (e.deltaMode === 1 ? 16 : 1) * 1.8 * h) /
          (innerWidth * (mobile ? 1 : 0.64)),
      );
    },
    { passive: false },
  );
  let swipe;
  gallery.addEventListener(
    "touchstart",
    (e) => {
      swipe = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  gallery.addEventListener("touchcancel", () => (swipe = null));
  gallery.addEventListener(
    "touchend",
    (e) => {
      if (!swipe || plain || scrollY > travel + 2) return;
      const delta = swipe.clientX - e.changedTouches[0].clientX;
      if (
        Math.abs(delta) >
        Math.max(
          36,
          Math.abs(swipe.clientY - e.changedTouches[0].clientY) * 1.5,
        )
      ) {
        jump(6 + 3.6 * clamp((current + Math.sign(delta)) / 2));
      }
      swipe = null;
    },
    { passive: true },
  );
  // Keep the current section in view when switching reading modes.
  $("#reading").onclick = () => {
    const sections = [
      $(".world"),
      ...events,
      ...slides,
      $("#activity"),
      $("#skills"),
      $("#contact"),
    ];
    const stops = [0, ...chapterStarts, 6, 7.8, 9.6];
    const center = innerHeight * 0.45;
    let index = 0;
    if (reading || $("#activity").getBoundingClientRect().top < center) {
      sections.forEach((node, i) => {
        if (node.getBoundingClientRect().top <= center) index = i;
      });
    } else if (t > 0.38) index = t < 4.25 ? activeChapter + 1 : 5 + current;
    reading = !reading;
    pendingFocus = null;
    size();
    if (!reading && index < stops.length) {
      scrollTo(0, (travel * stops[index]) / 9.6);
      scrollRead();
      t = target;
      velocity = 0;
      previous = -1;
      draw(performance.now());
    } else
      sections[index].scrollIntoView({
        block: index > 0 && index < 5 ? "center" : "start",
      });
    $("#menu").focus({ preventScroll: true });
  };
  size();
  document.body.classList.remove("boot");
  addEventListener("keydown", (e) => {
    if (
      !plain &&
      t > 0.48 &&
      t < 3.85 &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !$("#nav").classList.contains("open")
    ) {
      const next =
        activeChapter +
        (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
      if (next !== activeChapter && chapters[next]) {
        e.preventDefault();
        jump(chapterStarts[next]);
        if (e.target.closest(".chapters"))
          chapters[next].focus({ preventScroll: true });
      }
    }
    if (
      !$("#nav").hidden ||
      $("dialog[open]") ||
      plain ||
      t < 5.9 ||
      t > 9.6 ||
      scrollY > travel + 4 ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return;
    if (e.key === "ArrowRight" && current < 2) jump(6 + 1.8 * (current + 1));
    if (e.key === "ArrowLeft" && current > 0) jump(6 + 1.8 * (current - 1));
  });
  function restoreSection() {
    if (plain) return;
    const id = location.hash.slice(1);
    if (["journey", "work", "top"].includes(id))
      jump({ top: 0, journey: 0.8, work: 6 }[id]);
    else if (["activity", "skills", "contact"].includes(id))
      document.getElementById(id).scrollIntoView();
  }
  addEventListener("hashchange", restoreSection);
  restoreSection();

  function menu(open) {
    $("#nav").hidden = !open;

    $("#nav").classList.toggle("open", open);
    $("#menu").setAttribute("aria-expanded", open);
    $("#menu").textContent = open ? "Close" : "Menu";
  }
  $("#menu").onclick = () => menu(!$("#nav").classList.contains("open"));
  $("#nav").onclick = () => menu(false);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("#nav").hidden) {
      menu(false);
      $("#menu").focus();
    }
  });
  all(".choices").forEach((group, k) => {
    const options = [...group.children];
    options.forEach(
      (button, i) =>
        (button.onclick = () => {
          options.forEach((b) => b.setAttribute("aria-pressed", b === button));
          if (k === 0) {
            $("#gain").textContent = i ? "0.18%" : "1.28%";
          } else {
            $("output").textContent = [
              "Escalate immediately. No draft.",
              "Route to a doctor for review.",
              "Check eligible drafts for allergies before doctor review.",
            ][i];
          }
        }),
    );
  });
  all(".more").forEach(
    (button) => (button.onclick = () => button.nextElementSibling.showModal()),
  );

  document.addEventListener("pointerdown", (e) => {
    if (!$("#nav").hidden && !e.target.closest("#nav,#menu")) menu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!$("#nav").hidden && !e.target.closest("#nav,#menu")) menu(false);
  });
  all("dialog").forEach((d) =>
    d.addEventListener("click", (e) => {
      if (e.target !== d) return;
      const box = d.getBoundingClientRect();
      if (
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom
      )
        d.close();
    }),
  );
  const copyButton = $("#copy");
  if (navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    let timer;
    copyButton.onclick = async () => {
      const address = $("footer .line");
      try {
        await navigator.clipboard.writeText(address.textContent.trim());
        copyButton.textContent = "Copied ✓";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copyButton.textContent = "Email selected";
      }
      clearTimeout(timer);
      timer = setTimeout(() => (copyButton.textContent = "Copy email"), 2000);
    };
  }
  function initActivity() {
    const counts = {
      68: [2, 1],
      98: [16, 4],
      128: [1, 1],
      129: [4, 2],
      130: [8, 4],
      231: [31, 4],
      313: [3, 2],
      345: [7, 3],
      354: [3, 2],
      359: [10, 4],
      360: [5, 2],
    };
    const cachedDays = Array.from({ length: 368 }, (_, i) => [
      new Date(Date.parse("2025-12-21") + 86400000 * i)
        .toISOString()
        .slice(0, 10),
      ...(counts[i] || [0, 0]),
    ]);
    // Display a local, verified GitHub snapshot immediately. Refresh when available.
    function calendar(days, source) {
      const grid = $(".days"),
        months = $(".months"),
        first = new Date(days[0][0] + "T00:00:00Z").getUTCDay();
      const weeks = Math.ceil((days.length + first) / 7);
      $(".year").style.setProperty("--weeks", weeks);
      const label = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
      const month = new Intl.DateTimeFormat("en-US", {
        month: "short",
        timeZone: "UTC",
      });
      const dateAt = (i) => new Date(days[i][0] + "T00:00:00Z");
      const last = days.length - 1,
        period = label.format(dateAt(0)) + " – " + label.format(dateAt(last));
      const count = days.reduce((total, d) => total + d[1], 0);
      $("#total").replaceChildren();
      const strong = document.createElement("strong");
      strong.textContent = count + " contributions";
      $("#total").append(strong);
      const info = $("#day-info");
      const summary = () =>
        (info.textContent = (source ? "" : "Saved calendar · ") + period);
      summary();
      const describe = (i) =>
        days[i][1] +
        " contribution" +
        (days[i][1] === 1 ? "" : "s") +
        " on " +
        label.format(dateAt(i));
      let current = last,
        selected = -1;
      grid.replaceChildren();
      months.replaceChildren();
      days.forEach(([date, value, level], i) => {
        const d = dateAt(i),
          week = Math.floor((i + first) / 7) + 1;
        if (d.getUTCDate() === 1 && week <= weeks - 2) {
          const title = document.createElement("span");
          title.style.gridColumn = week;
          title.textContent = month.format(d);
          months.append(title);
        }
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.n = level;
        b.setAttribute("aria-label", describe(i));
        b.tabIndex = i === last ? 0 : -1;
        b.style.gridColumn = week;
        b.style.gridRow = ((i + first) % 7) + 1;
        b.onmouseenter = () => (info.textContent = describe(i));
        b.onfocus = () => {
          grid.children[current].tabIndex = -1;
          current = i;
          b.tabIndex = 0;
          info.textContent = describe(i);
        };
        b.onclick = () => {
          if (selected >= 0)
            grid.children[selected].removeAttribute("aria-pressed");
          selected = selected === i ? -1 : i;
          if (selected === -1) summary();
          else {
            b.setAttribute("aria-pressed", "true");
            info.textContent = describe(i);
          }
        };
        b.onkeydown = (e) => {
          const step = {
            ArrowLeft: -7,
            ArrowRight: 7,
            ArrowDown: 1,
            ArrowUp: -1,
            Home: -i,
            End: last - i,
          }[e.key];
          if (step === undefined) return;
          e.preventDefault();
          grid.children[Math.min(last, Math.max(0, i + step))].focus({
            preventScroll: true,
          });
          document.activeElement.scrollIntoView({
            block: "nearest",
            inline: "nearest",
          });
        };
        grid.append(b);
      });
      grid.onmouseleave = () =>
        selected < 0 ? summary() : (info.textContent = describe(selected));
      grid.onfocusout = grid.onmouseleave;
      $(".scroll-grid").scrollLeft = $(".scroll-grid").scrollWidth;
    }
    calendar(cachedDays, false);
    async function refreshActivity() {
      try {
        const response = await fetch(
          "https://github-contributions-api.jogruber.de/v4/Prateeknerd?y=last",
          { referrerPolicy: "no-referrer", signal: AbortSignal.timeout(10000) },
        );
        if (!response.ok) return;
        const { contributions } = await response.json();
        const days = contributions.map((d) => [d.date, d.count, d.level]);
        if (
          days.length < 365 ||
          days.length > 373 ||
          days.at(-1)[0] < cachedDays.at(-1)[0]
        )
          return;
        if (
          !days.every(
            ([d, n, l], i) =>
              /^\d{4}-\d\d-\d\d$/.test(d) &&
              Number.isInteger(n) &&
              n >= 0 &&
              Number.isInteger(l) &&
              l >= 0 &&
              l <= 4 &&
              (!i || Date.parse(d) - Date.parse(days[i - 1][0]) === 86400000),
          )
        )
          return;
        if (
          !$(".days").matches(":focus-within,:hover") &&
          !$(".days [aria-pressed]")
        )
          calendar(days, true);
      } catch {
        /* The saved calendar stays visible when offline. */
      }
    }
    refreshActivity();
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          initActivity();
        }
      },
      { rootMargin: "1200px 0px" },
    );
    observer.observe($("#activity"));
  } else initActivity();
}
// Paint the lightweight portrait and type before starting WebGL.
requestAnimationFrame(() => requestAnimationFrame(start));
