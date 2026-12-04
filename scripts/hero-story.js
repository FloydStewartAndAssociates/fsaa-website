import {
  AmbientLight, Box3, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const hero = document.querySelector('.hero');
const emblem = hero.querySelector('.hero-tie-logo');
const stage = hero.querySelector('.hero-emblem-stage');
const about = document.querySelector('.about-skyward');
const desktopMotion = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

function mountScene(shapes) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: true, antialias: true, powerPreference: 'low-power',
  });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  camera.position.z = 8;

  const geometry = new ExtrudeGeometry(shapes, {
    depth: 13, bevelEnabled: true, bevelSize: 1.8, bevelThickness: 1.6,
    bevelSegments: 2, curveSegments: 8,
  });
  const face = new MeshStandardMaterial({
    color: '#db369e', emissive: '#970b65', emissiveIntensity: 0.16,
    roughness: 0.37, metalness: 0.2,
  });
  const edge = new MeshStandardMaterial({ color: '#781952', roughness: 0.31, metalness: 0.47 });
  const mark = new Mesh(geometry, [face, edge]);
  mark.scale.y = -1;
  new Box3().setFromObject(mark).getCenter(mark.position).multiplyScalar(-1);
  const model = new Group();
  model.add(mark);
  model.scale.setScalar(1 / 350);
  scene.add(model, new AmbientLight('#fce7fa', 1.65));

  const key = new DirectionalLight('#ffe4f7', 2);
  key.position.set(-2, 3, 4);
  const rim = new DirectionalLight('#ff78cf', 2.8);
  rim.position.set(3, -1, 2);
  scene.add(key, rim);

  const motion = { turn: 0, lift: 0, highlight: 0, lightPosition: 51, towerLight: 0 };
  let available = true;
  function render() {
    if (!available) return;
    model.rotation.set(-0.07 - motion.lift * 0.16, -0.11 + motion.turn, -0.025);
    model.position.y = motion.lift * 0.085;
    key.position.x = -2 + motion.turn * 5;
    rim.intensity = 2.8 + motion.highlight * 1.1;
    hero.style.setProperty('--story-light', motion.highlight);
    hero.style.setProperty('--story-light-x', `${motion.lightPosition}%`);
    about.style.setProperty('--story-light', motion.towerLight);
    renderer.render(scene, camera);
  }

  function resize() {
    const { width, height } = emblem.getBoundingClientRect();
    if (!width || !height || !available) return;
    const canvasWidth = Math.ceil(width * 1.55);
    const canvasHeight = Math.ceil(height * 1.95);
    renderer.setSize(canvasWidth, canvasHeight);
    camera.left = -canvasWidth / width / 2;
    camera.right = -camera.left;
    camera.top = canvasHeight / width / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    render();
  }

  function showFallback() {
    available = false;
    hero.classList.remove('has-3d-emblem');
    hero.style.removeProperty('--story-light');
    hero.style.removeProperty('--story-light-x');
    about.style.removeProperty('--story-light');
  }

  canvas.addEventListener('webglcontextlost', showFallback);
  stage.append(canvas);
  resize();
  hero.classList.add('has-3d-emblem');
  const size = new ResizeObserver(resize);
  size.observe(emblem);

  const story = gsap.timeline({
    onUpdate: render,
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 28%', scrub: 0.35 },
  });
  story.to(motion, { turn: 0.82, lift: 1, highlight: 0.82, lightPosition: 65, duration: 0.6, ease: 'power2.inOut' })
    .to(motion, { towerLight: 0.8, duration: 0.29, ease: 'sine.out' }, 0.39)
    .to(motion, { turn: 0, lift: 0, highlight: 0, duration: 0.4, ease: 'power2.out' }, 0.6)
    .to(motion, { towerLight: 0, duration: 0.32, ease: 'sine.inOut' }, 0.68);

  return () => {
    story.scrollTrigger?.kill();
    story.kill();
    size.disconnect();
    canvas.removeEventListener('webglcontextlost', showFallback);
    showFallback();
    canvas.remove();
    geometry.dispose();
    face.dispose();
    edge.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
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

  chapter(about)
    .fromTo('.about-visual, .about-tower-tip', { scale: 1.12, transformOrigin: '100% 92%' }, { scale: 1 }, 0)
    .fromTo('.about-copy > *', { y: distance, opacity: 0.4 }, { y: 0, opacity: 1, stagger: 0.16 }, 0.15);

  chapter('.capabilities', 'center 52%')
    .fromTo('.capabilities', { '--capability-rule': 0 }, { '--capability-rule': 1 }, 0)
    .fromTo('.capabilities > div', { y: distance * 0.55, opacity: 0.45 }, { y: 0, opacity: 1, stagger: 0.18 }, 0.12);

  chapter('#brands')
    .fromTo('#brands .about-heading > *', { y: distance, opacity: 0.4 }, { y: 0, opacity: 1, stagger: 0.16 });

  chapter('.brand-carousel', 'center 56%')
    .fromTo('.brand-slide', { y: index => distance * (index % 2 ? 1.25 : 0.8) }, {
      y: 0, stagger: { each: 0.16, from: 'start' },
    })
    .fromTo('.brand-dots', { opacity: 0.55 }, { opacity: 1 }, 0.45);

  chapter('#contact')
    .fromTo('.contact-copy', { y: distance, opacity: 0.45 }, { y: 0, opacity: 1 }, 0)
    .fromTo('.contact-form', { y: distance * 0.65 }, { y: 0 }, 0.22);

  chapter('#footer', 'bottom bottom')
    .fromTo('.footer-main', { y: distance * 0.42, opacity: 0.55 }, { y: 0, opacity: 1 });
}

export function startHeroStory() {
  const media = gsap.matchMedia();
  media.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 900px)',
  }, ({ conditions }) => {
    if (conditions.motion) mountChapters(conditions.desktop);
  });

  let shapeLoad;
  media.add(desktopMotion, () => {
    let disposed = false;
    let unmount;
    shapeLoad ??= new SVGLoader().loadAsync(emblem.src)
      .then(source => source.paths.flatMap(path => path.toShapes()));
    shapeLoad.then(shapes => {
      if (!disposed && shapes.length) unmount = mountScene(shapes);
    }).catch(() => {});
    return () => {
      disposed = true;
      unmount?.();
    };
  });
}
