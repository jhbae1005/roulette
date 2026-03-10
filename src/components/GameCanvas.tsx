import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from '../engine/GameEngine';
import type { MarbleState } from '../engine/GameEngine';
import { stages } from '../data/maps';
import type { StageDef } from '../data/maps';
import type { MapEntity } from '../types/MapEntity.type';

interface Participant {
  id: string;
  name: string;
  count: number;
}

interface GameCanvasProps {
  initialMode?: 'wait' | 'draw';
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ initialMode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine>(new GameEngine());
  
  const cameraYRef = useRef(0);
  const [displayCameraY, setDisplayCameraY] = useState(0);
  const [winner, setWinner] = useState<MarbleState | null>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  
  // URL 경로(initialMode)에 따라 초기 시작 여부 결정
  const [isStarted, setIsStarted] = useState(initialMode === 'draw');

  const [participants, setParticipants] = useState<Participant[]>([
    { id: '1', name: 'Player 1', count: 1 },
    { id: '2', name: 'Player 2', count: 1 }
  ]);
  const [newName, setNewName] = useState('');
  const [newCount, setNewCount] = useState(1);

  const currentStage: StageDef = stages[0]; 
  const SCALE = 30;

  const syncMarblesWithParticipants = useCallback(() => {
    if (isStarted && !isGameOver) return; 

    engineRef.current.clearMarbles();
    participants.forEach((p, idx) => {
      const color = `hsl(${(idx * 137.5) % 360}, 70%, 60%)`;
      for (let i = 0; i < p.count; i++) {
        const startX = 13 + (Math.random() * 2 - 1); 
        const startY = 3 + (i * 1.2); 
        engineRef.current.spawnMarble(p.name, color, startX * SCALE, startY * SCALE);
      }
    });
    
    cameraYRef.current = 0;
    setDisplayCameraY(0);
  }, [participants, isStarted, isGameOver]);

  useEffect(() => {
    syncMarblesWithParticipants();
  }, [syncMarblesWithParticipants]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const render = () => {
      if (isStarted && !isGameOver) {
        engineRef.current.update();
        const firstPlace = engineRef.current.getWinner();
        if (firstPlace) {
          setWinner(firstPlace);
          setIsGameOver(true);
        }
      }
      
      const marbles = engineRef.current.getMarblesData();
      
      if (isStarted && marbles.length > 0 && !isGameOver) {
        const maxY = Math.max(...marbles.map(m => m.y));
        if (maxY > 300) {
          cameraYRef.current = maxY - 300;
          setDisplayCameraY(Math.round(cameraYRef.current));
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(0, -cameraYRef.current);

      currentStage.entities?.forEach((entity: MapEntity) => {
        ctx.save();
        ctx.translate(entity.position.x * SCALE, entity.position.y * SCALE);
        if (entity.shape.type === 'polyline') {
          ctx.beginPath();
          ctx.strokeStyle = '#4B5563';
          ctx.lineWidth = 2;
          entity.shape.points.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p[0] * SCALE, p[1] * SCALE);
            else ctx.lineTo(p[0] * SCALE, p[1] * SCALE);
          });
          ctx.stroke();
        } else if (entity.shape.type === 'box') {
          ctx.rotate(entity.shape.rotation);
          ctx.fillStyle = '#374151';
          ctx.fillRect(-entity.shape.width/2*SCALE, -entity.shape.height/2*SCALE, entity.shape.width*SCALE, entity.shape.height*SCALE);
        } else if (entity.shape.type === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, entity.shape.radius * SCALE, 0, Math.PI * 2);
          ctx.fillStyle = '#374151';
          ctx.fill();
        }
        ctx.restore();
      });

      marbles.forEach(m => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(m.x, m.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'white';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(m.name, m.x, m.y - 12);
        ctx.restore();
      });
      
      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isStarted, isGameOver]);

  const addParticipant = () => {
    if (!newName) return;
    setParticipants([...participants, { id: Date.now().toString(), name: newName, count: Math.min(newCount, 10) }]);
    setNewName('');
    setNewCount(1);
  };

  const removeParticipant = (id: string) => {
    setParticipants(participants.filter(p => p.id !== id));
  };

  const startGame = () => {
    if (participants.length === 0) return;
    setIsStarted(true);
    setIsGameOver(false);
    setWinner(null);
  };

  const resetGame = () => {
    setIsStarted(false);
    setIsGameOver(false);
    setWinner(null);
    syncMarblesWithParticipants();
  };

  return (
    <div className="flex flex-row items-start justify-center gap-8 w-full p-8">
      <div className="w-80 bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-700">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
          👥 참가자 설정
        </h2>
        
        <div className="flex flex-col gap-3 mb-6 bg-gray-900/50 p-4 rounded-xl">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="이름"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-sm text-white"
            />
            <input
              type="number"
              min="1"
              max="10"
              value={newCount}
              onChange={(e) => setNewCount(parseInt(e.target.value))}
              className="w-16 bg-gray-800 border border-gray-600 rounded-lg px-2 py-2 text-sm text-center text-white"
            />
          </div>
          <button
            onClick={addParticipant}
            className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded-lg font-bold text-white transition-colors"
          >
            추가하기
          </button>
        </div>

        <div className="max-h-64 overflow-y-auto mb-6 pr-2 custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs uppercase border-b border-gray-700">
                <th className="pb-2">참가자</th>
                <th className="pb-2 text-center">개수</th>
                <th className="pb-2 text-right">관리</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p) => (
                <tr key={p.id} className="border-b border-gray-700/50">
                  <td className="py-3 font-medium text-white">{p.name}</td>
                  <td className="py-3 text-center text-blue-400 font-mono">{p.count}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => removeParticipant(p.id)} className="text-gray-500 hover:text-red-400">
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          onClick={startGame}
          disabled={participants.length === 0 || isStarted}
          className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-30 py-4 rounded-xl font-bold text-xl text-white shadow-lg transition-all"
        >
          {isStarted ? '경기 진행 중...' : '게임 시작! 🏁'}
        </button>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="bg-gray-800 p-4 rounded-xl text-sm text-gray-300 flex gap-6 shadow-inner border border-gray-700 w-full justify-between">
          <div className="flex gap-6">
            <div className="flex flex-col">
              <span className="text-xs uppercase text-gray-500 font-bold">Camera Y</span>
              <span className="text-blue-400 font-mono text-lg">{displayCameraY}px</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs uppercase text-gray-500 font-bold">Status</span>
              <span className={isGameOver ? 'text-red-400' : isStarted ? 'text-green-400' : 'text-yellow-500'}>
                {isGameOver ? 'FINISHED' : isStarted ? 'RUNNING' : 'WAITING'}
              </span>
            </div>
          </div>
          {winner && (
            <div className="flex flex-col items-end text-white">
              <span className="text-xs text-yellow-500 font-bold">WINNER!</span>
              <span className="font-bold text-lg">{winner.name}</span>
            </div>
          )}
        </div>

        <div className="relative group">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="bg-black border-4 border-gray-800 rounded-2xl shadow-2xl"
          />
          
          {isGameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 rounded-2xl">
              <div className="bg-gray-800 p-8 rounded-3xl border-4 border-yellow-500 text-center">
                <span className="text-xl mb-2 block text-white">🏆 우승자 탄생!</span>
                <h2 className="text-5xl font-black text-white mb-8">{winner?.name}</h2>
                <button
                  onClick={resetGame}
                  className="px-10 py-5 bg-yellow-500 hover:bg-yellow-400 text-black rounded-2xl font-bold text-2xl transition-all"
                >
                  NEXT GAME
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
