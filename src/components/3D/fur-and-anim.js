import * as THREE from 'three';

/*
 * Peanut - silky shell fur, glossy merged eyes and GPU vertex animation.
 *
 * What changed vs the previous version
 * - Fur is driven by a per-vertex map baked by build_fast_exact_glb.py (attribute `_fur`:
 *   x = fur length, y = bare skin, z = wet gloss, w = ambient occlusion), so the eyes, nose,
 *   lips, inner ears and paw pads stay clean without hard-coded coordinates.
 * - Each shell draws real tapered strands (round, anti-aliased, leaning along the coat flow)
 *   instead of square hash noise, with grey roots, bright tips, strand highlights and rim light.
 * - Shells use alpha-to-coverage: soft strand edges at MSAA quality with no sorting cost.
 * - Eyes are smooth corneas inside the Body mesh: clear-coat reflections of the studio lights,
 *   lids that close from above and below when blinking.
 * - Normals follow the head turn so highlights stay glued to the head.
 * - Whiskers follow the exact same deformation as the skin they grow from.
 */

export const BODY_TRIANGLE_COUNT = 132305;
export const SHELL_COUNT = 16;
export const DEFAULT_FUR_COUNT = SHELL_COUNT;
export const HAIRS_PER_CLUMP = 73333;
export const TRIS_PER_CLUMP = 73333;
export const NECK_PIVOT = new THREE.Vector3(0, 0.05, 0.32);

export const animUniforms = {
  uTime: { value: 0 },
  uBreath: { value: 0 },
  uHeadYaw: { value: 0 },
  uHeadPitch: { value: 0 },
  uHeadTilt: { value: 0 },
  uCheekPuff: { value: 0 },
  uChew: { value: 0 },
  uEarTwitch: { value: 0 },
  uNoseSniff: { value: 0 },
  uBlink: { value: 0 },
  // --- independent body parts (all optional, 0 = rest pose) ---
  uEarL: { value: 0 },                          // fold the left / right ear back (0..1)
  uEarR: { value: 0 },
  uPawSwing: { value: new THREE.Vector4(0, 0, 0, 0) },    // forward/back reach of FL, FR, HL, HR paws
  uPawLift: { value: new THREE.Vector4(0, 0, 0, 0) },     // lift of FL, FR, HL, HR paws
  uSpineWave: { value: 0 },                     // slight hip sway while walking
  uSpinePhase: { value: 0 },
  uTurn: { value: 0 },                          // banana bend of the body when turning
  uStretch: { value: 0 },                       // + long & low (leap), - short & tall (crouch)
  uShake: { value: 0 },                         // wet-dog fur shake
  uRear: { value: 0 },                          // stand up on the hind legs (radians)
  uTailWag: { value: 0 },
  uFurSway: { value: new THREE.Vector3() },     // the long coat trails behind fast moves
};

/** Look uniforms shared by the body and every fur shell. */
export const furUniforms = {
  uEyeL: { value: new THREE.Vector3(-0.13, 0.22, 0.74) },
  uEyeR: { value: new THREE.Vector3(0.13, 0.22, 0.74) },
  uEyeVis: { value: 0.0 },       // visible eye radius; 0 disables the blink lids
  uFurLength: { value: 0.085 },  // longest fur in model units (Peanut is long-haired)
  uFurDensity: { value: 300.0 }, // strands per model unit
  uGround: { value: -0.575 },    // model-space height of the paw soles
};

