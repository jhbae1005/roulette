import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { stages } from '../data/maps';
import type { StageDef } from '../data/maps';
import type { MapEntity } from '../types/MapEntity.type';

export const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine>(new GameEngine());
  
  // 렌더링 루프용 Ref (재렌더링을 유발하지 않음)
  const cameraYRef = useRef(0);
  // UI 표시용 State
  const [displayCameraY, setDisplayCameraY] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  
  const currentStage: StageDef = stages[0]; 
  const SCALE = 30;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      // 1. 물리 엔진 업데이트
      if (!isGameOver) {
        engineRef.current.update();
        if (engineRef.current.isGoalReached()) {
          setIsGameOver(true);
        }
      }
      
      const pos = engineRef.current.getMarblePos();
      
      // 2. 카메라 로직 (Ref 업데이트)
      if (!isGameOver && pos && pos.y > 300) {
        cameraYRef.current = pos.y - 300;
        // UI 표시용 state는 매 프레임 업데이트하되 루프에는 영향을 주지 않음
        setDisplayCameraY(Math.round(cameraYRef.current));
      }

      // 3. 그리기
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(0, -cameraYRef.current);

      currentStage.entities?.forEach((entity: MapEntity) => {
        ctx.save();
        ctx.translate(entity.position.x * SCALE, entity.position.y * SCALE);
        
        if (entity.shape.type === 'polyline') {
          ctx.beginPath();
          ctx.strokeStyle = '#9CA3AF';
          ctx.lineWidth = 2;
          entity.shape.points.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p[0] * SCALE, p[1] * SCALE);
            else ctx.lineTo(p[0] * SCALE, p[1] * SCALE);
          });
          ctx.stroke();
        } else if (entity.shape.type === 'box') {
          ctx.rotate(entity.shape.rotation);
          ctx.fillStyle = '#4B5563';
          ctx.fillRect(-entity.shape.width/2*SCALE, -entity.shape.height/2*SCALE, entity.shape.width*SCALE, entity.shape.height*SCALE);
        } else if (entity.shape.type === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, entity.shape.radius * SCALE, 0, Math.PI * 2);
          ctx.fillStyle = '#6B7280';
          ctx.fill();
        }
        ctx.restore();
      });

      if (pos) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#F87171';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
      }
      
      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isGameOver]); // cameraY를 의존성에서 제거하여 루프 중첩 방지

  const handleRestart = () => {
    engineRef.current.reset();
    cameraYRef.current = 0;
    setDisplayCameraY(0);
    setIsGameOver(false);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (isGameOver) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = (e.clientY - rect.top) + cameraYRef.current;
      engineRef.current.spawnMarble(x, y);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 relative">
      {/* 카메라 Y를 항상 볼 수 있게 배치 */}
      <div className="bg-gray-800 p-4 rounded-xl text-sm text-gray-300 flex gap-6 shadow-inner border border-gray-700">
        <div className="flex flex-col">
          <span className="text-xs uppercase text-gray-500 font-bold">Stage</span>
          <span className="text-white font-semibold">{currentStage.title}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs uppercase text-gray-500 font-bold">Camera Y</span>
          <span className="text-blue-400 font-mono text-lg">{displayCameraY}px</span>
        </div>
        <div className="flex flex-col">
          <span className="text-xs uppercase text-gray-500 font-bold">Status</span>
          <span className={isGameOver ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>
            {isGameOver ? 'FINISHED' : 'RUNNING'}
          </span>
        </div>
      </div>

      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          onClick={handleCanvasClick}
          className="bg-black border-4 border-gray-800 rounded-2xl cursor-crosshair shadow-2xl transition-all duration-300 group-hover:border-gray-700"
        />
        
        {isGameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm rounded-2xl animate-in zoom-in duration-300">
            <h2 className="text-5xl font-black text-white mb-8 tracking-tighter">GOAL REACHED! 🏁</h2>
            <button
              onClick={handleRestart}
              className="px-10 py-5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-2xl font-black text-2xl transition-all hover:scale-110 active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.4)]"
            >
              CLICK TO RESTART
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
