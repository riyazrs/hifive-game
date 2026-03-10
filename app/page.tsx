'use client';

import dynamic from 'next/dynamic';

const GameController = dynamic(() => import('@/components/GameController'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce">✋</div>
        <p className="text-white/60 text-lg">Loading HiFive...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  return <GameController />;
}