const SHARED_UNIFORM_DECLS = /* glsl */ `
uniform float uTime;
uniform float uBreath;
uniform float uHeadYaw;
uniform float uHeadPitch;
uniform float uHeadTilt;
uniform float uCheekPuff;
uniform float uChew;
uniform float uEarTwitch;
uniform float uNoseSniff;
uniform float uBlink;
uniform float uEarL;
uniform float uEarR;
uniform vec4 uPawSwing;
uniform vec4 uPawLift;
uniform float uSpineWave;
uniform float uSpinePhase;
uniform float uTurn;
uniform float uStretch;
uniform float uShake;
uniform float uRear;
uniform float uTailWag;
uniform vec3 uFurSway;
uniform float uGround;

float hamsterHeadWeight(vec3 p) {
  return smoothstep(0.14, 0.52, p.z);
}
float hamsterRearWeight(vec3 p) {
  return smoothstep(-0.45, 0.30, p.z);
}

// Same yaw / pitch / tilt as the head, for directions (normals, strand tangents).
vec3 rotateHamsterDir(vec3 d, float headW) {
  if (headW > 0.001) {
    float cy = cos(uHeadYaw * headW), sy = sin(uHeadYaw * headW);
    float cp = cos(uHeadPitch * headW), sp = sin(uHeadPitch * headW);
    float ct = cos(uHeadTilt * headW), st = sin(uHeadTilt * headW);
    d = vec3(d.x, d.y * cp - d.z * sp, d.y * sp + d.z * cp);
    d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
    d = vec3(d.x * ct - d.y * st, d.x * st + d.y * ct, d.z);
  }
  return d;
}

// Head turn + body bend + rear-up, for directions at rest position p.
vec3 rotateHamsterDirAt(vec3 d, vec3 p) {
  d = rotateHamsterDir(d, hamsterHeadWeight(p));
  float ta = uTurn * p.z * 0.22;
  d = vec3(d.x * cos(ta) + d.z * sin(ta), d.y, -d.x * sin(ta) + d.z * cos(ta));
  float ra = -uRear * hamsterRearWeight(p);
  d = vec3(d.x, d.y * cos(ra) - d.z * sin(ra), d.y * sin(ra) + d.z * cos(ra));
  return d;
}

vec3 applyHamsterDeform(vec3 p) {
  // 1. Breathing expansion on torso
  float torsoW = smoothstep(0.45, -0.35, p.z) * smoothstep(-0.48, 0.05, p.y);
  p.x *= 1.0 + uBreath * 0.032 * torsoW;
  p.y += uBreath * 0.018 * torsoW * smoothstep(-0.2, 0.3, p.y);

  // 2. Nose sniff at snout tip
  float noseW = smoothstep(0.76, 0.94, p.z) * smoothstep(-0.1, 0.22, p.y);
  p.y += uNoseSniff * 0.016 * noseW;
  p.z += uNoseSniff * 0.010 * noseW;

  // 3. Cheek puff & chew wobble
  float cheekW = smoothstep(0.32, 0.58, p.z) * smoothstep(0.84, 0.62, p.z)
               * smoothstep(0.24, -0.05, p.y) * smoothstep(-0.35, -0.10, p.y)
               * smoothstep(0.10, 0.24, abs(p.x));
  p.x += sign(p.x) * (uCheekPuff * 0.09 + uChew * 0.018) * cheekW;
  p.y -= uChew * 0.012 * cheekW;

  // 4. Ears: shared twitch + each ear folds back on its own
  float earW = smoothstep(0.22, 0.40, p.y) * smoothstep(0.10, 0.35, p.z)
             * smoothstep(0.68, 0.46, p.z) * smoothstep(0.10, 0.24, abs(p.x));
  p.y += sin(uEarTwitch * sign(p.x)) * 0.030 * earW;
  p.x += sin(uEarTwitch) * 0.018 * earW;
  float earFold = (p.x < 0.0 ? uEarL : uEarR) * earW;
  p.z -= earFold * 0.075;
  p.y -= earFold * 0.045;

  // 5. Paws: each of the four steps on its own (x<0 is Peanut's left)
  float left = step(p.x, 0.0);
  float frontW = smoothstep(uGround + 0.19, uGround + 0.05, p.y) * smoothstep(0.38, 0.48, p.z) * smoothstep(0.82, 0.72, p.z);
  float hindW = smoothstep(uGround + 0.12, uGround + 0.03, p.y) * smoothstep(-0.86, -0.78, p.z) * smoothstep(-0.32, -0.42, p.z);
  float fSwing = mix(uPawSwing.y, uPawSwing.x, left), fLift = mix(uPawLift.y, uPawLift.x, left);
  float hSwing = mix(uPawSwing.w, uPawSwing.z, left), hLift = mix(uPawLift.w, uPawLift.z, left);
  p.z += fSwing * frontW + hSwing * hindW;
  p.y += fLift * frontW + hLift * hindW;

  // 6. Tail wag
  p.x += uTailWag * 0.05 * smoothstep(-0.86, -0.99, p.z);

  // 7. Smooth head turn, nod, and curious tilt around neck pivot (0, 0.05, 0.32)
  float headW = hamsterHeadWeight(p);
  if (headW > 0.001) {
    vec3 pivot = vec3(0.0, 0.05, 0.32);
    p = pivot + rotateHamsterDir(p - pivot, headW);
  }

  // 8. Waddle + banana bend when turning
  float planted = smoothstep(uGround, uGround + 0.16, p.y);
  p.x += uSpineWave * sin(uSpinePhase) * 0.010 * planted * smoothstep(0.35, -0.55, p.z);
  float ta = uTurn * p.z * 0.22;
  p = vec3(p.x * cos(ta) + p.z * sin(ta), p.y, -p.x * sin(ta) + p.z * cos(ta));

  // 9. Leap stretch / landing squash
  p.z *= 1.0 + uStretch * 0.10;
  p.y = uGround + (p.y - uGround) * (1.0 - uStretch * 0.12);

  // 10. Fur shake: a twist that ripples from nose to tail
  float sa = uShake * 0.20 * sin(uTime * 42.0 + p.z * 4.5) * planted;
  vec2 sq = vec2(p.x, p.y + 0.10);
  p.x = sq.x * cos(sa) - sq.y * sin(sa);
  p.y = sq.x * sin(sa) + sq.y * cos(sa) - 0.10;

  // 11. Stand up on the hind legs. The pivot sits on top of the back, so the back keeps one
  //     smooth curve and only the hidden belly side compresses (no fold, no split).
  float ra = -uRear * hamsterRearWeight(p);
  if (abs(ra) > 0.0005) {
    vec3 hip = vec3(0.0, 0.27, -0.25);
    vec3 q = p - hip;
    p = hip + vec3(q.x, q.y * cos(ra) - q.z * sin(ra), q.y * sin(ra) + q.z * cos(ra));
  }

  return p;
}
`;

