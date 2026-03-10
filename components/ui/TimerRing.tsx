'use client';

import { useEffect, useState } from 'react';

interface TimerRingProps {
  duration: number; // seconds
  onExpire: () => void;
  paused?: boolean;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export default function TimerRing({
  duration,
  onExpire,
  paused = false,
  size = 80,
  strokeWidth = 6,
  color = '#ffd700',
}: TimerRingProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [expired, setExpired] = useState(false);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / duration;
  const strokeDashoffset = circumference * (1 - progress);

  const getColor = () => {
    if (progress > 0.6) return color;
    if (progress > 0.3) return '#ff6b35';
    return '#ff4757';
  };

  useEffect(() => {
    setTimeLeft(duration);
    setExpired(false);
  }, [duration]);

  useEffect(() => {
    if (paused || expired) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0.1) {
          clearInterval(interval);
          setExpired(true);
          onExpire();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [paused, expired, onExpire]);

  const dynamicColor = getColor();
  const isLow = progress <= 0.3;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="absolute top-0 left-0 -rotate-90">
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={dynamicColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 0.1s linear, stroke 0.3s ease' }}
        />
      </svg>
      <span
        className={`relative font-black text-xl ${isLow ? 'text-red-400 animate-bounce' : 'text-white'}`}
        style={{ fontSize: size * 0.28 }}
      >
        {Math.ceil(timeLeft)}
      </span>
    </div>
  );
}
