import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GameCanvas } from './components/GameCanvas';
import { DisplayWait } from './components/DisplayWait';
import { DisplayMain } from './components/DisplayMain';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-900 text-white font-sans overflow-hidden text-center">
        <Routes>
          {/* 1. 중계용 디스플레이 메인 */}
          <Route path="/display" element={<DisplayMain />} />
          
          {/* 1-1. 대기 화면 */}
          <Route path="/display/wait" element={<DisplayWait />} />
          
          {/* 1-2. 추첨 진행 화면 (기존 룰렛 로직 그대로) */}
          <Route path="/display/draw" element={<GameCanvas />} />

          {/* 기본 경로 설정 */}
          <Route path="/" element={<Navigate to="/display/wait" replace />} />
          <Route path="*" element={<Navigate to="/display/wait" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