function bindSharedUniforms(shader, uniforms) {
  for (const k of Object.keys(animUniforms)) {
    shader.uniforms[k] = uniforms[k] || animUniforms[k];
  }
  for (const k of Object.keys(furUniforms)) shader.uniforms[k] = furUniforms[k];
}

/** Custom / older GLBs have no baked fur map: give them a neutral one (full fur, no gloss). */
export function ensureFurAttribute(geometry) {
  if (geometry.getAttribute('_fur')) return geometry;
  const n = geometry.getAttribute('position').count;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    data[i * 4] = 255;
    data[i * 4 + 3] = 255;
  }
  geometry.setAttribute('_fur', new THREE.BufferAttribute(data, 4, true));
  return geometry;
}

/** Reads the eye anchors the build script stores on the GLB root (extras.peanut). */
export function configurePeanut(root) {
  let info = null;
  root.traverse((o) => {
    if (!info && o.userData && o.userData.peanut) info = o.userData.peanut;
  });
  if (info && info.eyeL && info.eyeR) {
    furUniforms.uEyeL.value.fromArray(info.eyeL);
    furUniforms.uEyeR.value.fromArray(info.eyeR);
    furUniforms.uEyeVis.value = info.eyeVisibleRadius ?? 0.036;
    if (typeof info.groundY === 'number') furUniforms.uGround.value = info.groundY;
  } else {
    furUniforms.uEyeVis.value = 0.0;
  }
  return info;
}

/**
 * Body material: skin under the fur, plus the bare parts (glossy eyes, moist nose,
 * translucent ears, paws) with synchronized GPU vertex deformation.
 */
export function applyBodyFurShader(mat, uniforms = animUniforms) {
  const phys = new THREE.MeshPhysicalMaterial({
    color: mat?.color ? mat.color.clone() : new THREE.Color(0xffffff),
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.035,
    envMapIntensity: 0.55,
  });

  phys.customProgramCacheKey = () => 'peanut_body_fur_v12';

  phys.onBeforeCompile = (shader) => {
    bindSharedUniforms(shader, uniforms);
    shader.vertexShader =
      /* glsl */ `
      attribute vec4 _fur;
      varying vec3 vBodyPos;
      varying vec4 vFur;
      ` +
      SHARED_UNIFORM_DECLS +
      shader.vertexShader;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `
        #include <beginnormal_vertex>
        objectNormal = rotateHamsterDirAt(objectNormal, position);
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vBodyPos = position;
        vFur = _fur;
        transformed = applyHamsterDeform(transformed);
        `
      );

    shader.fragmentShader =
      /* glsl */ `
      uniform float uBlink;
      uniform vec3 uEyeL;
      uniform vec3 uEyeR;
      uniform float uEyeVis;
      varying vec3 vBodyPos;
      varying vec4 vFur;
      float peanutGloss;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        peanutGloss = vFur.z;
        // skin under the coat is darker and greyer, like real undercoat
        float furCover = smoothstep(0.15, 0.7, vFur.x);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.62, 0.60, 0.62), furCover);
        diffuseColor.rgb *= mix(0.45, 1.0, vFur.w);
        // eyelids: upper lid sweeps down, lower lid rises to meet it
        if (vFur.z > 0.85 && uEyeVis > 0.0) {
          vec3 ec = vBodyPos.x < 0.0 ? uEyeL : uEyeR;
          float relY = (vBodyPos.y - ec.y) / uEyeVis;
          float upper = mix(1.35, -0.30, uBlink);
          float lower = mix(-1.35, -0.34, uBlink);
          float lid = max(smoothstep(upper - 0.10, upper + 0.02, relY), 1.0 - smoothstep(lower - 0.02, lower + 0.10, relY));
          lid *= step(0.02, uBlink);
          float crease = 1.0 - smoothstep(0.0, 0.16, abs(relY - upper)) * smoothstep(0.0, 0.16, abs(relY - lower));
          vec3 lidCol = vec3(0.40, 0.20, 0.085) * mix(1.0, 0.35, crease);
          diffuseColor.rgb = mix(diffuseColor.rgb, lidCol, lid);
          peanutGloss *= 1.0 - lid;
        }
        `
      )
      .replace(
        '#include <roughnessmap_fragment>',
        /* glsl */ `
        #include <roughnessmap_fragment>
        roughnessFactor = mix(0.95, 0.10, smoothstep(0.0, 0.9, peanutGloss));
        `
      )
      .replace(
        '#include <lights_physical_fragment>',
        /* glsl */ `
        #include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat *= smoothstep(0.15, 0.95, peanutGloss);
        #endif
        `
      )
      .replace(
        '#include <emissivemap_fragment>',
        /* glsl */ `
        #include <emissivemap_fragment>
        // light bleeding through thin bare skin (ears, toes)
        totalEmissiveRadiance += diffuseColor.rgb * vFur.y * (1.0 - peanutGloss) * 0.10;
        `
      );
  };

  return phys;
}

