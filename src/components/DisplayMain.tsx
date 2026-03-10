import React, { useState, useEffect } from 'react';

export const DisplayMain: React.FC = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-black text-white p-12">
      <div className="border-4 border-gray-800 p-20 rounded-[4rem] text-center space-y-10">
        <h2 className="text-2xl font-bold text-gray-500 tracking-[0.5em] uppercase">Broadcasting Mode</h2>
        <h1 className="text-9xl font-black tracking-tighter italic">Haneul-Tech</h1>
        <div className="text-4xl font-mono text-blue-500">{now.toLocaleTimeString('ko-KR', { hour12: false })}</div>
        <div className="pt-10 flex flex-col gap-2">
          <div className="text-gray-400 uppercase tracking-widest text-sm">System Status</div>
          <div className="flex items-center justify-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <span className="text-green-500 font-bold tracking-widest uppercase">Live Connection Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};
