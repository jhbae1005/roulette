import { GameCanvas } from './components/GameCanvas';

function App() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4 font-sans">
      <header className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Roulette v2
        </h1>
        <p className="mt-2 text-gray-400">React + Planck.js Physics Engine Prototype</p>
      </header>

      <main className="w-full max-w-2xl">
        <GameCanvas />
      </main>

      <footer className="mt-12 text-gray-500 text-sm italic">
        디자인팀의 Figma를 기다리고 있습니다...
      </footer>
    </div>
  );
}

export default App;
