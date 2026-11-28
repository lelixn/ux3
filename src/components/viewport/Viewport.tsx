import { useRef, useCallback, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Grid,
  TransformControls,
  GizmoHelper,
  GizmoViewport,
  PerspectiveCamera,
  OrthographicCamera,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Home, EyeOff, Box as BoxIcon, Compass } from 'lucide-react';
import { useEditorStore, type SceneObject } from '../../stores/editorStore';

// Individual 3D mesh for scene object
function SceneMesh({ object, globalWireframe }: { object: SceneObject; globalWireframe: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const selectedId = useEditorStore((s) => s.selectedId);
  const selectObject = useEditorStore((s) => s.selectObject);
  const updateObject = useEditorStore((s) => s.updateObject);
  const mode = useEditorStore((s) => s.transformMode);

  const isSelected = selectedId === object.id;

  const geometry = (() => {
    switch (object.type) {
      case 'sphere':
        return <sphereGeometry args={[0.6, 32, 32]} />;
      case 'cone':
        return <coneGeometry args={[0.6, 1.2, 32]} />;
      default:
        return <boxGeometry args={[1, 1, 1]} />;
    }
  })();

  const handleMouseUp = useCallback(() => {
    const m = meshRef.current;
    if (!m) return;
    updateObject(object.id, {
      position: [m.position.x, m.position.y, m.position.z],
      rotation: [m.rotation.x, m.rotation.y, m.rotation.z],
      scale: [m.scale.x, m.scale.y, m.scale.z],
    });
  }, [object.id, updateObject]);

  const isWire = globalWireframe || Boolean(object.wireframe);

  const mesh = (
    <mesh
      ref={meshRef}
      position={object.position}
      rotation={object.rotation}
      scale={object.scale}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        selectObject(object.id);
      }}
    >
      {geometry}
      <meshStandardMaterial
        color={object.color}
        roughness={object.roughness ?? 0.4}
        metalness={object.metalness ?? 0.15}
        wireframe={isWire}
        emissive={isSelected ? '#4f3dc4' : '#000000'}
        emissiveIntensity={isSelected ? 0.35 : 0}
      />
    </mesh>
  );

  if (!isSelected) return mesh;

  return (
    <TransformControls
      mode={mode}
      onMouseUp={handleMouseUp}
      size={0.75}
    >
      {mesh}
    </TransformControls>
  );
}

// Camera controller supporting both Perspective and Orthographic switching and camera reset
function CameraController({ resetCounter }: { resetCounter: number }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraProjection = useEditorStore((s) => s.cameraProjection);

  useEffect(() => {
    if (resetCounter > 0) {
      if (cameraProjection === 'perspective') {
        camera.position.set(6, 5, 7);
      } else {
        camera.position.set(12, 10, 14);
      }
      camera.lookAt(0, 0, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    }
  }, [resetCounter, camera, cameraProjection]);

  return (
    <>
      {cameraProjection === 'perspective' ? (
        <PerspectiveCamera makeDefault position={[6, 5, 7]} fov={50} near={0.1} far={1000} />
      ) : (
        <OrthographicCamera makeDefault position={[12, 10, 14]} zoom={60} near={-100} far={1000} />
      )}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}

function Scene({ resetCounter }: { resetCounter: number }) {
  const objects = useEditorStore((s) => s.objects);
  const selectObject = useEditorStore((s) => s.selectObject);
  const showGrid = useEditorStore((s) => s.showGrid);
  const showWireframe = useEditorStore((s) => s.showWireframe);
  const enableShadows = useEditorStore((s) => s.enableShadows);

  return (
    <>
      <CameraController resetCounter={resetCounter} />

      <ambientLight intensity={0.65} />
      <directionalLight
        position={[6, 12, 6]}
        intensity={enableShadows ? 1.9 : 1.2}
        castShadow={enableShadows}
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-6, 4, -6]} intensity={0.35} />

      {/* Visible Scene Meshes */}
      {objects
        .filter((o) => o.visible)
        .map((obj) => (
          <SceneMesh key={obj.id} object={obj} globalWireframe={showWireframe} />
        ))}

      {/* Ground Shadow Receiver Plane */}
      {enableShadows && (
        <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]}>
          <planeGeometry args={[120, 120]} />
          <shadowMaterial opacity={0.18} />
        </mesh>
      )}

      {/* Coordinate Reference Grid */}
      {showGrid && (
        <Grid
          position={[0, 0, 0]}
          args={[30, 30]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#373740"
          sectionSize={5}
          sectionThickness={1.2}
          sectionColor="#5a5a6a"
          fadeDistance={45}
          infiniteGrid
        />
      )}

      {/* Axis Gizmo Viewport Cube */}
      <GizmoHelper alignment="bottom-right" margin={[65, 65]}>
        <GizmoViewport axisColors={['#f47067', '#7ee787', '#79c0ff']} labelColor="#ffffff" />
      </GizmoHelper>

      {/* Click outside to deselect */}
      <mesh
        position={[0, -100, 0]}
        onClick={() => selectObject(null)}
        visible={false}
      >
        <boxGeometry args={[2000, 1, 2000]} />
        <meshBasicMaterial />
      </mesh>
    </>
  );
}

