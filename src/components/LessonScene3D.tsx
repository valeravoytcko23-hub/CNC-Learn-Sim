import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { GizmoHelper, GizmoViewport, OrbitControls } from '@react-three/drei'
import './LessonScene3D.css'

type Props = { kind: string; step: number }

function MachineScene({step}:{step:number}) {
  const active = (index:number) => step===index ? 0.9 : 0.08
  return <group>
    <mesh position={[0,-0.72,0]} castShadow receiveShadow><boxGeometry args={[4.5,.32,1.8]}/><meshStandardMaterial color="#34454b" metalness={.55} roughness={.48}/></mesh>
    <mesh position={[-1.42,-.05,0]} castShadow><boxGeometry args={[1.18,1.05,1.42]}/><meshStandardMaterial color="#65777b" metalness={.48} roughness={.42} emissive="#67c6ad" emissiveIntensity={active(0)}/></mesh>
    <mesh position={[-.78,.05,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.36,.36,.34,32]}/><meshStandardMaterial color="#aeb9b5" metalness={.78} roughness={.25} emissive="#67c6ad" emissiveIntensity={active(1)}/></mesh>
    <mesh position={[-.42,.05,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.19,.19,1.55,32]}/><meshStandardMaterial color="#9babb0" metalness={.72} roughness={.3}/></mesh>
    <mesh position={[.25,-.28,0]} castShadow><boxGeometry args={[.9,.48,1.05]}/><meshStandardMaterial color="#52686c" metalness={.45} emissive="#67c6ad" emissiveIntensity={active(2)}/></mesh>
    <mesh position={[.2,.08,.08]} rotation={[0,0,-.45]}><boxGeometry args={[.16,.85,.18]}/><meshStandardMaterial color="#d5a36d" metalness={.45}/></mesh>
    <mesh position={[1.52,-.05,0]} castShadow><boxGeometry args={[.72,.9,1.2]}/><meshStandardMaterial color="#718185" metalness={.42} emissive="#67c6ad" emissiveIntensity={active(3)}/></mesh>
    <mesh position={[0,.15,-.82]}><boxGeometry args={[3.7,1.25,.06]}/><meshStandardMaterial color="#77b9b4" transparent opacity={.17} roughness={.18}/></mesh>
    <mesh position={[0,-.9,0]}><boxGeometry args={[4.9,.08,2.1]}/><meshStandardMaterial color="#1e292e" metalness={.3}/></mesh>
  </group>
}
function ToolScene({step}:{step:number}) {
  return <group>
    <mesh position={[0,.05,0]} castShadow><boxGeometry args={[.62,1.55,.62]}/><meshStandardMaterial color="#829194" metalness={.72} roughness={.28} emissive="#67c6ad" emissiveIntensity={step===0?0.8:0.06}/></mesh>
    <mesh position={[0,-.82,.12]} rotation={[0,0,Math.PI/4]}><coneGeometry args={[.48,.5,4]}/><meshStandardMaterial color="#d5a36d" metalness={.6} roughness={.3} emissive="#f2b66f" emissiveIntensity={step===1?0.9:0.05}/></mesh>
    <mesh position={[.9,-.35,0]}><boxGeometry args={[.48,.34,.48]}/><meshStandardMaterial color="#52666c" metalness={.6} emissive="#67c6ad" emissiveIntensity={step===2?0.8:0.05}/></mesh>
    <mesh position={[-.9,-.35,0]}><boxGeometry args={[.48,.34,.48]}/><meshStandardMaterial color="#52666c" metalness={.6}/></mesh>
  </group>
}
function MeasurementScene({step}:{step:number}) {
  return <group>
    <mesh position={[0,-.45,0]}><boxGeometry args={[2.8,.12,.34]}/><meshStandardMaterial color="#aebbb7" metalness={.7}/></mesh>
    <mesh position={[-.9,.05,0]}><boxGeometry args={[.18,1.05,.42]}/><meshStandardMaterial color="#71868a" metalness={.65} emissive="#67c6ad" emissiveIntensity={step===0?0.85:0.05}/></mesh>
    <mesh position={[.5,.18,0]}><boxGeometry args={[.12,.8,.42]}/><meshStandardMaterial color="#d3a66f" metalness={.55} emissive="#efb66f" emissiveIntensity={step===1?0.85:0.05}/></mesh>
    <mesh position={[.1,-.05,.23]}><boxGeometry args={[1.15,.06,.025]}/><meshStandardMaterial color="#e4d7b8"/></mesh>
    {Array.from({length:9},(_,i)=><mesh key={i} position={[-.95+i*.23,-.33,.2]}><boxGeometry args={[.025,.12,.025]}/><meshStandardMaterial color="#263b40"/></mesh>)}
    <mesh position={[0,.92,0]}><torusGeometry args={[.34,.07,10,28]}/><meshStandardMaterial color="#c7d0ca" metalness={.8}/></mesh>
    <mesh position={[0,.92,0]}><cylinderGeometry args={[.23,.23,.13,32]}/><meshStandardMaterial color="#596d70" metalness={.65}/></mesh>
  </group>
}
function MillingToolScene({step}:{step:number}) {
  return <group>
    <mesh position={[0,.12,0]}><cylinderGeometry args={[.34,.34,1.5,32]}/><meshStandardMaterial color="#aebbb7" metalness={.82} roughness={.24}/></mesh>
    {Array.from({length:8},(_,i)=><mesh key={i} position={[Math.cos(i*Math.PI/4)*.33,-.18,Math.sin(i*Math.PI/4)*.33]} rotation={[0,0,(i%2?-.25:.25)]}><boxGeometry args={[.11,.8,.16]}/><meshStandardMaterial color="#d5a36d" metalness={.72} emissive="#efb66f" emissiveIntensity={step===0 && i%2===0?0.8:0.04}/></mesh>)}
    <mesh position={[0,-.8,0]}><cylinderGeometry args={[.42,.3,.22,32]}/><meshStandardMaterial color="#d5a36d" metalness={.72} emissive="#67c6ad" emissiveIntensity={step===3?0.65:0.04}/></mesh>
  </group>
}
function AxisScene({step}:{step:number}) {
  return <group>
    <mesh position={[0,-.48,0]}><boxGeometry args={[2.8,.12,2.8]}/><meshStandardMaterial color="#3c5056" metalness={.3}/></mesh>
    <mesh position={[0,-.35,0]}><sphereGeometry args={[.13,20,20]}/><meshStandardMaterial color="#e8e1d3" emissive="#6d756d" emissiveIntensity={.25}/></mesh>
    <mesh position={[1.1,-.35,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[.035,.035,2.1,12]}/><meshStandardMaterial color="#69c7b1" emissive="#69c7b1" emissiveIntensity={step===0?0.9:0.08}/></mesh>
    <mesh position={[0,.65,0]}><cylinderGeometry args={[.035,.035,2,12]}/><meshStandardMaterial color="#e4a15f" emissive="#e4a15f" emissiveIntensity={step===1?0.9:0.08}/></mesh>
    <mesh position={[0,-.35,1.05]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.035,.035,2,12]}/><meshStandardMaterial color="#7da8e8" emissive="#7da8e8" emissiveIntensity={step===2?0.9:0.08}/></mesh>
    <mesh position={[step%2===0?1.95:0,.65,step%2===0?0:1.9]}><sphereGeometry args={[.12,16,16]}/><meshStandardMaterial color="#f0c47f" emissive="#d79c56" emissiveIntensity={.7}/></mesh>
  </group>
}
function DocumentScene({step}:{step:number}) {
  return <group rotation={[-.12,.15,-.12]}>
    <mesh position={[0,-.1,-.16]}><boxGeometry args={[2.2,2.7,.08]}/><meshStandardMaterial color="#d7d0bd" roughness={.8}/></mesh>
    {[.7,.35,0,-.35,-.7].map((y,i)=><mesh key={i} position={[-.12,y,-.105]}><boxGeometry args={[i===1?1.35:1.72,.045,.018]}/><meshStandardMaterial color="#6e7774" emissive="#d4a36f" emissiveIntensity={step===i%4?0.8:0.03}/></mesh>)}
    <mesh position={[.62,-.72,-.09]}><torusGeometry args={[.2,.035,8,32]}/><meshStandardMaterial color="#6da58a" metalness={.2} emissive="#6da58a" emissiveIntensity={step===3?0.8:0.08}/></mesh>
  </group>
}
function ControlScene({step}:{step:number}) {
  return <group rotation={[-.08,-.18,0]}>
    <mesh><boxGeometry args={[2.5,1.85,.38]}/><meshStandardMaterial color="#34454b" metalness={.58} roughness={.4}/></mesh>
    <mesh position={[0,.35,.21]}><boxGeometry args={[1.8,.82,.06]}/><meshStandardMaterial color="#102e2b" emissive="#1e6b59" emissiveIntensity={.35+step*.18}/></mesh>
    {[-.55,0,.55].map((x,i)=><mesh key={i} position={[x,.35,.26]}><boxGeometry args={[.24,.42,.025]}/><meshStandardMaterial color={i===1?'#e4b46f':'#74b9a2'} emissive={i===1?'#a16a31':'#2b6655'} emissiveIntensity={.4}/></mesh>)}
    {Array.from({length:8},(_,i)=><mesh key={i} position={[-.8+(i%4)*.53,-.42-Math.floor(i/4)*.27,.23]}><cylinderGeometry args={[.09,.09,.07,16]}/><meshStandardMaterial color="#9ca9a5" metalness={.6}/></mesh>)}
  </group>
}
function CheckScene({step}:{step:number}) {
  return <group>
    <mesh><torusGeometry args={[.78,.09,14,48]}/><meshStandardMaterial color="#70c69a" emissive="#245b40" emissiveIntensity={.18+step*.2}/></mesh>
    <mesh position={[0,0,.05]} rotation={[0,0,-.7]}><boxGeometry args={[.16,.85,.12]}/><meshStandardMaterial color="#a7e6bd"/></mesh>
    <mesh position={[.3,.18,.05]} rotation={[0,0,.65]}><boxGeometry args={[.16,1.05,.12]}/><meshStandardMaterial color="#a7e6bd"/></mesh>
  </group>
}
type CameraView = 'iso' | 'front' | 'top'