/**
 * Depth material for the shadow pass with the same GPU deformation as the coat, so the
 * shadow turns, nods and breathes with Peanut instead of staying frozen in the rest pose.
 */
export function createDeformDepthMaterial(uniforms = animUniforms) {
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.customProgramCacheKey = () => 'peanut_deform_depth_v5';
  depth.onBeforeCompile = (shader) => {
    bindSharedUniforms(shader, uniforms);
    shader.vertexShader = SHARED_UNIFORM_DECLS + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      /* glsl */ `
      #include <begin_vertex>
      transformed = applyHamsterDeform(transformed);
      `
    );
  };
  return depth;
}

function createFurShellMaterial(layerNorm, uniforms = animUniforms) {
  const mat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true,
    transparent: false,
    depthWrite: true,
    side: THREE.FrontSide,
  });
  // No alpha-to-coverage: strands are cut out with a surface-stable dither instead, which
  // looks identical in every browser and GPU (some do not honour coverage on the canvas).

  // uLayer is a uniform, so every shell can share ONE compiled shader program.
  mat.customProgramCacheKey = () => 'peanut_shell_fur_v13';

  mat.onBeforeCompile = (shader) => {
    bindSharedUniforms(shader, uniforms);
    shader.uniforms.uLayer = { value: layerNorm };

    shader.vertexShader =
      /* glsl */ `
      attribute vec4 _fur;
      uniform float uLayer;
      uniform float uFurLength;
      varying vec3 vObjPos;
      varying vec4 vFur;
      varying vec3 vStrandT;
      ` +
      SHARED_UNIFORM_DECLS +
      shader.vertexShader;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        /* glsl */ `
        #include <beginnormal_vertex>
        // the coat lies back from the nose and falls down the flanks; long hair hangs more
        float furLen = uFurLength * _fur.x;
        vec3 coatFlow = vec3(0.0, -0.30 - 5.0 * furLen, -1.0);
        vec3 lay = coatFlow - normal * dot(coatFlow, normal);
        vec3 strandDir = normalize(normal + lay * (0.6 + 1.2 * uLayer));
        vStrandT = normalize(normalMatrix * rotateHamsterDirAt(strandDir, position));
        objectNormal = rotateHamsterDirAt(objectNormal, position);
        `
      )
      .replace(
        '#include <begin_vertex>',
        /* glsl */ `
        #include <begin_vertex>
        vObjPos = position;
        vFur = _fur;
        // shells start a hair above the skin so the light FurBase never cuts through the body
        transformed += strandDir * (0.0014 * smoothstep(0.03, 0.15, _fur.x) + uLayer * furLen);

        // faint silky breeze on the tips
        float phase = position.x * 14.0 + position.y * 17.0 + position.z * 11.0;
        transformed.x += sin(uTime * 2.1 + phase) * 0.0016 * uLayer * uLayer * _fur.x;
        // long hair trails behind quick moves (set from Peanut's own velocity)
        transformed += uFurSway * (uLayer * uLayer * furLen * 6.0);

        transformed = applyHamsterDeform(transformed);
        `
      );

    shader.fragmentShader =
      /* glsl */ `
      uniform float uLayer;
      uniform float uFurDensity;
      varying vec3 vObjPos;
      varying vec4 vFur;
      varying vec3 vStrandT;
      float furAlpha;
      float furRnd;

      vec3 hash33(vec3 p) {
        p = fract(p * vec3(0.1031, 0.1030, 0.0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.xxy + p.yxx) * p.zyx);
      }
      ` + shader.fragmentShader;

    const outputChunk = shader.fragmentShader.includes('#include <opaque_fragment>')
      ? '#include <opaque_fragment>'
      : '#include <output_fragment>';

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        if (vFur.x < 0.06) discard;

        // Tapered strands: thick at the root, a fine point at each strand's own tip height.
        // Two interleaved, rotated lattices so no grid ever shows through the coat.
        vec3 sp = vec3(dot(vObjPos, vec3(0.80, 0.36, -0.48)), dot(vObjPos, vec3(-0.28, 0.93, 0.23)), dot(vObjPos, vec3(0.53, -0.05, 0.85))) * uFurDensity;
        sp += 0.9 * sin(sp.yzx * 0.37);
        // tufts: neighbouring strands share length and tone
        float clump = mix(hash33(floor(sp * 0.13 + 0.5)).x, hash33(floor(sp * 0.31)).y, 0.5);
        float fw = fwidth(sp.x) + fwidth(sp.y) + fwidth(sp.z);
        fw = fw * 0.4 + 1e-4;
        furAlpha = 0.0;
        furRnd = 0.5;
        float meanCov = 0.0;
        for (int k = 0; k < 2; k++) {
          vec3 q = sp + float(k) * vec3(0.5, 0.5, 0.5);
          vec3 cell = floor(q) + float(k) * 17.0;
          vec3 rnd = hash33(cell);
          // most hairs are undercoat; a few long guard hairs give the wispy silhouette
          float strandLen = (0.30 + 0.70 * rnd.y * rnd.y) * (0.72 + 0.28 * clump) * mix(1.5, 1.0, smoothstep(0.2, 0.7, vFur.x));
          float taper = 1.0 - uLayer / strandLen;
          if (taper > 0.0) {
            float radius = mix(0.12, 0.62, pow(taper, 0.7));
            float d = length(fract(q) - (0.5 + 0.40 * (rnd - 0.5)));
            float a = smoothstep(radius + fw * 0.6, radius - fw * 0.6, d);
            if (a > furAlpha) { furAlpha = a; furRnd = rnd.z; }
            meanCov += radius * radius * 1.6;
          }
        }
        // far away strands are sub-pixel: fade to their average coverage instead of sparkling
        float far = smoothstep(0.35, 1.1, fw);
        furAlpha = mix(furAlpha, clamp(meanCov, 0.0, 1.0), far);
        // solid strands: keep a pixel when its coverage beats a noise value fixed to the coat
        if (furAlpha < 0.08 + 0.84 * hash33(floor(sp * 3.7) + uLayer * 23.0).y) discard;
        furAlpha = 1.0;

        // grey-beige undercoat at the root, full coat colour toward the tip
        float grow = smoothstep(0.0, 0.65, uLayer);
        float deep = smoothstep(0.08, 0.6, vFur.x); // short velvet has no dark depth to show
        vec3 rootCol = diffuseColor.rgb * mix(vec3(1.0), vec3(0.88, 0.86, 0.84), deep);
        diffuseColor.rgb = mix(rootCol, diffuseColor.rgb, grow);
        diffuseColor.rgb *= (0.90 + 0.20 * furRnd) * (0.94 + 0.10 * clump);
        diffuseColor.rgb *= mix(0.62, 1.0, vFur.w);
        `
      )
      .replace(
        outputChunk,
        /* glsl */ `
        // strands shade each other near the root and open up to the light at the tip
        outgoingLight *= mix(mix(1.0, 0.90, smoothstep(0.08, 0.6, vFur.x)), 1.0, uLayer);

        vec3 furV = normalize(vViewPosition);
        vec3 furT = normalize(vStrandT);
        float furFres = pow(1.0 - clamp(dot(normalize(vNormal), furV), 0.0, 1.0), 3.0);
        vec3 furTint = diffuseColor.rgb * 0.6;
        #if NUM_DIR_LIGHTS > 0
          // silky strand highlight (Kajiya-Kay) from the key light
          vec3 furL = directionalLights[0].direction;
          vec3 furH = normalize(furL + furV);
          float tdh = dot(furT, furH);
          float furSpec = pow(max(1.0 - tdh * tdh, 0.0), 30.0);
          float furLit = clamp(dot(normalize(vNormal), furL) * 0.6 + 0.4, 0.0, 1.0);
          outgoingLight += furTint * directionalLights[0].color * furSpec * furLit * uLayer * 0.09;
        #endif
        // soft back-lit halo on the outline
        outgoingLight += furTint * furFres * uLayer * 0.32;

        gl_FragColor = vec4(outgoingLight, furAlpha);
        `
      );
  };

  return mat;
}

/**
 * GPU shell fur sharing the body's vertex buffers (no extra vertex memory).
 * Triangles with no fur at all (eyes, nose pad, paw pads) are left out of the shells.
 */
export function createFurCoat(bodyMesh, options = {}) {
  const layers = options.count ?? SHELL_COUNT;
  const furGroup = new THREE.Group();
  furGroup.name = 'HamsterSilkyFurShells';

  // options.shellGeometry: the light "FurBase" surface baked by the build script (5x fewer
  // triangles than the body). Falls back to the body geometry for other models.
  const src = ensureFurAttribute(options.shellGeometry ?? bodyMesh.geometry);
  const shellGeo = new THREE.BufferGeometry();
  for (const name of Object.keys(src.attributes)) shellGeo.setAttribute(name, src.attributes[name]);
  if (src.index) {
    const fur = src.getAttribute('_fur');
    const idx = src.index.array;
    const kept = new Uint32Array(idx.length);
    let n = 0;
    const th = fur.normalized ? 8 : 0.03;
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i], b = idx[i + 1], c = idx[i + 2];
      if (fur.array[a * 4] > th || fur.array[b * 4] > th || fur.array[c * 4] > th) {
        kept[n++] = a; kept[n++] = b; kept[n++] = c;
      }
    }
    shellGeo.setIndex(new THREE.BufferAttribute(kept.subarray(0, n), 1));
  }
  shellGeo.boundingBox = src.boundingBox;
  shellGeo.boundingSphere = src.boundingSphere;

  const shellTris = shellGeo.index
    ? Math.floor(shellGeo.index.count / 3)
    : Math.floor(shellGeo.attributes.position.count / 3);

  for (let i = 1; i <= layers; i++) {
    const layerNorm = i / layers;
    const shell = new THREE.Mesh(shellGeo, createFurShellMaterial(layerNorm, options.uniforms ?? animUniforms));
    shell.name = `FurShell_${i}`;
    shell.renderOrder = layers - i + 1; // outermost first: inner strands get depth-rejected
    shell.castShadow = false;
    shell.receiveShadow = options.receiveShadow ?? true;
    shell.raycast = () => {}; // clicks hit the body, no need to test every shell
    furGroup.add(shell);
  }
  bodyMesh.renderOrder = layers + 2; // skin last: almost entirely hidden behind the coat

  // whichever mesh casts the shadow (light FurBase if given, else the body) deforms with the coat
  const caster = options.shadowCaster ?? bodyMesh;
  caster.customDepthMaterial = createDeformDepthMaterial(options.uniforms ?? animUniforms);

  /** quality 1 = every shell, 0.5 = every other shell, <0.5 = every third shell (counted from outer). */
  furGroup.setQuality = (q) => {
    const stepN = q >= 0.99 ? 1 : q >= 0.5 ? 2 : 3;
    const n = furGroup.children.length;
    furGroup.children.forEach((s, i) => { s.visible = (n - 1 - i) % stepN === 0; });
  };

  // Compatibility metadata for showcase.html HUD
  furGroup.count = layers;
  furGroup.shellTriangles = shellTris;
  if (options.onProgress) {
    queueMicrotask(() => options.onProgress(layers * shellTris));
  }

  return furGroup;
}

/* ---------- CPU mirror of applyHamsterDeform, so whiskers stay rooted in the skin ---------- */
const _smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function rotateHeadVec(v, yaw, pitch, tilt, w) {
  const cp = Math.cos(pitch * w), sp = Math.sin(pitch * w);
  const cy = Math.cos(yaw * w), sy = Math.sin(yaw * w);
  const ct = Math.cos(tilt * w), st = Math.sin(tilt * w);
  let x = v.x, y = v.y * cp - v.z * sp, z = v.y * sp + v.z * cp;
  const x2 = x * cy + z * sy, z2 = -x * sy + z * cy;
  x = x2; z = z2;
  const x3 = x * ct - y * st, y3 = x * st + y * ct;
  return v.set(x3, y3, z);
}

/** CPU copy of the head / body part of applyHamsterDeform (what a whisker root goes through). */
export function deformPoint(p, s) {
  const U = animUniforms;
  const g = furUniforms.uGround.value;
  const noseW = _smooth(0.76, 0.94, p.z) * _smooth(-0.1, 0.22, p.y);
  p.y += s.noseSniff * 0.016 * noseW;
  p.z += s.noseSniff * 0.010 * noseW;

  const ax = Math.abs(p.x);
  const cheekW = _smooth(0.32, 0.58, p.z) * _smooth(0.84, 0.62, p.z)
    * _smooth(0.24, -0.05, p.y) * _smooth(-0.35, -0.10, p.y) * _smooth(0.10, 0.24, ax);
  p.x += Math.sign(p.x) * (s.cheekPuff * 0.09 + s.chew * 0.018) * cheekW;
  p.y -= s.chew * 0.012 * cheekW;

  const w = _smooth(0.14, 0.52, p.z);
  if (w > 0.001) {
    p.sub(NECK_PIVOT);
    rotateHeadVec(p, s.yaw, s.pitch, s.tilt, w);
    p.add(NECK_PIVOT);
  }

  const planted = _smooth(g, g + 0.16, p.y);
  p.x += U.uSpineWave.value * Math.sin(U.uSpinePhase.value) * 0.010 * planted * _smooth(0.35, -0.55, p.z);
  const ta = U.uTurn.value * p.z * 0.22;
  const tx = p.x * Math.cos(ta) + p.z * Math.sin(ta), tz = -p.x * Math.sin(ta) + p.z * Math.cos(ta);
  p.x = tx; p.z = tz;

  p.z *= 1 + U.uStretch.value * 0.10;
  p.y = g + (p.y - g) * (1 - U.uStretch.value * 0.12);

  const sa = U.uShake.value * 0.20 * Math.sin(U.uTime.value * 42 + p.z * 4.5) * planted;
  const sx = p.x, sy = p.y + 0.10;
  p.x = sx * Math.cos(sa) - sy * Math.sin(sa);
  p.y = sx * Math.sin(sa) + sy * Math.cos(sa) - 0.10;

  const ra = -U.uRear.value * _smooth(-0.45, 0.30, p.z);
  if (Math.abs(ra) > 0.0005) {
    const hy = 0.27, hz = -0.25;
    const qy = p.y - hy, qz = p.z - hz;
    p.y = hy + qy * Math.cos(ra) - qz * Math.sin(ra);
    p.z = hz + qy * Math.sin(ra) + qz * Math.cos(ra);
  }
  return p;
}

const _axisX = new THREE.Vector3(1, 0, 0);
const _axisY = new THREE.Vector3(0, 1, 0);
const _axisZ = new THREE.Vector3(0, 0, 1);
const _qPitch = new THREE.Quaternion();
const _qYaw = new THREE.Quaternion();
const _qTilt = new THREE.Quaternion();
const _qHead = new THREE.Quaternion();
const _qBody = new THREE.Quaternion();
const _qRear = new THREE.Quaternion();
const _tmpPos = new THREE.Vector3();
const _noseOffset = new THREE.Vector3();
const _deformState = { noseSniff: 0, cheekPuff: 0, chew: 0, yaw: 0, pitch: 0, tilt: 0 };

function rotateAroundNeckInPlace(basePos, yaw, pitch, tilt, out) {
  out.copy(basePos).sub(NECK_PIVOT);
  out.applyAxisAngle(_axisX, pitch);
  out.applyAxisAngle(_axisY, yaw);
  out.applyAxisAngle(_axisZ, tilt);
  return out.add(NECK_PIVOT);
}

function ensureRigParts(rig) {
  if (!rig) return null;
  if (rig.__normalized) return rig;
  if (rig.userData && rig.userData.__peanutRig) return rig.userData.__peanutRig;

  if (rig.isObject3D) {
    const whiskers = [];
    rig.traverse((obj) => {
      if (obj.name && obj.name.startsWith('Whisker_')) whiskers.push(obj);
    });
    const normalized = {
      eyeL: rig.getObjectByName('Eye_L') || null,
      eyeR: rig.getObjectByName('Eye_R') || null,
      eyelidL: rig.getObjectByName('Eyelid_L') || null,
      eyelidR: rig.getObjectByName('Eyelid_R') || null,
      noseTip: rig.getObjectByName('Nose_Tip') || null,
      nostrilL: rig.getObjectByName('Nostril_L') || null,
      nostrilR: rig.getObjectByName('Nostril_R') || null,
      lipL: rig.getObjectByName('Lip_L') || null,
      lipR: rig.getObjectByName('Lip_R') || null,
      lowerLip: rig.getObjectByName('Lower_Lip') || null,
      whiskers,
      __normalized: true,
    };
    const cacheBase = (obj) => {
      if (!obj) return null;
      if (!obj.userData.__basePos) obj.userData.__basePos = obj.position.clone();
      if (!obj.userData.__baseQuat) obj.userData.__baseQuat = obj.quaternion.clone();
      if (!obj.userData.__baseScale) obj.userData.__baseScale = obj.scale.clone();
      return obj;
    };
    [normalized.eyeL, normalized.eyeR, normalized.eyelidL, normalized.eyelidR, normalized.noseTip,
      normalized.nostrilL, normalized.nostrilR, normalized.lipL, normalized.lipR, normalized.lowerLip,
      ...whiskers].forEach(cacheBase);
    rig.userData.__peanutRig = normalized; // traverse once, not every frame
    return normalized;
  }

  return rig;
}

export function updateFacialParts(rig, animState = {}) {
  const r = ensureRigParts(rig);
  if (!r) return;

  const yaw = animState.yaw ?? animState.headYaw ?? 0;
  const pitch = animState.pitch ?? animState.headPitch ?? 0;
  const tilt = animState.tilt ?? animState.headTilt ?? 0;
  const blink = animState.blink ?? 0;
  const noseSniff = animState.noseSniff ?? 0;
  const cheekPuff = animState.cheekPuff ?? 0;
  const chew = animState.chew ?? 0;
  const time = animState.time ?? 0;

  _qPitch.setFromAxisAngle(_axisX, pitch);
  _qYaw.setFromAxisAngle(_axisY, yaw);
  _qTilt.setFromAxisAngle(_axisZ, tilt);
  _qHead.copy(_qTilt).multiply(_qYaw).multiply(_qPitch);

  const syncPart = (obj, extraOffset = null) => {
    if (!obj) return;
    const basePos = obj.userData.__basePos || (obj.userData.__basePos = obj.position.clone());
    const baseQuat = obj.userData.__baseQuat || (obj.userData.__baseQuat = obj.quaternion.clone());
    rotateAroundNeckInPlace(basePos, yaw, pitch, tilt, _tmpPos);
    if (extraOffset) _tmpPos.add(extraOffset);
    obj.position.copy(_tmpPos);
    obj.quaternion.copy(_qHead).multiply(baseQuat);
  };

  // Separate eye / lid / nose meshes are only present in older or custom rigs.
  const eyeScaleY = THREE.MathUtils.lerp(1.0, 0.08, blink);
  for (const eye of [r.eyeL, r.eyeR]) {
    if (!eye) continue;
    syncPart(eye);
    eye.scale.y = (eye.userData.__baseScale?.y ?? 1) * eyeScaleY;
  }
  const lidScaleY = THREE.MathUtils.lerp(0.25, 1.0, blink);
  for (const lid of [r.eyelidL, r.eyelidR]) {
    if (!lid) continue;
    lid.visible = blink > 0.05;
    syncPart(lid);
    lid.scale.y = (lid.userData.__baseScale?.y ?? 1) * lidScaleY;
  }
  if (r.noseTip) {
    _noseOffset.set(0, noseSniff * 0.016, noseSniff * 0.010);
    syncPart(r.noseTip, _noseOffset);
  }
  for (const mp of [r.nostrilL, r.nostrilR, r.lipL, r.lipR, r.lowerLip]) {
    if (!mp) continue;
    const isLower = mp === r.lowerLip;
    _noseOffset.set(0, noseSniff * 0.012 - (isLower ? Math.abs(chew) * 0.012 : 0), noseSniff * 0.008);
    syncPart(mp, _noseOffset);
  }

  // Whiskers: root follows the exact skin deformation, then a little twitch about the root.
  _deformState.noseSniff = noseSniff;
  _deformState.cheekPuff = cheekPuff;
  _deformState.chew = chew;
  _deformState.yaw = yaw;
  _deformState.pitch = pitch;
  _deformState.tilt = tilt;

  const whiskers = r.whiskers || [];
  for (let i = 0; i < whiskers.length; i++) {
    const w = whiskers[i].mesh || whiskers[i];
    const basePos = w.userData.__basePos || (w.userData.__basePos = w.position.clone());
    const baseQuat = w.userData.__baseQuat || (w.userData.__baseQuat = w.quaternion.clone());
    const side = basePos.x >= 0 ? 1 : -1;
    const twitch = Math.sin(time * 24 + i * 1.1) * noseSniff * 0.05 + chew * 0.03
      + Math.sin(time * 1.7 + i * 2.3) * 0.012;

    deformPoint(_tmpPos.copy(basePos), _deformState);
    w.position.copy(_tmpPos);
    // body bend + rear-up on top of the head turn (same order as the shader)
    _qBody.setFromAxisAngle(_axisY, animUniforms.uTurn.value * basePos.z * 0.22);
    _qRear.setFromAxisAngle(_axisX, -animUniforms.uRear.value * _smooth(-0.45, 0.30, basePos.z));
    w.quaternion.copy(_qRear).multiply(_qBody).multiply(_qHead).multiply(baseQuat);
    w.rotateZ(side * twitch);
    w.rotateY(side * (cheekPuff * 0.10 + twitch * 0.6));
  }
}
