(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('barber-3d-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
  camera.position.set(0, 0, 12);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  /* ========================================================================
     Studio + Iridescent Molten Lighting
     ======================================================================== */
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(5, 8, 7);
  scene.add(keyLight);

  const rimSage = new THREE.PointLight(0xa0e0ab, 3.2, 24);
  rimSage.position.set(-6, 4, 4);
  scene.add(rimSage);

  const rimAmber = new THREE.PointLight(0xffac2e, 3.6, 26);
  rimAmber.position.set(5, -2, 5);
  scene.add(rimAmber);

  const rimOxblood = new THREE.PointLight(0xa52d25, 3.4, 24);
  rimOxblood.position.set(0, -6, 3);
  scene.add(rimOxblood);

  /* Shared Materials */
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xeaeaea,
    metalness: 0.94,
    roughness: 0.14
  });

  const darkChromeMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    metalness: 0.85,
    roughness: 0.28
  });

  const obsidianBodyMat = new THREE.MeshStandardMaterial({
    color: 0x0d0d0d,
    metalness: 0.35,
    roughness: 0.42
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xffac2e,
    metalness: 0.92,
    roughness: 0.2
  });

  /* ========================================================================
     1. 3D Clipper (Máquina de cortar cabello)
     ======================================================================== */
  const createClipper = () => {
    const group = new THREE.Group();

    // Ergonomic tapered body silhouette
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-0.42, -1.35);
    bodyShape.quadraticCurveTo(-0.56, -0.35, -0.52, 0.75);
    bodyShape.quadraticCurveTo(-0.50, 1.15, -0.56, 1.32);
    bodyShape.lineTo(0.56, 1.32);
    bodyShape.quadraticCurveTo(0.50, 1.15, 0.52, 0.75);
    bodyShape.quadraticCurveTo(0.56, -0.35, 0.42, -1.35);
    bodyShape.quadraticCurveTo(0, -1.48, -0.42, -1.35);

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 5
    });
    bodyGeo.center();
    const body = new THREE.Mesh(bodyGeo, obsidianBodyMat);
    group.add(body);

    // Brushed chrome faceplate strip
    const plateGeo = new THREE.BoxGeometry(0.46, 1.75, 0.08);
    const plate = new THREE.Mesh(plateGeo, chromeMat);
    plate.position.set(0, -0.1, 0.34);
    group.add(plate);

    // Metallic power toggle switch
    const switchGeo = new THREE.BoxGeometry(0.16, 0.28, 0.14);
    const powerSwitch = new THREE.Mesh(switchGeo, brassMat);
    powerSwitch.position.set(-0.58, 0.28, 0.08);
    group.add(powerSwitch);

    // Taper lever on the right side
    const leverPivot = new THREE.Group();
    leverPivot.position.set(0.62, 0.85, 0);
    const leverArm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.12), brassMat);
    leverArm.position.set(0.04, -0.22, 0);
    leverArm.rotation.z = 0.18;
    const leverKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 16), chromeMat);
    leverKnob.rotation.z = Math.PI / 2;
    leverPivot.add(leverArm, leverKnob);
    group.add(leverPivot);

    // Stationary wide chrome base blade
    const baseBlade = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.42, 0.14), chromeMat);
    baseBlade.position.set(0, 1.48, 0.18);
    group.add(baseBlade);

    // Precision teeth on stationary blade
    for (let i = -6; i <= 6; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.08), chromeMat);
      tooth.position.set(i * 0.1, 1.74, 0.2);
      group.add(tooth);
    }

    // Oscillating upper cutting blade (animated)
    const movingBladeGroup = new THREE.Group();
    movingBladeGroup.position.set(0, 1.56, 0.28);
    const upperBladeBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.07), darkChromeMat);
    movingBladeGroup.add(upperBladeBar);
    for (let i = -5; i <= 5; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.06), chromeMat);
      tooth.position.set(i * 0.105, 0.15, 0);
      movingBladeGroup.add(tooth);
    }
    group.add(movingBladeGroup);

    // Hanging loop ring at base
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 12, 28), chromeMat);
    loop.position.set(0, -1.62, 0);
    group.add(loop);

    return { group, movingBladeGroup, leverPivot };
  };

  /* ========================================================================
     2. 3D Barber Scissors (Tijeras articuladas)
     ======================================================================== */
  const createScissors = () => {
    const root = new THREE.Group();

    const makeBladeHalf = (mirrorSign, withTang) => {
      const half = new THREE.Group();

      // Tapered razor-sharp blade
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0);
      bladeShape.lineTo(0.12 * mirrorSign, 0);
      bladeShape.quadraticCurveTo(0.09 * mirrorSign, 1.1, 0.015 * mirrorSign, 2.05);
      bladeShape.lineTo(0, 2.08);
      bladeShape.closePath();

      const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 3
      });
      bladeGeo.translate(0, 0, -0.025);
      const bladeMesh = new THREE.Mesh(bladeGeo, chromeMat);
      half.add(bladeMesh);

      // Shank connecting pivot to finger ring
      const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.05, 14), chromeMat);
      shank.position.set(0.05 * mirrorSign, -0.52, 0);
      half.add(shank);

      // Oval finger ring
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.052, 16, 36), chromeMat);
      ring.scale.set(0.84, 1.15, 1);
      ring.position.set(0.28 * mirrorSign, -1.25, 0);
      half.add(ring);

      // Classic barber pinky tang rest on one ring
      if (withTang) {
        const tang = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.015, 0.44, 10), chromeMat);
        tang.position.set(0.45 * mirrorSign, -1.68, 0);
        tang.rotation.z = -0.45 * mirrorSign;
        half.add(tang);
      }

      return half;
    };

    const halfA = makeBladeHalf(1, true);
    halfA.position.z = 0.03;

    const halfB = makeBladeHalf(-1, false);
    halfB.position.z = -0.03;

    // Central brass pivot screw
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 20), brassMat);
    screw.rotation.x = Math.PI / 2;

    root.add(halfA, halfB, screw);
    return { root, halfA, halfB };
  };

  /* ========================================================================
     3. 3D Straight Razor (Navaja de barbero)
     ======================================================================== */
  const createStraightRazor = () => {
    const group = new THREE.Group();

    // Matte obsidian handle scale
    const handleShape = new THREE.Shape();
    handleShape.moveTo(0, 0);
    handleShape.quadraticCurveTo(0.22, -0.8, 0.14, -1.9);
    handleShape.quadraticCurveTo(0.05, -2.15, -0.1, -2.0);
    handleShape.quadraticCurveTo(-0.18, -0.9, -0.08, 0);
    handleShape.closePath();

    const handleGeo = new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3
    });
    handleGeo.translate(0, 0, -0.05);
    const handle = new THREE.Mesh(handleGeo, obsidianBodyMat);
    group.add(handle);

    // Brass pivot rivet
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 16), brassMat);
    pin.rotation.x = Math.PI / 2;
    group.add(pin);

    // Open chrome razor blade
    const bladePivot = new THREE.Group();
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.04, 0);
    bladeShape.lineTo(0.06, 0);
    bladeShape.lineTo(0.26, 1.85);
    bladeShape.quadraticCurveTo(0.24, 2.02, -0.02, 1.98);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2
    });
    bladeGeo.translate(0, 0, -0.015);
    const blade = new THREE.Mesh(bladeGeo, chromeMat);
    bladePivot.add(blade);
    bladePivot.rotation.z = 0.72;
    group.add(bladePivot);

    return { group, bladePivot };
  };

  /* ========================================================================
     4. Floating Metallic Light Dust
     ======================================================================== */
  const particleCount = 70;
  const particleGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.045,
    transparent: true,
    opacity: 0.45
  });
  const dust = new THREE.Points(particleGeo, particleMat);
  scene.add(dust);

  /* Instantiate Objects */
  const clipper = createClipper();
  const scissors = createScissors();
  const razor = createStraightRazor();

  scene.add(clipper.group, scissors.root, razor.group);

  /* Responsive placement state controlled by scroll + pointer */
  const state = {
    scrollProgress: 0,
    heroOpacity: 1,
    servicesWeight: 0,
    toolsWeight: 0,
    focusedTool: 'clipper',
    focusBlendClipper: 0,
    focusBlendScissors: 0,
    focusBlendRazor: 0,
    pointerX: 0,
    pointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0
  };

  window.Palace3D = {
    setScrollState(partial) {
      Object.assign(state, partial);
    }
  };

  const lerp = (a, b, t) => a + (b - a) * t;

  const applyLayoutAndScroll = (elapsed) => {
    const isMobile = window.innerWidth < 768;
    const scaleFactor = isMobile ? 0.58 : 0.92;

    state.pointerX += (state.targetPointerX - state.pointerX) * 0.05;
    state.pointerY += (state.targetPointerY - state.pointerY) * 0.05;

    const inToolsStage = state.toolsWeight;
    state.focusBlendClipper = lerp(state.focusBlendClipper, inToolsStage * (state.focusedTool === 'clipper' ? 1 : 0), 0.08);
    state.focusBlendScissors = lerp(state.focusBlendScissors, inToolsStage * (state.focusedTool === 'scissors' ? 1 : 0), 0.08);
    state.focusBlendRazor = lerp(state.focusBlendRazor, inToolsStage * (state.focusedTool === 'razor' ? 1 : 0), 0.08);

    // Visible in Hero, Tools Stage, and Services dark bands
    const visibility = Math.min(1, Math.max(state.heroOpacity, state.toolsWeight, state.servicesWeight));
    canvas.style.opacity = String(visibility.toFixed(3));

    // Clipper placement: Hero upper-right -> centers when focused in Tools Stage
    const clipperBaseX = isMobile ? 1.5 : 3.45;
    const clipperBaseY = isMobile ? 1.85 : 0.45;
    const clipperIdleX = clipperBaseX - state.servicesWeight * (isMobile ? 0.4 : 0.8) + state.pointerX * 0.35;
    const clipperIdleY = clipperBaseY + Math.sin(elapsed * 1.1) * 0.16 - state.scrollProgress * 1.2 + state.pointerY * 0.25;

    clipper.group.position.set(
      lerp(clipperIdleX, state.pointerX * 0.5, state.focusBlendClipper),
      lerp(clipperIdleY, (isMobile ? 1.25 : 0.55) + Math.sin(elapsed * 1.4) * 0.15, state.focusBlendClipper),
      lerp(0.2, 2.2, state.focusBlendClipper)
    );
    clipper.group.rotation.set(
      0.35 + state.pointerY * 0.25 + state.scrollProgress * 1.4,
      -0.55 + Math.sin(elapsed * 0.7) * 0.25 + state.pointerX * 0.35 + state.focusBlendClipper * elapsed * 0.5,
      -0.38 + state.scrollProgress * 0.9
    );
    clipper.group.scale.setScalar((0.88 + state.focusBlendClipper * 0.38) * scaleFactor);

    if (!prefersReducedMotion) {
      clipper.movingBladeGroup.position.x = Math.sin(elapsed * 42) * 0.028;
    }

    // Scissors placement: Hero lower-left -> centers when focused
    const scisBaseX = isMobile ? -1.45 : -3.4;
    const scisBaseY = isMobile ? -1.7 : -0.35;
    const scisIdleX = scisBaseX + state.servicesWeight * 0.35 - state.pointerX * 0.3;
    const scisIdleY = scisBaseY + Math.cos(elapsed * 0.95) * 0.18 + state.scrollProgress * 0.9 - state.pointerY * 0.2;

    scissors.root.position.set(
      lerp(scisIdleX, state.pointerX * 0.45, state.focusBlendScissors),
      lerp(scisIdleY, (isMobile ? 1.2 : 0.5) + Math.cos(elapsed * 1.3) * 0.15, state.focusBlendScissors),
      lerp(0.5, 2.2, state.focusBlendScissors)
    );
    scissors.root.rotation.set(
      -0.25 + state.pointerY * 0.2,
      0.45 + Math.cos(elapsed * 0.65) * 0.22 + state.pointerX * 0.3 + state.focusBlendScissors * elapsed * 0.5,
      0.42 - state.scrollProgress * 1.6
    );
    scissors.root.scale.setScalar((0.95 + state.focusBlendScissors * 0.36) * scaleFactor);

    const snipAngle = prefersReducedMotion ? 0.22 : 0.12 + (Math.sin(elapsed * 2.1) * 0.5 + 0.5) * 0.34;
    scissors.halfA.rotation.z = -snipAngle;
    scissors.halfB.rotation.z = snipAngle;

    // Straight Razor: enters in Tools & Services, centers when focused
    const razorIdleX = (isMobile ? 1.2 : 2.9) + state.pointerX * 0.2;
    const razorIdleY = -2.2 + state.servicesWeight * 2.4 + Math.sin(elapsed * 0.85) * 0.12;
    razor.group.position.set(
      lerp(razorIdleX, state.pointerX * 0.4, state.focusBlendRazor),
      lerp(razorIdleY, (isMobile ? 1.2 : 0.45) + Math.sin(elapsed * 1.2) * 0.14, state.focusBlendRazor),
      lerp(-0.4 + state.servicesWeight * 1.1, 2.1, state.focusBlendRazor)
    );
    razor.group.rotation.set(
      0.2 + state.pointerY * 0.2,
      -0.4 + elapsed * 0.25 + state.scrollProgress * 2.2 + state.focusBlendRazor * elapsed * 0.4,
      -0.6 + state.servicesWeight * 0.45
    );
    razor.group.scale.setScalar((0.35 + Math.max(state.servicesWeight * 0.68, state.focusBlendRazor * 0.88)) * scaleFactor);
    razor.bladePivot.rotation.z = 0.45 + Math.max(state.servicesWeight, state.focusBlendRazor) * 0.75 + Math.sin(elapsed * 1.2) * 0.08;

    dust.rotation.y = elapsed * 0.04 + state.pointerX * 0.08;
    dust.rotation.x = state.pointerY * 0.06;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      state.targetPointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      state.targetPointerY = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches[0]) {
        state.targetPointerX = (e.touches[0].clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        state.targetPointerY = -(e.touches[0].clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
    },
    { passive: true }
  );

  const clock = new THREE.Clock();
  const animate = () => {
    const elapsed = clock.getElapsedTime();
    applyLayoutAndScroll(elapsed);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      requestAnimationFrame(animate);
    }
  };

  animate();
})();
