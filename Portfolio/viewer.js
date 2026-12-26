export async function initViewer(container, project) {
  const viewport = container.querySelector('.viewport');
  const fallback = container.querySelector('.fallback');
  const status = container.querySelector('.viewer-status');
  const buttons = [...container.querySelectorAll('[data-view]')];
  let renderer;
  try {
    const THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setClearColor(0xf4f6f7, 1);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 1000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.setAttribute('aria-label', project.title + ' interactive 3D view');
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd4d4d4, 2));
    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(4, 7, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 2);
    rim.position.set(-4, 3, -5);
    scene.add(rim);
    status.textContent = 'Loading 3D assembly…';
    const gltf = await new GLTFLoader().loadAsync(project.model);
    const model = gltf.scene;
    // Apply a consistent graphite finish in the viewer only. Keep the source file intact.
    const materials = new Map();
    function graphite(original) {
      if (materials.has(original)) return materials.get(original);
      const material = original.clone();
      if (material.color) material.color.set(0x59616a);
      if ('metalness' in material) material.metalness = 0.38;
      if ('roughness' in material) material.roughness = 0.46;
      materials.set(original, material);
      return material;
    }
    model.traverse(object => {
      if (!object.isMesh || !object.material) return;
      object.material = Array.isArray(object.material)
        ? object.material.map(graphite) : graphite(object.material);
    });
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const longest = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(longest) || longest <= 0) throw new Error('Empty model');
    model.position.sub(center);
    const root = new THREE.Group();
    root.add(model);
    root.scale.setScalar(5 / longest);
    if (size.y > size.x && size.y >= size.z) root.rotation.z = Math.PI / 2;
    else if (size.z > size.x && size.z > size.y) root.rotation.y = Math.PI / 2;
    scene.add(root);
    viewport.append(renderer.domElement);
    fallback.style.display = 'none';
    const views = { iso:[1,0.65,1.25], front:[1,0,0], rear:[-1,0,0], side:[0,0,1] };
    let dirty = true;
    function setView(name) {
      camera.position.copy(new THREE.Vector3(...views[name]).normalize().multiplyScalar(7.8));
      controls.target.set(0,0,0);
      controls.update();
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
      dirty = true;
    }
    buttons.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
    controls.addEventListener('start', () => buttons.forEach(b => b.setAttribute('aria-pressed','false')));
    controls.addEventListener('change', () => { dirty = true; });
    function resize() {
      const w = viewport.clientWidth, h = viewport.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.fov = camera.aspect < 1 ? 2 * Math.atan(Math.tan(38*Math.PI/360)/camera.aspect)*180/Math.PI : 38;
      camera.updateProjectionMatrix();
      renderer.setSize(w,h);
      dirty = true;
    }
    new ResizeObserver(resize).observe(viewport);
    resize();
    setView('iso');
    status.textContent = 'Interactive 3D';
    let visible = true;
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; if (visible) dirty = true; }).observe(viewport);
    function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      controls.update();
      if (dirty) { renderer.render(scene,camera); dirty = false; }
    }
    frame();
  } catch {
    renderer?.dispose();
    status.textContent = 'Image preview';
    buttons.forEach(b => { b.disabled = true; });
  }
}

