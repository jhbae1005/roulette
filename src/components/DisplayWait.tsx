import React, { useState, useEffect } from 'react';

export const DisplayWait: React.FC = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-between p-16 bg-gray-900 text-white">
      {/* 1. 이벤트 정보 */}
      <div className="space-y-4">
        <h1 className="text-6xl font-black">마블 룰렛 추첨 이벤트</h1>
        <div className="text-3xl text-gray-400">
          {now.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        <div className="text-5xl font-mono font-bold text-blue-400">
          {now.toLocaleTimeString('ko-KR', { hour12: false })}
        </div>
      </div>

      {/* 2. 대기 애니메이션 */}
      <div className="flex flex-col items-center gap-4">
        <div className="text-2xl animate-pulse text-blue-300 italic">잠시 후 추첨이 시작됩니다...</div>
        <div className="flex gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-4 h-4 bg-blue-500 rounded-full animate-bounce" />
        </div>
      </div>

      {/* 3. 참여 통계 (2열 표 형태 느낌) */}
      <div className="w-full max-w-4xl grid grid-cols-2 gap-8">
        <div className="bg-gray-800 p-10 rounded-3xl border border-gray-700">
          <div className="text-gray-500 uppercase text-sm font-bold tracking-widest mb-2">Total Participants</div>
          <div className="text-7xl font-black font-mono">1,250</div>
        </div>
        <div className="bg-gray-800 p-10 rounded-3xl border border-gray-700">
          <div className="text-gray-500 uppercase text-sm font-bold tracking-widest mb-2">Total Footprints</div>
          <div className="text-7xl font-black font-mono">3,482</div>
        </div>
      </div>
    </div>
  );
};
