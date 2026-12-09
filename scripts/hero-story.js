import {
  AdditiveBlending, AmbientLight, BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, CatmullRomCurve3, DirectionalLight, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera,
  PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const hero = document.querySelector('.hero');
const stage = hero.querySelector('.executive-stage');
const photo = hero.querySelector('.executive-photo');
const about = document.querySelector('.about-skyward');

function mountSuit() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return;

  const aspect = photo.naturalWidth / photo.naturalHeight;
  const geometry = new PlaneGeometry(aspect, 1, 128, 80);
  const vertices = geometry.attributes.position;
  const point = (x, y, depth) => new Vector3((x - .5) * aspect, .5 - y, depth);
  function depthAt(x, y) {
    const torso = .19 * Math.exp(-((x - .72) ** 2 / .075 + (y - .55) ** 2 / .5));
    const lapelDepth = .045 * Math.exp(-((x - (.96 - .30 * y)) ** 2 / .0015));
    const tie = .048 * Math.exp(-((x - (.72 - .10 * y)) ** 2 / .0011));
    return torso + lapelDepth + tie;
  }
  for (let i = 0; i < vertices.count; i++) {
    vertices.setZ(i, depthAt(vertices.getX(i) / aspect + .5, .5 - vertices.getY(i)));
  }
  geometry.computeVertexNormals();

  const source = document.createElement('canvas');
  source.width = photo.naturalWidth;
  source.height = photo.naturalHeight;
  source.getContext('2d').drawImage(photo, 0, 0);
  const fabric = new CanvasTexture(source);
  fabric.colorSpace = SRGBColorSpace;
  const material = new MeshStandardMaterial({
    map: fabric, emissiveMap: fabric, emissive: '#ffffff', emissiveIntensity: .44, roughness: .9,
  });
  const suit = new Group();
  suit.add(new Mesh(geometry, material));

  const onFabric = (x, y, lift = .026) => point(x, y, depthAt(x, y) + lift);
  // Trace the outer fold in the 900 × 506 reference of the suit photo.
  // The points sit a few pixels inside the transition from fabric to shadow.
  const lapel = new CatmullRomCurve3([
    [626, 506], [638, 485], [660, 455], [680, 425], [699, 395],
    [717, 365], [736, 335], [758, 305], [781, 275], [807, 245],
    [831, 215], [858, 185], [879, 160], [898, 138],
  ].map(([x, y]) => onFabric(x / 900, y / 506, .003)));
  const seam = new Mesh(new TubeGeometry(lapel, 96, .00135, 8, false),
    new MeshBasicMaterial({ color: '#ff91d2' }));
  const glow = new Mesh(new TubeGeometry(lapel, 96, .0045, 8, false),
    new MeshBasicMaterial({
      color: '#ff238d', transparent: true, opacity: .45, blending: AdditiveBlending, depthWrite: false,
    }));
  const halo = new Mesh(new TubeGeometry(lapel, 96, .010, 8, false),
    new MeshBasicMaterial({
      color: '#ff1682', transparent: true, opacity: .075, blending: AdditiveBlending, depthWrite: false,
    }));

  for (const mesh of [seam, glow, halo]) {
    const vertices = mesh.geometry.attributes.position;
    for (let ring = 0; ring <= 96; ring++) {
      const t = ring / 96;
      const center = lapel.getPointAt(t);
      const taper = Math.min(1, t * 7, (1 - t) * 12);
      for (let side = 0; side <= 8; side++) {
        const i = ring * 9 + side;
        vertices.setXYZ(i,
          center.x + (vertices.getX(i) - center.x) * taper,
          center.y + (vertices.getY(i) - center.y) * taper,
          center.z + (vertices.getZ(i) - center.z) * taper);
      }
    }
  }

  const pin = new Group();
  pin.position.copy(onFabric(.809, .388, .012));
  pin.rotation.z = -.73;
  pin.scale.setScalar(.92);

  // Build a closed kite cut with a raised table, girdle and pointed pavilion.
  const girdle = [
    [0, .04], [-.009, .025], [-.016, .006], [-.009, -.02],
    [0, -.04], [.009, -.02], [.016, .006], [.009, .025],
  ];
  const crown = girdle.map(([x, y]) => [x * .47, y * .55, .021]);
  const positions = [];
  const colors = [];
  const colorsByFacet = ['#b82862', '#cf477c', '#741034', '#961344',
    '#5e102c', '#ad2458', '#d9588b', '#a31b4d'].map(value => new Color(value));
  const tableColor = new Color('#971843');
  function facet(a, b, c, color) {
    positions.push(...a, ...b, ...c);
    for (let vertex = 0; vertex < 3; vertex++) colors.push(color.r, color.g, color.b);
  }
  girdle.forEach(([x, y], i) => {
    const next = (i + 1) % girdle.length;
    const edge = [x, y, .008];
    const nextEdge = [...girdle[next], .008];
    const color = colorsByFacet[i];
    facet(crown[i], edge, nextEdge, color);
    facet(crown[i], nextEdge, crown[next], colorsByFacet[next]);
    facet([0, 0, .021], crown[i], crown[next], tableColor);
    facet([0, 0, -.007], nextEdge, edge, color);
  });
  const pinShape = new BufferGeometry();
  pinShape.setAttribute('position', new Float32BufferAttribute(positions, 3));
  pinShape.setAttribute('color', new Float32BufferAttribute(colors, 3));
  pinShape.computeVertexNormals();
  const ignition = { value: 0 };
  const crystal = new Mesh(pinShape, new ShaderMaterial({
    vertexColors: true,
    uniforms: { ignition },
    vertexShader: `
      varying vec3 facetColor;
      varying vec3 viewNormal;
      varying vec3 surface;
      void main() {
        facetColor = color;
        viewNormal = normalMatrix * normal;
        surface = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float ignition;
      varying vec3 facetColor;
      varying vec3 viewNormal;
      varying vec3 surface;
      void main() {
        vec3 normal = normalize(viewNormal);
        vec3 reflection = reflect(vec3(0.0, 0.0, -1.0), normal);
        float grazing = pow(1.0 - max(normal.z, 0.0), 2.0);
        float softbox = pow(max(dot(reflection, normalize(vec3(-.67, .26, .72))), 0.0), 15.0);
        float rim = pow(max(dot(reflection, normalize(vec3(.76, -.36, .54))), 0.0), 22.0);
        float stripe = abs(surface.y + surface.x * .65 - reflection.x * .018 - .004);
        float glint = exp(-stripe * stripe * 42000.0) * (.30 + .70 * softbox);
        vec3 body = facetColor * (.45 + .45 * smoothstep(-.04, .04, surface.y));
        vec3 light = body + vec3(1.0, .74, .87) * (.65 * softbox + .8 * glint)
          + vec3(.8, .09, .34) * (.6 * rim + .14 * grazing);
        light += vec3(1.0, .36, .64) * ignition * (.28 + softbox + glint);
        gl_FragColor = vec4(light, 1.0);
        #include <colorspace_fragment>
      }
    `,
  }));
  const contactShadow = new Mesh(new PlaneGeometry(.052, .103), new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 texCoord;
      void main() {
        texCoord = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 texCoord;
      void main() {
        vec2 p = (texCoord - .5) * 2.0;
        float opacity = .72 * pow(max(1.0 - dot(p, p), 0.0), 2.0);
        gl_FragColor = vec4(.04, .005, .02, opacity);
      }
    `,
  }));
  contactShadow.position.set(.002, -.007, -.007);
  pin.add(contactShadow, crystal);
  const sweep = { value: 0 };
  for (const mesh of [seam, glow, halo]) {
    mesh.material.defines = { USE_UV: '' };
    mesh.material.onBeforeCompile = shader => {
      shader.uniforms.sweep = sweep;
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'uniform float sweep;\nvoid main() {')
        .replace('#include <color_fragment>', `
          #include <color_fragment>
          float distanceToLight = abs(vUv.x - sweep);
          float shimmer = exp(-distanceToLight * distanceToLight * 140.0);
          diffuseColor.rgb = mix(diffuseColor.rgb * .71, vec3(1.0, .87, .97), shimmer * .92);
        `);
    };
  }
  suit.add(halo, glow, seam, pin);

  const scene = new Scene();
  const camera = new OrthographicCamera(-aspect / 2, aspect / 2, .5, -.5, .1, 10);
  camera.position.z = 3;
  const key = new DirectionalLight('#fff1f8', 1.45);
  key.position.set(-1, 2, 3);
  const rim = new DirectionalLight('#ff76c8', .52);
  rim.position.set(2, 0, 2);
  scene.add(suit, key, rim, new AmbientLight('#fff2fa', .7));

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  canvas.hidden = true;
  stage.append(canvas);
  let available = true;
  const motion = { x: 0, y: 0, scroll: 0, opening: 0 };

  function render() {
    if (!available) return;
    suit.rotation.set(motion.y * .025, motion.x * .075 + motion.scroll * .055, 0);
    camera.zoom = 1.015 + motion.opening * .022 + Math.abs(motion.x) * .02;
    camera.updateProjectionMatrix();
    rim.intensity = .52 + motion.scroll * .4;
    renderer.render(scene, camera);
  }

  const position = gsap.to(motion, { x: 0, y: 0, duration: .48, paused: true, onUpdate: render });
  const move = event => {
    const bounds = hero.getBoundingClientRect();
    position.resetTo('x', (event.clientX - bounds.left) / bounds.width * 2 - 1);
    position.resetTo('y', (event.clientY - bounds.top) / bounds.height * 2 - 1);
  };
  const reset = () => { position.resetTo('x', 0); position.resetTo('y', 0); };
  const resize = new ResizeObserver(() => {
    const aspect = stage.clientWidth / stage.clientHeight;
    if (!Number.isFinite(aspect) || !aspect) return;
    camera.left = -.5 * aspect;
    camera.right = .5 * aspect;
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    render();
    if (available) {
      const pixel = new Uint8Array(4);
      context.readPixels(Math.floor(canvas.width * .83), Math.floor(canvas.height * .55), 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
      canvas.hidden = pixel[3] === 0 || pixel[0] < 12;
      stage.classList.toggle('executive-stage-ready', !canvas.hidden);
    }
  });
  const shimmer = gsap.fromTo(sweep, { value: -.26 }, {
    value: 1.26, duration: 2.6, repeat: -1, ease: 'none', paused: true, onUpdate: render,
  });
  const visibility = new IntersectionObserver(([entry]) => {
    shimmer.paused(!available || !entry.isIntersecting);
  });
  visibility.observe(hero);
  const opening = gsap.to(motion, { opening: 1, duration: 1.35, paused: true, ease: 'power2.out', onUpdate: render });
  const intro = document.getElementById('site-intro');
  const ignitionSequence = gsap.timeline({ paused: true, onUpdate: render })
    .fromTo(ignition, { value: 0 }, { value: 1.15, duration: .34 }, .75)
    .to(ignition, { value: 0, duration: .68, ease: 'power2.out' });
  const stopIgnition = () => {
    ignitionSequence.pause(0);
    render();
  };
  const playReveal = () => {
    shimmer.progress(0);
    ignitionSequence.restart();
  };
  intro.addEventListener('close', stopIgnition);
  intro.addEventListener('lapel-reveal', playReveal);
  if (intro.open) playReveal();
  else opening.restart();
  const scroll = gsap.to(motion, {
    scroll: 1, onUpdate: render,
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: .35 },
  });
  const fallback = () => { available = false; shimmer.pause(); canvas.hidden = true; stage.classList.remove('executive-stage-ready'); };

  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerleave', reset);
  canvas.addEventListener('webglcontextlost', fallback);
  resize.observe(stage);

  return () => {
    visibility.disconnect();
    shimmer.kill();
    resize.disconnect();
    position.kill();
    opening.kill();
    ignitionSequence.kill();
    intro.removeEventListener('close', stopIgnition);
    intro.removeEventListener('lapel-reveal', playReveal);
    stage.classList.remove('executive-stage-ready');
    scroll.scrollTrigger?.kill();
    scroll.kill();
    hero.removeEventListener('pointermove', move);
    hero.removeEventListener('pointerleave', reset);
    canvas.removeEventListener('webglcontextlost', fallback);
    canvas.remove();
    suit.traverse(node => {
      if (node.isMesh) { node.geometry.dispose(); node.material.dispose(); }
    });
    fabric.dispose();
    renderer.dispose();
  };
}

function mountChapters(desktop) {
  const distance = desktop ? 58 : 22;

  function chapter(trigger, end = 'top 35%') {
    return gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger, start: 'top 92%', end, scrub: 0.28 },
    });
  }

  if (desktop) {
    const glass = about.querySelectorAll('.about-glass > span');
    chapter(about, 'top 30%')
      .fromTo(glass, {
        x: index => 32 + index * 27,
        y: index => 14 + index * 11,
        z: index => 30 + index * 40,
        rotationY: index => -9 - index * 5,
      }, {
        x: 0, y: 0, z: 0, rotationY: 0, stagger: .09, duration: .8,
      }, 0)
      .fromTo(glass, { opacity: .82 }, { opacity: 0, stagger: .09, duration: .32 }, .6);
  }

  chapter('.capabilities', 'center 52%')
    .fromTo('.capabilities', { '--capability-rule': 0 }, { '--capability-rule': 1 });

  chapter('#brands')
    .fromTo('#brands .about-heading > *', { y: distance, opacity: 0.4 }, { y: 0, opacity: 1, stagger: 0.16 });

  chapter('.brand-carousel', 'center 56%')
    .fromTo('.brand-track', { y: distance * .65 }, { y: 0 })
    .fromTo('.brand-dots', { opacity: 0.55 }, { opacity: 1 }, 0.45);

  chapter('#contact')
    .fromTo('.contact-copy', { y: distance * .4 }, { y: 0 }, 0)
    .fromTo('.contact-form', { y: distance * .32 }, { y: 0 }, 0.22);

  chapter('#footer', 'bottom bottom')
    .fromTo('.footer-main', { y: distance * .2 }, { y: 0 });
}

export function startHeroStory() {
  const media = gsap.matchMedia();
  media.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 900px)',
  }, ({ conditions }) => {
    if (conditions.motion) mountChapters(conditions.desktop);
  });

  media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
    let active = true;
    let unmount;
    photo.decode().then(() => {
      if (active) unmount = mountSuit();
    }).catch(() => {});
    return () => {
      active = false;
      unmount?.();
    };
  });
}
