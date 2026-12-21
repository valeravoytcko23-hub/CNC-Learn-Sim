import { useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import { ExtrudeGeometry, LatheGeometry, Shape, Vector2 } from 'three'
import { CELL, GRIP, cellZ, type Program, type Stock, type ToolId } from '../sim/turning.ts'

const S = 0.1 // 1 мм = 0.1 единицы сцены

function Part({ stock, radius, color }: { stock: Stock; radius: Float32Array; color: string }) {
  const geometry = useMemo(() => {
    const points = [new Vector2(0, -stock.length * S)]
    radius.forEach((r, i) => {
      const z = cellZ(stock, i), prev = radius[i - 1], next = radius[i + 1]
      // Уступы делаем резкими, конусы и дуги — гладкими.
      if (prev === undefined || Math.abs(prev - r) > 0.3) points.push(new Vector2(r * S, (z - CELL / 2) * S))
      points.push(new Vector2(r * S, z * S))
      if (next === undefined || Math.abs(next - r) > 0.3) points.push(new Vector2(r * S, (z + CELL / 2) * S))
    })
    points.push(new Vector2(0, points[points.length - 1].y))
    return new LatheGeometry(points, 72)
  }, [stock, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} rotation={[0, 0, -Math.PI / 2]}>
    <meshStandardMaterial color={color} metalness={0.55} roughness={0.32} flatShading />
  </mesh>
}

function Chuck({ stock }: { stock: Stock }) {
  const face = (GRIP - stock.length) * S, r = stock.diameter / 2 * S
  return <group position={[face, 0, 0]}>
    <mesh position={[-GRIP * S - 0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[r + 1.1, r + 1.1, 0.7, 64]} />
      <meshStandardMaterial color="#4a4d55" metalness={0.6} roughness={0.4} />
    </mesh>
    {[0, 1, 2].map(i => <group key={i} rotation={[i * Math.PI * 2 / 3, 0, 0]}>
      <mesh position={[-GRIP * S / 2, r + 0.3, 0]}>
        <boxGeometry args={[GRIP * S, 0.6, 0.55]} />
        <meshStandardMaterial color="#7b7f89" metalness={0.65} roughness={0.35} />
      </mesh>
    </group>)}
  </group>
}

const OUTLINES: Record<ToolId, [number, number][]> = {
  rough: [[0, 0], [1.2, 0.1], [1.3, 1.3], [0.1, 1.2]],
  finish: [[0, 0], [1.2, 0.37], [1.92, 1.91], [0.72, 1.54]],
  groove: [[0, 0], [0.3, 0], [0.3, 1.6], [0, 1.6]],
}

function Cutter({ tool, x, z }: { tool: ToolId; x: number; z: number }) {
  const insert = useMemo(() => {
    const scale = tool === 'groove' ? 1 : 0.6
    const shape = new Shape(OUTLINES[tool].map(([a, b]) => new Vector2(a * scale, b * scale)))
    return new ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false })
  }, [tool])
  useEffect(() => () => insert.dispose(), [insert])
  const top = tool === 'groove' ? 1.6 : tool === 'finish' ? 1.0 : 0.7
  const side = tool === 'groove' ? 0.15 : 0.65
  return <group position={[z * S, x / 2 * S, 0]}>
    <mesh geometry={insert} position={[0, 0, -0.12]}>
      <meshStandardMaterial color="#e9b949" metalness={0.5} roughness={0.3} />
    </mesh>
    <mesh position={[side, top + 1, -0.05]}>
      <boxGeometry args={[tool === 'groove' ? 0.55 : 0.85, 2, 0.45]} />
      <meshStandardMaterial color="#33363d" metalness={0.6} roughness={0.4} />
    </mesh>
  </group>
}

function Paths({ program }: { program: Program }) {
  return <>{program.moves.map((move, i) => <Line key={i} lineWidth={1.5}
    points={move.points.map(p => [p.z * S, p.x / 2 * S, 0.02] as [number, number, number])}
    color={move.kind === 'rapid' ? '#ff9f0a' : '#30d158'}
    dashed={move.kind === 'rapid'} dashSize={0.18} gapSize={0.12} />)}</>
}

export default function Scene(props: { stock: Stock; radius: Float32Array; color: string; tool: ToolId; tip: { x: number; z: number }; program: Program; paths: boolean }) {
  const center = (GRIP - 2 * props.stock.length) * S / 2
  const distance = Math.max(10, props.stock.length * S * 1.9)
  return <Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [center + 1.5, 2.5, distance], fov: 34 }}>
    <ambientLight intensity={0.7} />
    <directionalLight position={[4, 8, 9]} intensity={2.2} />
    <directionalLight position={[-7, 1, 4]} intensity={1.1} color="#9ec5ff" />
    <directionalLight position={[2, -6, -4]} intensity={0.8} />
    <Part stock={props.stock} radius={props.radius} color={props.color} />
    <Chuck stock={props.stock} />
    <Cutter tool={props.tool} x={props.tip.x} z={props.tip.z} />
    {props.paths && <Paths program={props.program} />}
    <OrbitControls makeDefault target={[center, 0.3, 0]} enablePan={false} minDistance={5} maxDistance={24} />
  </Canvas>
}
