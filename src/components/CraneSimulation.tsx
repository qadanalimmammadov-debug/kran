import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Cargo, CraneState, SimulationConfig } from '../types';

const CONFIG: SimulationConfig = {
  trolleyMinX: 100,
  trolleyMaxX: 900,
  hookMinY: 50,
  hookMaxY: 550,
  groundY: 600,
  trolleySpeed: 5,
  hookSpeed: 4,
};

const CARGO_WIDTH = 80;
const CARGO_HEIGHT = 50;

export const CraneSimulation: React.FC<{ resetTrigger?: number, onScore?: () => void }> = ({ resetTrigger, onScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [crane, setCrane] = useState<CraneState>({
    trolleyX: 500,
    hookY: 100,
    isMagnetActive: false,
    attachedCargoId: null,
  });

  const getInitialCargo = () => [
    { id: '1', x: 200, y: CONFIG.groundY - CARGO_HEIGHT, width: CARGO_WIDTH, height: CARGO_HEIGHT, color: '#ef4444', isAttached: false, label: 'PRT-X1' },
    { id: '2', x: 300, y: CONFIG.groundY - CARGO_HEIGHT, width: CARGO_WIDTH, height: CARGO_HEIGHT, color: '#3b82f6', isAttached: false, label: 'PRT-X2' },
    { id: '3', x: 700, y: CONFIG.groundY - CARGO_HEIGHT, width: CARGO_WIDTH, height: CARGO_HEIGHT, color: '#10b981', isAttached: false, label: 'PRT-X3' },
    { id: '4', x: 800, y: CONFIG.groundY - CARGO_HEIGHT, width: CARGO_WIDTH, height: CARGO_HEIGHT, color: '#f59e0b', isAttached: false, label: 'SEC-A9' },
  ];

  const [cargoList, setCargoList] = useState<Cargo[]>(getInitialCargo());

  useEffect(() => {
    if (resetTrigger) {
      setCargoList(getInitialCargo());
      setCrane({
        trolleyX: 500,
        hookY: 100,
        isMagnetActive: false,
        attachedCargoId: null,
      });
    }
  }, [resetTrigger]);

  const keys = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keys.current.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => keys.current.delete(e.code);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const update = useCallback(() => {
    setCrane((prev) => {
      let nextX = prev.trolleyX;
      let nextY = prev.hookY;
      let nextMagnet = prev.isMagnetActive;
      let nextAttachedId = prev.attachedCargoId;

      if (keys.current.has('ArrowLeft')) nextX = Math.max(CONFIG.trolleyMinX, nextX - CONFIG.trolleySpeed);
      if (keys.current.has('ArrowRight')) nextX = Math.min(CONFIG.trolleyMaxX, nextX + CONFIG.trolleySpeed);
      if (keys.current.has('ArrowUp')) nextY = Math.max(CONFIG.hookMinY, nextY - CONFIG.hookSpeed);
      if (keys.current.has('ArrowDown')) nextY = Math.min(CONFIG.hookMaxY, nextY + CONFIG.hookSpeed);
      
      // Space toggle with debounce-ish feel
      if (keys.current.has('Space')) {
        // Find if any cargo is near the hook
        if (!nextMagnet) {
           const cargoNear = cargoList.find(c => 
             Math.abs(c.x + c.width/2 - nextX) < 30 && 
             Math.abs(c.y - nextY) < 20
           );
           if (cargoNear) {
             nextMagnet = true;
             nextAttachedId = cargoNear.id;
           } else {
             nextMagnet = true; // Still activate magnet
           }
        } else {
          // RELEASE
          if (nextAttachedId && onScore) {
             // Check if released in Drop Zone (e.g., right side of the screen)
             if (nextX > 750) {
                onScore();
             }
          }
          nextMagnet = false;
          nextAttachedId = null;
        }
        // Remove space immediately to prevent flickering (pseudo-toggle)
        keys.current.delete('Space');
      }

      return {
        trolleyX: nextX,
        hookY: nextY,
        isMagnetActive: nextMagnet,
        attachedCargoId: nextAttachedId,
      };
    });

    setCargoList((prevCargo) => {
        return prevCargo.map(c => {
          // If attached, move with crane
          if (c.id === crane.attachedCargoId && crane.isMagnetActive) {
            return { ...c, x: crane.trolleyX - c.width / 2, y: crane.hookY, isAttached: true };
          }
          
          // Apply gravity if not attached
          let targetY = CONFIG.groundY - c.height;
          // Check collisions with other cargo (very simplified stacking)
          const below = prevCargo.find(other => 
            other.id !== c.id && 
            Math.abs(other.x - c.x) < CARGO_WIDTH / 2 && 
            other.y > c.y &&
            other.id !== crane.attachedCargoId // Only stack on non-moving things
          );
          if (below) targetY = below.y - c.height;

          if (c.y < targetY) {
            return { ...c, y: Math.min(targetY, c.y + 10), isAttached: false };
          }

          return { ...c, isAttached: false };
        });
    });
  }, [crane.attachedCargoId, crane.isMagnetActive, crane.trolleyX, crane.hookY, cargoList]);

  useEffect(() => {
    const loop = () => {
      update();
      render();
      requestAnimationFrame(loop);
    };
    
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Industrial Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for(let x=0; x < canvas.width; x+=40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for(let y=0; y < canvas.height; y+=40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }

      // Ground
      ctx.fillStyle = '#171717';
      ctx.fillRect(0, CONFIG.groundY, canvas.width, canvas.height - CONFIG.groundY);
      
      // Target Zone (Drop Zone)
      ctx.fillStyle = 'rgba(250, 204, 21, 0.05)';
      ctx.fillRect(750, 0, 250, CONFIG.groundY);
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.2)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(750, 0); ctx.lineTo(750, CONFIG.groundY); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.3)';
      ctx.font = '12px "JetBrains Mono"';
      ctx.fillText("DROP ZONE B", 760, 30);

      ctx.strokeStyle = '#facc15';
      ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.moveTo(0, CONFIG.groundY); ctx.lineTo(canvas.width, CONFIG.groundY); ctx.stroke();
      ctx.setLineDash([]);

      // Main Beam (Gantry)
      ctx.fillStyle = '#171717';
      ctx.fillRect(50, 40, 900, 20);
      ctx.strokeStyle = '#404040';
      ctx.strokeRect(50, 40, 900, 20);

      // Trolley
      ctx.fillStyle = '#404040';
      ctx.fillRect(crane.trolleyX - 25, 45, 50, 20);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(crane.trolleyX - 5, 45, 10, 20);

      // Cable
      ctx.strokeStyle = '#8a8a8a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(crane.trolleyX, 65);
      ctx.lineTo(crane.trolleyX, crane.hookY);
      ctx.stroke();

      // Hook/Magnet
      const magnetColor = crane.isMagnetActive ? '#ef4444' : '#404040';
      ctx.fillStyle = magnetColor;
      ctx.fillRect(crane.trolleyX - 15, crane.hookY, 30, 10);
      if (crane.isMagnetActive) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ef4444';
        ctx.strokeRect(crane.trolleyX - 15, crane.hookY, 30, 10);
        ctx.shadowBlur = 0;
      }

      // Cargo
      cargoList.forEach(cargo => {
        ctx.fillStyle = cargo.color;
        ctx.fillRect(cargo.x, cargo.y, cargo.width, cargo.height);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.strokeRect(cargo.x, cargo.y, cargo.width, cargo.height);
        
        // Cargo Details
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = '10px "JetBrains Mono"';
        ctx.fillText(cargo.label, cargo.x + 5, cargo.y + 15);
        
        // Industrial cross
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath(); ctx.moveTo(cargo.x, cargo.y); ctx.lineTo(cargo.x + 80, cargo.y + 50); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cargo.x + 80, cargo.y); ctx.lineTo(cargo.x, cargo.y + 50); ctx.stroke();
      });
    };

    const stop = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(stop);
  }, [update, crane, cargoList]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-neutral-900 border-x border-neutral-800">
      <div className="absolute top-8 left-8 flex flex-col gap-2 z-10">
        <h1 className="text-4xl font-black text-industrial-yellow tracking-tighter uppercase italic">KRAN</h1>
        <div className="flex items-center gap-2 font-mono text-[10px] text-neutral-500 uppercase tracking-widest">
          <div className={`w-2 h-2 rounded-full ${crane.isMagnetActive ? 'bg-red-500 animate-pulse' : 'bg-neutral-700'}`} />
          System: {crane.isMagnetActive ? 'Active' : 'Standby'}
        </div>
      </div>

      <div className="absolute top-8 right-8 flex flex-col items-end gap-1 z-10 font-mono text-xs text-neutral-400">
        <div>TROLLEY POS: {crane.trolleyX.toFixed(0)}mm</div>
        <div>HOOK LIFT: {crane.hookY.toFixed(0)}mm</div>
        <div>LOAD: {crane.attachedCargoId ? 'STABLE' : 'NULL'}</div>
      </div>

      <canvas
        ref={canvasRef}
        width={1000}
        height={700}
        className="rounded-lg shadow-2xl border border-neutral-800"
      />

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-8 bg-neutral-950/80 backdrop-blur border border-neutral-800 px-8 py-4 rounded-full">
         <div className="flex items-center gap-4">
            <div className="flex flex-col items-center">
                <div className="w-10 h-10 border border-neutral-700 rounded grid place-items-center mb-1 text-sm">↑</div>
                <span className="text-[10px] uppercase text-neutral-500">Lift</span>
            </div>
            <div className="flex flex-col items-center">
                <div className="w-10 h-10 border border-neutral-700 rounded grid place-items-center mb-1 text-sm">↓</div>
                <span className="text-[10px] uppercase text-neutral-500">Lower</span>
            </div>
            <div className="flex flex-col items-center">
                <div className="w-10 h-10 border border-neutral-700 rounded grid place-items-center mb-1 text-sm">←</div>
                <span className="text-[10px] uppercase text-neutral-500">Shift L</span>
            </div>
            <div className="flex flex-col items-center">
                <div className="w-10 h-10 border border-neutral-700 rounded grid place-items-center mb-1 text-sm">→</div>
                <span className="text-[10px] uppercase text-neutral-500">Shift R</span>
            </div>
         </div>
         <div className="h-8 w-px bg-neutral-800" />
         <div className="flex flex-col items-center">
            <div className={`w-20 h-10 border border-neutral-700 rounded grid place-items-center mb-1 text-[10px] uppercase font-bold ${crane.isMagnetActive ? 'bg-red-500/20 text-red-400 border-red-500/50' : ''}`}>SPACE</div>
            <span className="text-[10px] uppercase text-neutral-500">Magnet</span>
         </div>
      </div>
    </div>
  );
};
