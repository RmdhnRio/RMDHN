import * as THREE from 'three';

export type ScreenMode = 'heart' | 'eyes' | 'rmdhn' | 'loading' | 'wave';

export interface ConsoleAssembly {
  root: THREE.Group;
  caretKeyGroup: THREE.Group;
  hitTargetGroup: THREE.Group;
  screenCanvas: HTMLCanvasElement;
  screenCtx: CanvasRenderingContext2D;
  screenTexture: THREE.CanvasTexture;
  orbitalNodes: THREE.InstancedMesh;
  orbitalBasePositions: Float32Array;
  materials: {
    chassis: THREE.MeshStandardMaterial;
    rearShell: THREE.MeshStandardMaterial;
    innerBezel: THREE.MeshStandardMaterial;
    plinth: THREE.MeshStandardMaterial;
    seam: THREE.MeshStandardMaterial;
    keycap: THREE.MeshStandardMaterial;
    led: THREE.MeshStandardMaterial;
    screenGlass: THREE.MeshPhysicalMaterial;
    orbitNode: THREE.MeshStandardMaterial;
    shadowMat: THREE.MeshBasicMaterial;
  };
  explodableParts: Array<{
    object: THREE.Object3D;
    restPos: THREE.Vector3;
    explodeOffset: THREE.Vector3;
  }>;
  dispose: () => void;
}

const FRONT_TILT_RAD = -0.19; // ~11° ergonomic backward tilt matching 3-view reference

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createRoundedRectPath(width: number, height: number, radius: number, offsetY = 0): THREE.Path {
  const p = new THREE.Path();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);
  p.moveTo(-hw + r, -hh + offsetY);
  p.lineTo(hw - r, -hh + offsetY);
  p.quadraticCurveTo(hw, -hh + offsetY, hw, -hh + r + offsetY);
  p.lineTo(hw, hh - r + offsetY);
  p.quadraticCurveTo(hw, hh + offsetY, hw - r, hh + offsetY);
  p.lineTo(-hw + r, hh + offsetY);
  p.quadraticCurveTo(-hw, hh + offsetY, -hw, hh - r + offsetY);
  p.lineTo(-hw, -hh + r + offsetY);
  p.quadraticCurveTo(-hw, -hh + offsetY, -hw + r, -hh + offsetY);
  return p;
}

function createCaretKeyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18191C';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 134);
  grad.addColorStop(0, 'rgba(255,255,255,0.08)');
  grad.addColorStop(1, 'rgba(0,0,0,0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#F7F5EF';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(82, 162);
  ctx.lineTo(128, 86);
  ctx.lineTo(174, 162);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createRearIoDecalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  ctx.strokeStyle = 'rgba(72, 72, 70, 0.72)';
  ctx.fillStyle = 'rgba(72, 72, 70, 0.72)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Left icon: small switch/battery glyph above power rocker
  ctx.strokeRect(102, 52, 34, 22);
  ctx.fillRect(136, 58, 5, 10);

  // Right icon: subtle USB/data port glyph above barrel port
  const ux = 374;
  const uy = 63;
  ctx.beginPath();
  ctx.moveTo(ux - 22, uy);
  ctx.lineTo(ux + 20, uy);
  ctx.moveTo(ux - 8, uy);
  ctx.lineTo(ux + 2, uy - 10);
  ctx.lineTo(ux + 11, uy - 10);
  ctx.moveTo(ux - 2, uy);
  ctx.lineTo(ux + 7, uy + 10);
  ctx.lineTo(ux + 15, uy + 10);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ux - 24, uy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ux + 13, uy - 10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(ux + 13, uy + 7, 6, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 22, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 16, 18, 0.44)');
  grad.addColorStop(0.55, 'rgba(15, 16, 18, 0.16)');
  grad.addColorStop(1, 'rgba(15, 16, 18, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Pixel Heart bitmap matching attached reference image_bb71fa30.png
const HEART_BITMAP = [
  '  ###   ###  ',
  ' ##### ##### ',
  '#############',
  '#############',
  '#############',
  ' ########### ',
  '  #########  ',
  '   #######   ',
  '    #####    ',
  '     ###     ',
  '      #      ',
];

export function drawConsoleScreen(
  ctx: CanvasRenderingContext2D,
  mode: ScreenMode,
  isDark: boolean,
  time: number,
  pointerX: number,
  pointerY: number,
  scrollVelocity: number,
  explicitProgress?: number
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  const bg = isDark ? '#0D1312' : '#DDE1DF';
  const gridColor = isDark ? 'rgba(52, 245, 181, 0.085)' : 'rgba(20, 22, 22, 0.07)';
  const ink = isDark ? '#34F5B5' : '#1E2024';
  const inkMuted = isDark ? 'rgba(52, 245, 181, 0.54)' : 'rgba(30, 32, 36, 0.48)';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Fine LCD grid matching reference image_bb71fa30.png
  const cell = 20;
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= w; x += cell) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 0; y <= h; y += cell) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Soft curved glass inner shading vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.28, w / 2, h / 2, w * 0.62);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, isDark ? 'rgba(0,0,0,0.45)' : 'rgba(18,22,24,0.16)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  if (mode === 'heart') {
    // Crisp Pixel Heart with gentle living beat & subtle highlight pixel
    const pulse = 1 + Math.sin(time * 2.6) * 0.035;
    const px = 17 * pulse;
    const rows = HEART_BITMAP.length;
    const cols = HEART_BITMAP[0].length;
    const totalW = cols * px;
    const totalH = rows * px;
    const ox = (w - totalW) / 2 + THREE.MathUtils.clamp(pointerX, -1, 1) * 14;
    const oy = (h - totalH) / 2 + THREE.MathUtils.clamp(pointerY, -1, 1) * 10;

    ctx.fillStyle = ink;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (HEART_BITMAP[r][c] === '#') {
          ctx.fillRect(ox + c * px, oy + r * px, px + 0.5, px + 0.5);
        }
      }
    }

    // Specular pixel glint on upper-left lobe matching reference image!
    ctx.fillStyle = isDark ? '#D5FFF0' : '#EAECEB';
    ctx.fillRect(ox + 2 * px, oy + 2 * px, px * 0.9, px * 0.9);
    ctx.fillRect(ox + 3 * px, oy + 1 * px, px * 0.9, px * 0.9);
  } else if (mode === 'eyes') {
    const blinkCycle = time % 3.8;
    const isBlinking = blinkCycle > 3.62;
    const lookX = THREE.MathUtils.clamp(pointerX, -1, 1) * 34;
    const lookY = THREE.MathUtils.clamp(pointerY, -1, 1) * 20;

    const eyeW = 54;
    const eyeH = isBlinking ? 14 : 114;
    const gap = 58;
    const cx = w / 2 + lookX;
    const cy = h / 2 + lookY + (isBlinking ? 42 : 0);

    ctx.fillStyle = ink;
    ctx.fillRect(cx - gap / 2 - eyeW, cy - eyeH / 2, eyeW, eyeH);
    ctx.fillRect(cx + gap / 2, cy - eyeH / 2, eyeW, eyeH);

    if (!isBlinking && isDark) {
      ctx.fillStyle = '#B8FFE5';
      ctx.fillRect(cx - gap / 2 - eyeW + 8, cy - eyeH / 2 + 10, 12, 16);
      ctx.fillRect(cx + gap / 2 + 8, cy - eyeH / 2 + 10, 12, 16);
    }

    ctx.fillStyle = inkMuted;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('RMDHN · INTERACTIVE', w / 2, h - 28);
  } else if (mode === 'rmdhn') {
    ctx.fillStyle = ink;
    ctx.font = '700 102px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RMDHN', w / 2, h / 2 - 6);

    ctx.fillStyle = inkMuted;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText('SPATIAL CONSOLE · UNIT 01', w / 2, h / 2 + 76);
  } else if (mode === 'loading') {
    const pct = explicitProgress !== undefined ? THREE.MathUtils.clamp(explicitProgress, 0, 1) : (time * 0.28) % 1;
    const blocks = 18;
    const activeBlocks = Math.max(1, Math.round(pct * blocks));

    ctx.fillStyle = ink;
    ctx.font = '700 58px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const leftX = 72;
    ctx.fillText('LOADING...', leftX, h / 2 - 36);

    const barX = leftX;
    const barY = h / 2 + 16;
    const barW = w - leftX * 2;
    const barH = 34;

    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(barX, barY, barW, barH);

    const pad = 6;
    const segGap = 4;
    const segW = (barW - pad * 2 - segGap * (blocks - 1)) / blocks;
    for (let i = 0; i < activeBlocks; i++) {
      ctx.fillStyle = i === activeBlocks - 1 && isDark ? '#38BDF8' : ink;
      ctx.fillRect(barX + pad + i * (segW + segGap), barY + pad, segW, barH - pad * 2);
    }

    ctx.fillStyle = inkMuted;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.round(pct * 100)}% · INITIALIZING`, leftX, barY + 62);
  } else {
    const glyphs = ['·', ':', '+', '^', '*', '░', '▒', '█'];
    const cols = 16;
    const rows = 8;
    const padX = 48;
    const padY = 48;
    const stepX = (w - padX * 2) / (cols - 1);
    const stepY = (h - padY * 2) / (rows - 1);
    const velBoost = Math.min(Math.abs(scrollVelocity) * 0.06, 1.8);

    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wave =
          Math.sin(c * 0.55 + time * (2.2 + velBoost) + pointerX * 2.5) *
          Math.cos(r * 0.65 - time * 1.4 + pointerY * 2.0);
        const norm = (wave + 1) * 0.5;
        const idx = Math.min(glyphs.length - 1, Math.floor(norm * glyphs.length));
        ctx.fillStyle = norm > 0.66 ? ink : inkMuted;
        ctx.fillText(glyphs[idx], padX + c * stepX, padY + r * stepY);
      }
    }
  }
}

export function buildConsoleModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  options?: { showOrbitNodes?: boolean; initialMode?: ScreenMode }
): ConsoleAssembly {
  const showOrbitNodes = options?.showOrbitNodes ?? true;
  const initialMode = options?.initialMode ?? 'heart';

  const root = new THREE.Group();
  const hitTargetGroup = new THREE.Group();
  root.add(hitTargetGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];
  const extraMaterials: THREE.Material[] = [];
  const explodableParts: ConsoleAssembly['explodableParts'] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  // Tactile industrial matte bone-white resin & recessed anodized accents
  const materials = {
    chassis: new THREE.MeshStandardMaterial({
      color: 0xeae7e0,
      roughness: 0.54,
      metalness: 0.04,
    }),
    rearShell: new THREE.MeshStandardMaterial({
      color: 0xe3e0d8,
      roughness: 0.64,
      metalness: 0.04,
    }),
    innerBezel: new THREE.MeshStandardMaterial({
      color: 0xc2c0b9,
      roughness: 0.82,
      metalness: 0.06,
    }),
    plinth: new THREE.MeshStandardMaterial({
      color: 0xd9d6ce,
      roughness: 0.66,
      metalness: 0.06,
    }),
    seam: new THREE.MeshStandardMaterial({
      color: 0xb0aea8,
      roughness: 0.9,
      metalness: 0.05,
    }),
    keycap: new THREE.MeshStandardMaterial({
      color: 0x202226,
      roughness: 0.36,
      metalness: 0.14,
    }),
    led: new THREE.MeshStandardMaterial({
      color: 0x00c48c,
      emissive: 0x00e5a0,
      emissiveIntensity: 1.25,
      roughness: 0.24,
      metalness: 0.12,
    }),
    screenGlass: new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.07,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: isSoftwareGl ? 0.13 : 0.17,
      depthWrite: false,
    }),
    orbitNode: new THREE.MeshStandardMaterial({
      color: 0x00b884,
      emissive: 0x008a60,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.45,
    }),
    shadowMat: new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  };
  textures.push(materials.shadowMat.map!);

  const registerPart = (object: THREE.Object3D, explodeOffset: THREE.Vector3) => {
    explodableParts.push({
      object,
      restPos: object.position.clone(),
      explodeOffset,
    });
  };

  // 1. Grounded Contact Shadow Plane (bottom-center pivot at y = 0)
  const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.3, 4.3)), materials.shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.004;
  root.add(shadowPlane);

  // 2. Sculpted Recessed Lower Base Pedestal (exact side profile chin undercut!)
  const baseShape = createRoundedRectShape(1.94, 1.56, 0.24);
  const baseGeo = trackGeo(
    new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 5,
    })
  );
  baseGeo.rotateX(Math.PI / 2);
  const plinthMesh = new THREE.Mesh(baseGeo, materials.plinth);
  plinthMesh.position.set(0, 0.38, -0.14);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  hitTargetGroup.add(plinthMesh);
  registerPart(plinthMesh, new THREE.Vector3(0, -0.45, 0));

  // 3. Sculpted Rear Sloped CRT Shell (exact 3-view side & rear dome silhouette!)
  // Profile in local 2D (x -> world +Z, y -> world +Y) then rotated so X spans console width
  const rearProfile = new THREE.Shape();
  // Bottom rear flush to y = 0.08 (bevel adds 0.08 -> rests at y = 0)
  rearProfile.moveTo(-0.88, 0.08);
  rearProfile.lineTo(0.42, 0.08);  // recessed bottom front
  rearProfile.quadraticCurveTo(0.50, 0.08, 0.54, 0.28);
  rearProfile.quadraticCurveTo(0.60, 0.42, 0.72, 0.44); // front chin step join
  rearProfile.lineTo(0.36, 2.26); // slanted seam line matching ~11° front lean
  rearProfile.lineTo(-0.34, 2.12); // gently downward-sloping top roof
  rearProfile.quadraticCurveTo(-0.84, 2.02, -0.92, 1.44); // generous soft rear-top curve
  rearProfile.lineTo(-1.01, 0.26); // gently flared rear wall
  rearProfile.quadraticCurveTo(-1.02, 0.08, -0.88, 0.08);

  const rearGeo = trackGeo(
    new THREE.ExtrudeGeometry(rearProfile, {
      depth: 1.88,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.14,
      bevelSegments: 8,
    })
  );
  rearGeo.translate(0, 0, -0.94);
  rearGeo.rotateY(Math.PI / 2); // maps profile +X to world -Z; flip next so profile +X is world +Z
  rearGeo.scale(1, 1, -1);
  // Flip triangle winding after negative Z scale by recomputing normals via rotateY(Math.PI) instead
  // Cleaner: undo scale and use rotateY(-Math.PI / 2) so profile +X maps directly to world +Z!
  rearGeo.scale(1, 1, -1);
  rearGeo.rotateY(Math.PI);

  const rearGroup = new THREE.Group();
  const rearMesh = new THREE.Mesh(rearGeo, materials.rearShell);
  rearMesh.castShadow = true;
  rearMesh.receiveShadow = true;
  rearGroup.add(rearMesh);

  // 4. Five Horizontal Ventilation Louvers on BOTH Left and Right Lower Flanks (exact match!)
  const ventGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.036, 0.52));
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const vent = new THREE.Mesh(ventGeo, materials.keycap);
      vent.position.set(side * 1.095, 0.24 + i * 0.086, -0.44);
      rearGroup.add(vent);
    }
  }

  // 5. Rear Recessed I/O Bay (exact match to Rear 3/4 view in image_bb71fa30.png!)
  // Outer recessed bay lip at bottom back
  const ioRecessMat = new THREE.MeshStandardMaterial({
    color: 0xc9c6be,
    roughness: 0.78,
    metalness: 0.08,
  });
  extraMaterials.push(ioRecessMat);

  const ioBayFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.18, 0.28, 0.08)),
    ioRecessMat
  );
  ioBayFrame.position.set(0, 0.22, -1.11);
  rearGroup.add(ioBayFrame);

  // Black rectangular power toggle switch (left side of rear view -> +X when looking from behind, -X in rear 3/4 left)
  const powerSwitchSocket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 0.16, 0.06)),
    materials.innerBezel
  );
  powerSwitchSocket.position.set(0.36, 0.21, -1.135);
  rearGroup.add(powerSwitchSocket);

  const powerSwitch = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.12, 0.12)),
    materials.keycap
  );
  powerSwitch.position.set(0.36, 0.21, -1.16);
  rearGroup.add(powerSwitch);

  // Circular DC / USB power port (right side of rear view)
  const portCollar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.18, 0.06)),
    materials.keycap
  );
  portCollar.position.set(-0.36, 0.21, -1.135);
  rearGroup.add(portCollar);

  const portBarrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.08, 18)),
    materials.seam
  );
  portBarrel.rotation.x = Math.PI / 2;
  portBarrel.position.set(-0.36, 0.21, -1.145);
  rearGroup.add(portBarrel);

  const portPin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 12)),
    materials.keycap
  );
  portPin.rotation.x = Math.PI / 2;
  portPin.position.set(-0.36, 0.21, -1.15);
  rearGroup.add(portPin);

  // Crisp printed rear I/O icon decals above switch and port
  const rearDecalTex = createRearIoDecalTexture(maxAnisotropy);
  textures.push(rearDecalTex);
  const rearDecalMat = new THREE.MeshBasicMaterial({
    map: rearDecalTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  extraMaterials.push(rearDecalMat);

  const rearDecalPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(1.18, 0.28)),
    rearDecalMat
  );
  rearDecalPlane.rotation.y = Math.PI;
  rearDecalPlane.position.set(0, 0.45, -1.125);
  rearGroup.add(rearDecalPlane);

  hitTargetGroup.add(rearGroup);
  registerPart(rearGroup, new THREE.Vector3(0, 0.08, -0.68));

  // 6. Tilted Front Faceplate Assembly (~11° backward lean matching side profile!)
  const frontAssembly = new THREE.Group();
  frontAssembly.position.set(0, 1.38, 0.56);
  frontAssembly.rotation.x = FRONT_TILT_RAD;

  // Crisp subtle seam groove plate between rear body and front faceplate
  const seamShape = createRoundedRectShape(2.14, 1.98, 0.25);
  const seamGeo = trackGeo(
    new THREE.ExtrudeGeometry(seamShape, {
      depth: 0.04,
      bevelEnabled: false,
    })
  );
  const seamMesh = new THREE.Mesh(seamGeo, materials.seam);
  seamMesh.position.set(0, 0, -0.05);
  frontAssembly.add(seamMesh);

  // Sculpted Front Faceplate with Recessed Display Cutout
  const faceShape = createRoundedRectShape(2.08, 1.94, 0.24);
  const screenHole = createRoundedRectPath(1.56, 1.12, 0.14, 0.27);
  faceShape.holes.push(screenHole);

  const faceGeo = trackGeo(
    new THREE.ExtrudeGeometry(faceShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.08,
      bevelSegments: 7,
    })
  );
  const faceMesh = new THREE.Mesh(faceGeo, materials.chassis);
  faceMesh.castShadow = true;
  faceMesh.receiveShadow = true;
  frontAssembly.add(faceMesh);

  // Inner display bezel lining (recessed shadow wall)
  const innerBezelShape = createRoundedRectShape(1.66, 1.22, 0.16);
  const innerHole = createRoundedRectPath(1.54, 1.1, 0.12, 0);
  innerBezelShape.holes.push(innerHole);
  const innerBezelGeo = trackGeo(
    new THREE.ExtrudeGeometry(innerBezelShape, {
      depth: 0.18,
      bevelEnabled: false,
    })
  );
  const innerBezelMesh = new THREE.Mesh(innerBezelGeo, materials.innerBezel);
  innerBezelMesh.position.set(0, 0.27, 0.0);
  frontAssembly.add(innerBezelMesh);

  // Bottom-right Indicator LED & Ring
  const ledRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.048, 0.013, 12, 24)),
    materials.innerBezel
  );
  ledRing.position.set(0.28, -0.62, 0.285);
  frontAssembly.add(ledRing);

  const ledDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.04, 18, 18)),
    materials.led
  );
  ledDome.position.set(0.28, -0.62, 0.28);
  frontAssembly.add(ledDome);

  // Bottom-right Mini Slot Cavity
  const slotBorder = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.4, 0.095, 0.036)),
    materials.innerBezel
  );
  slotBorder.position.set(0.64, -0.62, 0.28);
  frontAssembly.add(slotBorder);

  const slotCavity = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.34, 0.044, 0.052)),
    materials.keycap
  );
  slotCavity.position.set(0.64, -0.62, 0.286);
  frontAssembly.add(slotCavity);

  // Keycap Socket at Bottom-Left
  const keySocket = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.46, 0.045)),
    materials.innerBezel
  );
  keySocket.position.set(-0.56, -0.58, 0.275);
  frontAssembly.add(keySocket);

  // 7. Live Curved/Inset LCD Display Module (child of tilted frontAssembly!)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 368;
  const screenCtx = screenCanvas.getContext('2d')!;
  drawConsoleScreen(screenCtx, initialMode, false, 0, 0, 0, 0);

  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = maxAnisotropy;
  textures.push(screenTexture);

  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTexture,
    emissiveIntensity: 0.26,
    roughness: 0.42,
    metalness: 0.02,
  });
  extraMaterials.push(screenMat);

  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 0.27, 0.07);

  const screenBacking = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.6, 1.16, 0.07)),
    materials.keycap
  );
  screenBacking.position.z = -0.045;
  screenGroup.add(screenBacking);

  // Gently bulged CRT curved display geometry (subtle authentic curvature!)
  const screenPlaneGeo = trackGeo(new THREE.PlaneGeometry(1.54, 1.1, 16, 12));
  const posAttr = screenPlaneGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const sx = posAttr.getX(i) / 0.77;
    const sy = posAttr.getY(i) / 0.55;
    const bulge = Math.max(0, 1 - (sx * sx * 0.45 + sy * sy * 0.45)) * 0.055;
    posAttr.setZ(i, bulge);
  }
  screenPlaneGeo.computeVertexNormals();

  const screenPlane = new THREE.Mesh(screenPlaneGeo, screenMat);
  screenPlane.position.z = 0.005;
  screenGroup.add(screenPlane);

  frontAssembly.add(screenGroup);
  registerPart(screenGroup, new THREE.Vector3(0, 0.05, 0.42));

  // 8. Curved Specular Glass Screen Cover
  const glassGeo = trackGeo(screenPlaneGeo.clone());
  const glassMesh = new THREE.Mesh(glassGeo, materials.screenGlass);
  glassMesh.position.set(0, 0.27, 0.125);
  glassMesh.renderOrder = 2;
  frontAssembly.add(glassMesh);
  registerPart(glassMesh, new THREE.Vector3(0, 0.08, 0.76));

  // 9. Signature Interactive Black Tactile ^ Keycap (Mounted flush to tilted front!)
  const caretKeyGroup = new THREE.Group();
  caretKeyGroup.position.set(-0.56, -0.58, 0.27);

  const keyShape = createRoundedRectShape(0.35, 0.35, 0.075);
  const keyBodyGeo = trackGeo(
    new THREE.ExtrudeGeometry(keyShape, {
      depth: 0.105,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.022,
      bevelSegments: 4,
    })
  );
  const keyBody = new THREE.Mesh(keyBodyGeo, materials.keycap);
  keyBody.castShadow = true;
  keyBody.userData.interactive = 'caretKey';
  caretKeyGroup.add(keyBody);

  const caretTex = createCaretKeyTexture(maxAnisotropy);
  textures.push(caretTex);
  const keyTopMat = new THREE.MeshStandardMaterial({
    map: caretTex,
    roughness: 0.34,
    metalness: 0.12,
  });
  extraMaterials.push(keyTopMat);

  const keyTopPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.31, 0.31)),
    keyTopMat
  );
  keyTopPlane.position.z = 0.133;
  keyTopPlane.userData.interactive = 'caretKey';
  caretKeyGroup.add(keyTopPlane);

  frontAssembly.add(caretKeyGroup);
  registerPart(caretKeyGroup, new THREE.Vector3(-0.24, -0.1, 0.62));

  hitTargetGroup.add(frontAssembly);
  registerPart(frontAssembly, new THREE.Vector3(0, 0.06, 0.52));

  // 10. Orbital Instanced Spatial Nodes (48 micro-voxels around the console)
  const nodeCount = 48;
  const nodeGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.05, 0.05));
  const orbitalNodes = new THREE.InstancedMesh(nodeGeo, materials.orbitNode, nodeCount);
  const orbitalBasePositions = new Float32Array(nodeCount * 3);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < nodeCount; i++) {
    const angle = (i / nodeCount) * Math.PI * 2;
    const radius = 2.05 + (i % 3) * 0.24;
    const y = 0.95 + Math.sin(angle * 3) * 0.42 + ((i % 4) - 1.5) * 0.12;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    orbitalBasePositions[i * 3] = x;
    orbitalBasePositions[i * 3 + 1] = y;
    orbitalBasePositions[i * 3 + 2] = z;

    dummy.position.set(x, y, z);
    const scale = 0.7 + ((i * 17) % 10) * 0.045;
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    orbitalNodes.setMatrixAt(i, dummy.matrix);
  }
  orbitalNodes.instanceMatrix.needsUpdate = true;
  orbitalNodes.computeBoundingSphere();
  orbitalNodes.frustumCulled = false;
  orbitalNodes.visible = showOrbitNodes;
  root.add(orbitalNodes);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    textures.forEach((t) => t.dispose());
    extraMaterials.forEach((m) => m.dispose());
    Object.values(materials).forEach((m) => m.dispose());
  };

  return {
    root,
    caretKeyGroup,
    hitTargetGroup,
    screenCanvas,
    screenCtx,
    screenTexture,
    orbitalNodes,
    orbitalBasePositions,
    materials,
    explodableParts,
    dispose,
  };
}