const cameraViews: Record<CameraView, { position:[number,number,number]; up:[number,number,number] }> = {
  iso: { position:[4,3.2,5.2], up:[0,1,0] },
  front: { position:[0,1.1,7.2], up:[0,1,0] },
  top: { position:[0,7.2,0.02], up:[0,0,-1] },
}

export default function LessonScene3D({kind,step}:Props) {
  const [view,setView] = useState<CameraView>('iso')
  const [viewVersion,setViewVersion] = useState(0)
  const resetView = () => { setView('iso'); setViewVersion(v=>v+1) }
  const camera = cameraViews[view]
  return <div className="lesson-scene-3d" aria-label="Интерактивная учебная 3D-сцена">
    <Canvas key={`${kind}-${view}-${viewVersion}`} camera={{position:camera.position,up:camera.up,fov:42}} dpr={[1,1.15]} frameloop="demand">
      <color attach="background" args={['#101a1f']}/>
      <hemisphereLight args={['#d9e9e7','#172126',1.05]}/>
      <ambientLight intensity={.55}/>
      <directionalLight position={[4,6,5]} intensity={2.1}/>
      <pointLight position={[-3,1,2]} intensity={.75} color="#77cbb6"/>
      <gridHelper args={[7,14,'#344b50','#203238']}/>
      {kind==='model'?<MachineScene step={step}/>:kind==='tool'?<ToolScene step={step}/>:kind==='measure'?<MeasurementScene step={step}/>:kind==='milling-tool'?<MillingToolScene step={step}/>:kind==='axis'?<AxisScene step={step}/>:kind==='docs'?<DocumentScene step={step}/>:kind==='control'?<ControlScene step={step}/>:<CheckScene step={step}/>}
      <OrbitControls key={kind} makeDefault enablePan={false} enableZoom minDistance={3.5} maxDistance={8} minPolarAngle={.45} maxPolarAngle={1.48} rotateSpeed={.68} zoomSpeed={.72} enableDamping dampingFactor={.09} />
      <GizmoHelper alignment="bottom-right" margin={[42,42]}>
        <GizmoViewport axisColors={['#e16a5a','#76c9a9','#7da8e8']} labelColor="#f0eee8" />
      </GizmoHelper>
    </Canvas>
    <div className="lesson-scene-toolbar" role="group" aria-label="Ракурс учебной модели">
      <button type="button" className={view==='iso'?'active':''} aria-pressed={view==='iso'} onClick={()=>setView('iso')}>3D</button>
      <button type="button" className={view==='front'?'active':''} aria-pressed={view==='front'} onClick={()=>setView('front')}>Спереди</button>
      <button type="button" className={view==='top'?'active':''} aria-pressed={view==='top'} onClick={()=>setView('top')}>Сверху</button>
      <button type="button" className="lesson-scene-reset" onClick={resetView} aria-label="Вернуть исходный ракурс">↺</button>
    </div>
    <span className="lesson-scene-hint">Проведи пальцем — вращение · Сведи или разведи два пальца — масштаб</span>
  </div>
}
