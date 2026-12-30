"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  SHATTER_PHASE_MS,
  createFracturePieces,
  hash01,
  type FracturePiece,
  type ShatterPhase,
  type ShatterRect,
} from "./wallFracture";

const CAMERA_DISTANCE = 10;
const FIELD_OF_VIEW = 32;
const VIEW_HEIGHT = 2 * CAMERA_DISTANCE * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2));
const FLASH_SECONDS = SHATTER_PHASE_MS.flash / 1000;

type LocalRect = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type ColorStop = [number, string];

type WallShatterSceneProps = {
  rect: ShatterRect;
  phase: ShatterPhase;
  label: string;
  hint: string;
  onReady?: () => void;
};

type PieceRuntime = {
  piece: FracturePiece;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material[]>;
  baseX: number;
  baseY: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  delay: number;
  duration: number;
};

type SceneData = {
  pieces: PieceRuntime[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
};

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = Math.min(Math.max((value - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

function isVisibleColor(color: string) {
  return color !== "transparent" && color !== "rgba(0, 0, 0, 0)" && color !== "rgba(0,0,0,0)";
}

function fillEllipseGradient(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  stops: ColorStop[],
) {
  if (rx <= 0 || ry <= 0) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fillPill(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = Math.min(h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  element: HTMLElement,
  text: string,
  box: LocalRect,
) {
  if (!text) return;

  const style = getComputedStyle(element);
  const fontSize = parseFloat(style.fontSize) || 16;
  const parsedLineHeight = parseFloat(style.lineHeight);
  const lineHeight = Number.isFinite(parsedLineHeight) ? parsedLineHeight : fontSize * 1.2;
  const paddingLeft = parseFloat(style.paddingLeft) || 0;
  const paddingRight = parseFloat(style.paddingRight) || 0;
  const maxWidth = Math.max(box.w - paddingLeft - paddingRight, 1);

  ctx.save();
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.fillStyle = isVisibleColor(style.color) ? style.color : "#111111";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if ("letterSpacing" in ctx && style.letterSpacing !== "normal") {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      style.letterSpacing;
  }

  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) lines.push(current);

  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;

  lines.forEach((line, index) => {
    const y = cy + (index - (lines.length - 1) / 2) * lineHeight;
    ctx.fillText(line, cx, y);
  });

  ctx.restore();
}

function createWallTexture(rect: ShatterRect, label: string, hint: string) {
  const canvas = document.createElement("canvas");
  const pixelRatio = window.devicePixelRatio || 1;
  const k = Math.min(2, Math.max(1, pixelRatio), 2048 / Math.max(rect.width, rect.height, 1));
  canvas.width = Math.max(1, Math.round(rect.width * k));
  canvas.height = Math.max(1, Math.round(rect.height * k));

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const section = document.querySelector<HTMLElement>(".wall-section:not(.wall-face)");
  const sectionBox = section?.getBoundingClientRect();
  const sectionStyle = section ? getComputedStyle(section) : null;
  const scaleX = sectionBox && sectionBox.width > 0 ? rect.width / sectionBox.width : 1;
  const scaleY = sectionBox && sectionBox.height > 0 ? rect.height / sectionBox.height : 1;

  const mapBox = (box: DOMRect): LocalRect => {
    if (!sectionBox) return { x: 0, y: 0, w: 0, h: 0 };
    return {
      x: (box.left - sectionBox.left) * scaleX,
      y: (box.top - sectionBox.top) * scaleY,
      w: box.width * scaleX,
      h: box.height * scaleY,
    };
  };

  ctx.scale(k, k);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, rect.width, rect.height);

  ctx.fillStyle = "rgba(9, 9, 11, 0.16)";
  ctx.beginPath();
  const startX = (((rect.width / 2) % 10) + 10) % 10;
  const startY = (((rect.height / 2) % 10) + 10) % 10;
  for (let y = startY; y <= rect.height; y += 10) {
    for (let x = startX; x <= rect.width; x += 10) {
      ctx.moveTo(x + 1, y);
      ctx.arc(x, y, 1, 0, Math.PI * 2);
    }
  }
  ctx.fill();

  const panel = section?.querySelector<HTMLElement>(".wall-panel");
  const panelBox = panel ? mapBox(panel.getBoundingClientRect()) : null;
  if (panelBox) {
    fillEllipseGradient(
      ctx,
      panelBox.x + panelBox.w / 2,
      panelBox.y + panelBox.h / 2,
      panelBox.w * 0.7,
      panelBox.h * 0.62,
      [
        [0, "rgba(255, 255, 255, 0.94)"],
        [0.46, "rgba(255, 255, 255, 0.6)"],
        [0.78, "rgba(255, 255, 255, 0)"],
      ],
    );
  }

  const leak = section?.querySelector<HTMLElement>(".wall-leak");
  const leakBox = leak ? mapBox(leak.getBoundingClientRect()) : null;
  if (leak && leakBox) {
    const leakOpacity = parseFloat(getComputedStyle(leak).opacity);
    if (leakOpacity > 0.02) {
      ctx.save();
      ctx.globalAlpha = leakOpacity;
      fillEllipseGradient(
        ctx,
        leakBox.x + leakBox.w * 0.5,
        leakBox.y + leakBox.h * 0.44,
        leakBox.w * 0.38,
        leakBox.h * 0.32,
        [
          [0, "rgba(255, 79, 163, 0.22)"],
          [0.72, "rgba(255, 79, 163, 0)"],
        ],
      );
      fillEllipseGradient(
        ctx,
        leakBox.x + leakBox.w * 0.52,
        leakBox.y + leakBox.h * 0.58,
        leakBox.w * 0.46,
        leakBox.h * 0.46,
        [
          [0, "rgba(62, 230, 224, 0.16)"],
          [0.74, "rgba(62, 230, 224, 0)"],
        ],
      );
      ctx.restore();
    }
  }

  if (section && sectionBox) {
    const paths = Array.from(section.querySelectorAll<SVGPathElement>(".cracks path"));

    for (const path of paths) {
      const d = path.getAttribute("d");
      const ctm = path.getScreenCTM();
      if (!d || !ctm) continue;

      const style = getComputedStyle(path);
      const stroke = isVisibleColor(style.stroke) && style.stroke !== "none" ? style.stroke : "#ff4fa3";
      const width = parseFloat(style.strokeWidth) || 1.8;
      const matrix = new DOMMatrix()
        .scale(scaleX, scaleY)
        .translate(-sectionBox.left, -sectionBox.top)
        .multiply(ctm);
      const shape = new Path2D();
      shape.addPath(new Path2D(d), matrix);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.shadowColor = stroke;
      ctx.shadowBlur = 5 * k;
      ctx.stroke(shape);
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.stroke(shape);
      ctx.restore();
    }
  }

  if (sectionStyle) {
    const borderWidth = parseFloat(sectionStyle.borderBottomWidth) || 0;
    if (borderWidth > 0 && isVisibleColor(sectionStyle.borderBottomColor)) {
      ctx.fillStyle = sectionStyle.borderBottomColor;
      ctx.fillRect(0, rect.height - borderWidth, rect.width, borderWidth);
    }
  }

  const trigger = section?.querySelector<HTMLElement>(".wall-trigger");
  const hintElement = section?.querySelector<HTMLElement>(".wall-hint");

  if (trigger) {
    drawCenteredText(ctx, trigger, label, mapBox(trigger.getBoundingClientRect()));
  } else {
    ctx.save();
    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 64px sans-serif";
    ctx.fillText(label, rect.width / 2, rect.height / 2 - 16);
    ctx.restore();
  }

  if (hintElement) {
    drawCenteredText(ctx, hintElement, hint, mapBox(hintElement.getBoundingClientRect()));
  } else {
    ctx.save();
    ctx.fillStyle = "#71717b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "500 12px monospace";
    ctx.fillText(hint, rect.width / 2, rect.height / 2 + 46);
    ctx.restore();
  }

  const progress = section?.querySelector<HTMLElement>(".wall-progress");
  if (progress) {
    const spans = Array.from(progress.querySelectorAll<HTMLElement>("span"));
    const onSpan = progress.querySelector<HTMLElement>("span[data-on]");

    if (spans.length > 0 && onSpan) {
      const box = mapBox(progress.getBoundingClientRect());
      const spanBox = mapBox(onSpan.getBoundingClientRect());
      const progressStyle = getComputedStyle(progress);
      const gap =
        parseFloat(progressStyle.columnGap) || parseFloat(progressStyle.gap) || 8;
      const barWidth = spanBox.w;
      const barHeight = spanBox.h;
      const total = spans.length * barWidth + (spans.length - 1) * gap;
      const startX = box.x + box.w / 2 - total / 2;
      const startY = box.y + box.h / 2 - barHeight / 2;
      const background = getComputedStyle(onSpan).backgroundColor;

      ctx.fillStyle = isVisibleColor(background) ? background : "#09090b";
      spans.forEach((_, index) => {
        fillPill(ctx, startX + index * (barWidth + gap), startY, barWidth, barHeight);
      });
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function buildPieceGeometry(piece: FracturePiece, rect: ShatterRect, scale: number) {
  const width = Math.max(rect.width, 1);
  const height = Math.max(rect.height, 1);

  type RingVertex = { x: number; y: number; u: number; v: number };
  type BackVertex = { x: number; y: number; z: number };

  let ring: RingVertex[] = piece.points.map((point) => ({
    x: (point.x - piece.cx) * scale,
    y: -(point.y - piece.cy) * scale,
    u: point.x / width,
    v: 1 - point.y / height,
  }));

  let area = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    area += a.x * b.y - b.x * a.y;
  }
  if (area < 0) ring = [...ring].reverse();

  const count = ring.length;
  const back: BackVertex[] = ring.map((vertex, index) => ({
    x: vertex.x * piece.taper + piece.backShiftX * scale,
    y: vertex.y * piece.taper + piece.backShiftY * scale,
    z: -piece.thicknessPx * scale * (0.82 + hash01(piece.id * 97 + 13, index) * 0.34),
  }));

  const positions: number[] = [];
  const uvs: number[] = [];

  const pushFront = (index: number) => {
    const vertex = ring[index];
    positions.push(vertex.x, vertex.y, 0);
    uvs.push(vertex.u, vertex.v);
  };

  const pushBack = (index: number) => {
    const vertex = back[index];
    positions.push(vertex.x, vertex.y, vertex.z);
    uvs.push(0, 0);
  };

  for (let i = 1; i < count - 1; i += 1) {
    pushFront(0);
    pushFront(i);
    pushFront(i + 1);
  }

  const frontVertexCount = (count - 2) * 3;

  for (let i = 1; i < count - 1; i += 1) {
    pushBack(0);
    pushBack(i + 1);
    pushBack(i);
  }

  for (let i = 0; i < count; i += 1) {
    const next = (i + 1) % count;
    pushFront(i);
    pushBack(i);
    pushBack(next);
    pushFront(i);
    pushBack(next);
    pushFront(next);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.addGroup(0, frontVertexCount, 0);
  geometry.addGroup(frontVertexCount, positions.length / 3 - frontVertexCount, 1);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function createSceneData(rect: ShatterRect, label: string, hint: string): SceneData {
  const scale = VIEW_HEIGHT / Math.max(rect.viewportHeight, 1);
  const texture = createWallTexture(rect, label, hint);
  const frontMaterial = new THREE.MeshBasicMaterial({
    color: texture ? "#ffffff" : "#f4f4f2",
    map: texture,
    toneMapped: false,
  });
  const sideMaterial = new THREE.MeshStandardMaterial({
    color: "#ece5da",
    roughness: 0.86,
    metalness: 0.02,
    flatShading: true,
  });

  const viewHalfWidth = (rect.viewportWidth / 2) * scale;
  const viewHalfHeight = (rect.viewportHeight / 2) * scale;
  const centerX = (rect.left + rect.width / 2 - rect.viewportWidth / 2) * scale;
  const centerY = -(rect.top + rect.height / 2 - rect.viewportHeight / 2) * scale;

  const geometries: THREE.BufferGeometry[] = [];
  const pieces: PieceRuntime[] = [];

  for (const piece of createFracturePieces(rect)) {
    const geometry = buildPieceGeometry(piece, rect, scale);
    const mesh = new THREE.Mesh(geometry, [frontMaterial, sideMaterial]);
    mesh.frustumCulled = false;

    const baseX = (rect.left + piece.cx - rect.viewportWidth / 2) * scale;
    const baseY = -(rect.top + piece.cy - rect.viewportHeight / 2) * scale;
    mesh.position.set(baseX, baseY, 0);

    const jitterX = (hash01(piece.id * 31 + 7, 101) - 0.5) * 0.5;
    const jitterY = (hash01(piece.id * 53 + 11, 211) - 0.5) * 0.62;
    const finalX = (piece.dxNorm * 1.08 + jitterX) * viewHalfWidth;
    const finalY = (piece.dyNorm * 1.4 + jitterY) * viewHalfHeight;

    geometries.push(geometry);
    pieces.push({
      piece,
      mesh,
      baseX,
      baseY,
      targetX: finalX - baseX,
      targetY: finalY - baseY,
      targetZ: piece.lift,
      delay: piece.delay,
      duration: piece.duration,
    });
  }

  const backdropGeometry = new THREE.PlaneGeometry(rect.width * scale, rect.height * scale);
  const backdropMaterial = new THREE.MeshBasicMaterial({
    color: texture ? "#ffffff" : "#f4f4f2",
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const backdrop = new THREE.Mesh(backdropGeometry, backdropMaterial);
  backdrop.position.set(centerX, centerY, -0.05);
  geometries.push(backdropGeometry);

  return {
    pieces,
    geometries,
    materials: [frontMaterial, sideMaterial, backdropMaterial],
    textures: texture ? [texture] : [],
    backdrop,
  };
}

function disposeSceneData(data: SceneData) {
  data.geometries.forEach((geometry) => geometry.dispose());
  data.materials.forEach((material) => material.dispose());
  data.textures.forEach((texture) => texture.dispose());
}

function ShatterPieces({
  data,
  phase,
  onReady,
}: {
  data: SceneData;
  phase: ShatterPhase;
  onReady?: () => void;
}) {
  const scene = useRef(data);
  const notified = useRef(false);
  const clock = useRef({ time: 0, phase, phaseAt: 0, trembleAt: 0 });

  useEffect(() => {
    scene.current = data;
  }, [data]);

  useFrame((_, delta) => {
    if (!notified.current) {
      notified.current = true;
      onReady?.();
    }

    const sceneData = scene.current;
    const state = clock.current;
    state.time += Math.min(delta, 0.05);

    if (phase !== state.phase) {
      state.phase = phase;
      state.phaseAt = state.time;
      if (phase === "tremble") state.trembleAt = state.time;
    }

    const elapsed = state.time - state.phaseAt;
    const flashT = phase === "flash" ? Math.min(Math.max(elapsed / FLASH_SECONDS, 0), 1) : 0;
    const boostT = Math.min(flashT / 0.42, 1);
    const boost = boostT * boostT;
    const trembling = phase === "tremble" || phase === "flash";
    const trembleRamp = trembling
      ? Math.min(Math.max((state.time - state.trembleAt) / 0.09, 0), 1)
      : 0;

    const backdropOpacity = phase === "flight" ? 1 - smoothstep(0.04, 0.46, state.time) : 0;
    sceneData.backdrop.material.opacity = backdropOpacity;
    sceneData.backdrop.visible = backdropOpacity > 0.004;

    for (const item of sceneData.pieces) {
      const { piece, mesh } = item;
      const k = Math.min(Math.max((state.time - item.delay) / item.duration, 0), 1);
      const ease = 1 - (1 - k) ** 3;

      let x = item.baseX + item.targetX * ease;
      let y = item.baseY + item.targetY * ease;
      let z = item.targetZ * ease;
      let rotX = piece.rx * ease;
      let rotY = piece.ry * ease;
      let rotZ = piece.rz * ease;

      if (trembling && trembleRamp > 0) {
        const amp = piece.shakeAmp * trembleRamp;
        const rotAmp = piece.shakeRot * trembleRamp;
        const t = state.time;
        x += Math.sin(t * piece.shakeFreq + piece.shakePhase) * amp;
        y += Math.sin(t * piece.shakeFreq * 1.13 + piece.shakePhase * 1.7) * amp;
        z += Math.sin(t * piece.shakeFreq * 0.71 + piece.wobblePhase) * amp * 1.6;
        rotX += Math.sin(t * piece.shakeFreq * 0.83 + piece.shakePhase) * rotAmp;
        rotY += Math.sin(t * piece.shakeFreq * 1.21 + piece.wobblePhase) * rotAmp;
        rotZ += Math.sin(t * piece.shakeFreq * 0.97 + piece.shakePhase * 0.6) * rotAmp;
      }

      if (phase === "flash" && boost > 0) {
        x += item.targetX * 0.32 * boost;
        y += item.targetY * 0.32 * boost;
        z += 2.7 * boost;
        rotX *= 1 + 0.16 * boost;
        rotY *= 1 + 0.16 * boost;
      }

      mesh.position.set(x, y, z);
      mesh.rotation.set(rotX, rotY, rotZ);
    }
  });

  return null;
}

function SceneContents({ rect, phase, label, hint, onReady }: WallShatterSceneProps) {
  const data = useMemo(() => createSceneData(rect, label, hint), [rect, label, hint]);

  useEffect(() => () => disposeSceneData(data), [data]);

  return (
    <>
      <ambientLight intensity={0.8} color="#fff5ea" />
      <directionalLight position={[-4, 5, 8]} intensity={2} color="#ffd9c2" />
      <directionalLight position={[5, -3, 6]} intensity={1.5} color="#7ff2ee" />
      <directionalLight position={[-4, -2, 4]} intensity={1.3} color="#ff8fc4" />
      <primitive object={data.backdrop} />
      {data.pieces.map((item) => (
        <primitive key={item.piece.id} object={item.mesh} />
      ))}
      <ShatterPieces data={data} phase={phase} onReady={onReady} />
    </>
  );
}

export default function WallShatterScene({
  rect,
  phase,
  label,
  hint,
  onReady,
}: WallShatterSceneProps) {
  return (
    <Canvas
      className="wall-shatter__scene"
      style={{ position: "fixed", inset: 0, zIndex: 2, pointerEvents: "none" }}
      frameloop="always"
      dpr={[1, 2]}
      camera={{ position: [0, 0, CAMERA_DISTANCE], fov: FIELD_OF_VIEW, near: 0.5, far: 60 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <SceneContents rect={rect} phase={phase} label={label} hint={hint} onReady={onReady} />
    </Canvas>
  );
}
