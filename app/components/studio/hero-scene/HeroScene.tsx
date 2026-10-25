"use client";

import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  Color,
  DirectionalLight,
  Fog,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createConnectorGeometry } from "./connectorGeometry";
import {
  atmosphere,
  camera as cameraConfig,
  desktopLayout,
  lighting,
  materials as materialConfig,
  mobileLayout,
  mobileQuery,
  motion,
  quality,
  type ConnectorFinish,
  type ConnectorKind,
  type SceneLayout,
} from "./sceneConfig";

export type HeroSceneStatus = "poster" | "loading" | "ready" | "failed";

type HeroSceneProps = {
  className?: string;
  paused: boolean;
  onStatus: (status: HeroSceneStatus) => void;
};

type Form = {
  mesh: Mesh;
  baseRotation: [number, number, number];
  baseY: number;
  phase: number;
};

export function HeroScene({ className, paused, onStatus }: HeroSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onStatusRef = useRef(onStatus);
  const pausedRef = useRef(paused);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    onStatusRef.current = onStatus;
  }, [onStatus]);

  useEffect(() => {
    pausedRef.current = paused;
    syncRef.current();
  }, [paused]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let failed = false;
    const report = (status: HeroSceneStatus) => {
      if (!disposed) onStatusRef.current(status);
    };
    report("loading");

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      report("failed");
      return;
    }

    const mobile = window.matchMedia(mobileQuery);
    const maxPixelRatio = mobile.matches
      ? quality.maxPixelRatioMobile
      : quality.maxPixelRatioDesktop;
    let pixelRatio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);

    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = lighting.exposure;
    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.heroCanvas = "";
    container.appendChild(canvas);

    const scene = new Scene();
    scene.fog = new Fog(atmosphere.color, atmosphere.near, atmosphere.far);
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    scene.environment = environment;
    scene.environmentIntensity = lighting.environmentIntensity;

    for (const light of [lighting.key, lighting.fill, lighting.rim]) {
      const directional = new DirectionalLight(light.color, light.intensity);
      directional.position.set(...light.position);
      scene.add(directional);
    }

    const geometries = new Map<ConnectorKind, BufferGeometry>();
    const finishes = new Map<ConnectorFinish, MeshPhysicalMaterial>();
    const geometryFor = (kind: ConnectorKind) => {
      if (!geometries.has(kind)) geometries.set(kind, createConnectorGeometry(kind));
      return geometries.get(kind)!;
    };
    const materialFor = (finish: ConnectorFinish) => {
      if (!finishes.has(finish)) {
        const { color, ...surface } = materialConfig[finish];
        finishes.set(finish, new MeshPhysicalMaterial({ color: new Color(color), ...surface }));
      }
      return finishes.get(finish)!;
    };

    const view = new PerspectiveCamera(cameraConfig.fov, 1, cameraConfig.near, cameraConfig.far);
    const group = new Group();
    scene.add(group);
    let forms: Form[] = [];
    let layout: SceneLayout = desktopLayout;

    const applyLayout = () => {
      layout = mobile.matches ? mobileLayout : desktopLayout;
      group.clear();
      forms = layout.forms.map((placement, index) => {
        const mesh = new Mesh(geometryFor(placement.kind), materialFor(placement.finish));
        mesh.position.set(...placement.position);
        mesh.rotation.set(...placement.rotation);
        mesh.scale.setScalar(placement.scale);
        group.add(mesh);
        return {
          mesh,
          baseRotation: placement.rotation,
          baseY: placement.position[1],
          phase: index * 1.37,
        };
      });
    };
    applyLayout();

    // Pointer targets are normalised to the stage (-0.5…0.5) and damped.
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let time = 0;

    const pose = () => {
      const [cx, cy, cz] = layout.camera.position;
      const [tx, ty, tz] = layout.camera.target;
      const yaw = pointer.x * 2 * motion.maxYaw;
      const pitch = pointer.y * 2 * motion.maxPitch;
      const distance = Math.hypot(cx - tx, cy - ty, cz - tz);
      view.position.set(
        tx + Math.sin(yaw) * distance + pointer.x * motion.parallax,
        ty + Math.sin(pitch) * distance - pointer.y * motion.parallax,
        tz + Math.cos(yaw) * Math.cos(pitch) * distance,
      );
      view.lookAt(tx, ty, tz);
      for (const form of forms) {
        const drift = motion.driftAmplitude * Math.sin(time * motion.driftFrequency * Math.PI * 2 + form.phase);
        const [rx, ry, rz] = form.baseRotation;
        form.mesh.rotation.set(rx + drift * 0.6, ry + drift, rz + drift * 0.35);
        form.mesh.position.y =
          form.baseY + motion.bobAmplitude * Math.sin(time * motion.bobFrequency * Math.PI * 2 + form.phase);
      }
    };

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      view.aspect = width / height;
      view.updateProjectionMatrix();
    };

    const render = () => {
      pose();
      renderer.render(scene, view);
    };

    let frame = 0;
    let last = 0;
    let inView = true;
    let ready = false;
    let warmup = 0;
    const samples: number[] = [];

    const stopLoop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const fail = () => {
      if (failed) return;
      failed = true;
      stopLoop();
      report("failed");
    };

    const assessQuality = (delta: number) => {
      warmup += delta;
      if (warmup < quality.warmupSeconds) return;
      samples.push(delta * 1000);
      if (samples.length < quality.sampleFrames) return;
      const median = [...samples].sort((a, b) => a - b)[samples.length >> 1];
      samples.length = 0;
      if (median <= quality.degradeAboveMs) return;
      if (pixelRatio > quality.minPixelRatio) {
        pixelRatio = Math.max(quality.minPixelRatio, pixelRatio - quality.step);
        renderer.setPixelRatio(pixelRatio);
        resize();
        warmup = quality.warmupSeconds - 0.5;
      } else if (median > quality.abandonAboveMs) {
        fail();
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min((now - (last || now)) / 1000, 0.1);
      last = now;
      time += delta;
      const response = 1 - Math.exp(-delta / motion.damping);
      pointer.x += (pointer.targetX - pointer.x) * response;
      pointer.y += (pointer.targetY - pointer.y) * response;
      render();
      assessQuality(delta);
    };

    const shouldRun = () =>
      ready && !failed && inView && !pausedRef.current && document.visibilityState === "visible";

    const sync = () => {
      if (disposed) return;
      if (shouldRun()) {
        if (!frame) {
          last = 0;
          frame = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };
    syncRef.current = sync;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || pausedRef.current) return;
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      const inside = Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5;
      pointer.targetX = inside ? x : 0;
      pointer.targetY = inside ? y : 0;
    };
    const onPointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!frame && ready) render();
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    visibilityObserver.observe(container);

    const onLayoutChange = () => {
      applyLayout();
      if (!frame && ready) render();
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      fail();
    };

    mobile.addEventListener("change", onLayoutChange);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("webglcontextlost", onContextLost);

    // Compile before the first visible frame so the reveal never stutters.
    resize();
    try {
      renderer.compile(scene, view);
      render();
    } catch {
      fail();
    }
    const firstFrame = requestAnimationFrame(() => {
      if (disposed || failed) return;
      ready = true;
      report("ready");
      sync();
    });

    return () => {
      // A remounted scene starts from the poster, not a stale ready state.
      if (!failed) onStatusRef.current("poster");
      disposed = true;
      syncRef.current = () => {};
      cancelAnimationFrame(firstFrame);
      stopLoop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      mobile.removeEventListener("change", onLayoutChange);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      geometries.forEach((geometry) => geometry.dispose());
      finishes.forEach((material) => material.dispose());
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return <div ref={containerRef} className={className} data-hero-scene />;
}