export default function Viewport() {
  const [resetCounter, setResetCounter] = useState(0);

  const selectObject = useEditorStore((s) => s.selectObject);
  const backgroundColor = useEditorStore((s) => s.backgroundColor);
  const isPreviewMode = useEditorStore((s) => s.isPreviewMode);
  const setPreviewMode = useEditorStore((s) => s.setPreviewMode);
  const transformMode = useEditorStore((s) => s.transformMode);
  const setTransformMode = useEditorStore((s) => s.setTransformMode);
  const cameraProjection = useEditorStore((s) => s.cameraProjection);
  const setCameraProjection = useEditorStore((s) => s.setCameraProjection);
  const showWireframe = useEditorStore((s) => s.showWireframe);
  const setShowWireframe = useEditorStore((s) => s.setShowWireframe);

  const canvasRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={canvasRef} className={`viewport ${isPreviewMode ? 'preview-mode' : ''}`}>
      {/* Floating Preview Exit Pill */}
      {isPreviewMode ? (
        <div className="preview-floating-bar">
          <span>Preview Mode (Press Esc to exit)</span>
          <button className="btn primary" onClick={() => setPreviewMode(false)}>
            <EyeOff size={13} /> Exit Preview
          </button>
        </div>
      ) : (
        <div className="viewport-overlay">
          <div className="viewport-badge">
            <span>{cameraProjection.toUpperCase()} · 3D VIEWPORT</span>
          </div>

          <div className="viewport-controls">
            {/* Camera Reset */}
            <button
              className="btn tool-btn"
              onClick={() => setResetCounter((c) => c + 1)}
              title="Reset camera to default view"
            >
              <Home size={12} />
            </button>

            {/* Quick projection switcher */}
            <button
              className="btn tool-btn"
              onClick={() => setCameraProjection(cameraProjection === 'perspective' ? 'orthographic' : 'perspective')}
              title={`Switch to ${cameraProjection === 'perspective' ? 'Orthographic' : 'Perspective'} view`}
            >
              <Compass size={12} />
              <span>{cameraProjection === 'perspective' ? 'PERS' : 'ORTHO'}</span>
            </button>

            {/* Quick wireframe toggle */}
            <button
              className={`btn tool-btn ${showWireframe ? 'active' : ''}`}
              onClick={() => setShowWireframe(!showWireframe)}
              title="Toggle global wireframe"
            >
              <BoxIcon size={12} />
            </button>

            {/* Transform modes */}
            <div className="transform-tools">
              {(['translate', 'rotate', 'scale'] as const).map((m) => (
                <button
                  key={m}
                  className={`btn tool-btn ${transformMode === m ? 'active' : ''}`}
                  onClick={() => setTransformMode(m)}
                  title={`${m.charAt(0).toUpperCase() + m.slice(1)} gizmo`}
                >
                  {m === 'translate' ? 'G' : m === 'rotate' ? 'R' : 'S'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <Canvas
        shadows
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onPointerMissed={() => selectObject(null)}
      >
        <color attach="background" args={[backgroundColor]} />
        <Scene resetCounter={resetCounter} />
      </Canvas>
    </div>
  );
}
