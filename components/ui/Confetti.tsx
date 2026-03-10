'use client';

import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  x: number;
  color: string;
  dur: number;
  delay: number;
  size: number;
  shape: 'square' | 'circle' | 'triangle';
}

const COLORS = ['#ff6b35', '#ffd700', '#4ecdc4', '#6bcb77', '#a855f7', '#ff4757', '#00b4d8'];

export default function Confetti({ count = 80 }: { count?: number }) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const newPieces: ConfettiPiece[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      dur: 2.5 + Math.random() * 2,
      delay: Math.random() * 2,
      size: 6 + Math.random() * 8,
      shape: (['square', 'circle', 'triangle'] as const)[Math.floor(Math.random() * 3)],
    }));
    setPieces(newPieces);
  }, [count]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map(p => (
        <div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: '-20px',
            width: p.size,
            height: p.size,
            background: p.shape !== 'triangle' ? p.color : 'transparent',
            borderRadius: p.shape === 'circle' ? '50%' : p.shape === 'square' ? '2px' : 0,
            borderLeft: p.shape === 'triangle' ? `${p.size / 2}px solid transparent` : undefined,
            borderRight: p.shape === 'triangle' ? `${p.size / 2}px solid transparent` : undefined,
            borderBottom: p.shape === 'triangle' ? `${p.size}px solid ${p.color}` : undefined,
            animation: `confettiFall ${p.dur}s ease ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
}
