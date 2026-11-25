
import { useRef } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls,
  Grid,
  TransformControls,
} from '@react-three/drei';



import {
  useEditorStore,
  type SceneObject,
} from '../../stores/editorStore';

function SceneMesh({ object }: { object: SceneObject }) {
  const meshRef = useRef<THREE.Mesh>(null);

  const selectedId = useEditorStore((state) => state.selectedId);
  const selectObject = useEditorStore((state) => state.selectObject);
  const updateObject = useEditorStore((state) => state.updateObject);
  const mode = useEditorStore((state) => state.transformMode);

  const isSelected = selectedId === object.id;

  const geometry = () => {
    switch (object.type) {
      case 'sphere':
        return <sphereGeometry args={[0.6, 32, 32]} />;
      case 'cone':
        return <coneGeometry args={[0.7, 1.3, 32]} />;
      default:
        return <boxGeometry args={[1, 1, 1]} />;
    }
  };

  const mesh = (
    <mesh
      ref={meshRef}
      position={object.position}
      rotation={object.rotation}
      scale={object.scale}
      onClick={(event) => {
        event.stopPropagation();
        selectObject(object.id);
      }}
      castShadow
    >
      {geometry()}
      <meshStandardMaterial
        color={object.color}
        roughness={0.4}
        metalness={0.15}
      />
    </mesh>
  );

  if (!isSelected) return mesh;

  return (
    <TransformControls
      mode={mode}
      onMouseUp={() => {
        const current = meshRef.current;
        if (!current) return;

        updateObject(object.id, {
          position: [
            current.position.x,
            current.position.y,
            current.position.z,
          ],
          rotation: [
            current.rotation.x,
            current.rotation.y,
            current.rotation.z,
          ],
          scale: [
            current.scale.x,
            current.scale.y,
            current.scale.z,
          ],
        });
      }}
    >
      {mesh}
    </TransformControls>
  );
}

function Scene() {
  const objects = useEditorStore((state) => state.objects);
  const selectObject = useEditorStore((state) => state.selectObject);

  return (
    <>
      <ambientLight intensity={0.7} />

      <directionalLight
        position={[5, 8, 5]}
        intensity={2}
        castShadow
      />

      {objects.map((object) => (
        <SceneMesh key={object.id} object={object} />
      ))}

      <Grid
        position={[0, 0, 0]}
        args={[30, 30]}
        cellSize={1}
        cellThickness={0.6}
        cellColor="#41414a"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#656575"
        fadeDistance={30}
        infiniteGrid
      />

      <OrbitControls
        makeDefault
        enabled
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
      />
    </>
  );
}


export default function Viewport() {
  const selectObject = useEditorStore(
    (state) => state.selectObject
  );

  const backgroundColor = useEditorStore(
  (state) => state.backgroundColor
);

  return (
    <div className="viewport">
      <div className="viewport-label">
        PERSPECTIVE · 3D VIEWPORT
      </div>

      <Canvas
        shadows
        camera={{
          position: [6, 5, 7],
          fov: 50,
          near: 0.1,
          far: 1000,
        }}
        gl={{ antialias: true }}
        onPointerMissed={() => selectObject(null)}
      >
        <color attach="background" args={[backgroundColor]} />
        <Scene />
      </Canvas>
    </div>
  );
}
