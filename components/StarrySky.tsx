import React, { useImperativeHandle, useRef, forwardRef } from 'react';

// Star properties for the background
interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  animationDelay: string;
  animationDuration: string;
}

const createBackgroundStars = (count: number): Star[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    animationDelay: `${Math.random() * 5}s`,
    animationDuration: `${Math.random() * 3 + 2}s`,
  }));
};

export interface StarrySkyRef {
  triggerSprinkles: (targetElement: HTMLElement) => void;
}

const StarrySky = forwardRef<StarrySkyRef, {}>((props, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const backgroundStars = useRef<Star[]>(createBackgroundStars(100)).current;

  useImperativeHandle(ref, () => ({
    triggerSprinkles: (targetElement) => {
      if (!containerRef.current) return;

      const rect = targetElement.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      const sprinkleCount = 8;

      for (let i = 0; i < sprinkleCount; i++) {
        const star = document.createElement('div');
        star.className = 'sprinkle-star';

        const size = Math.random() * 3 + 1;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${originX}px`;
        star.style.top = `${originY}px`;
        
        const angle = Math.random() * 360;
        const radius = Math.random() * 60 + 20;
        const dx = Math.cos(angle * Math.PI / 180) * radius;
        const dy = Math.sin(angle * Math.PI / 180) * radius;

        star.style.setProperty('--dx', `${dx}px`);
        star.style.setProperty('--dy', `${dy}px`);
        
        star.onanimationend = () => {
          star.remove();
        };

        containerRef.current.appendChild(star);
      }
    },
  }));

  return (
    <div ref={containerRef} className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none">
      {backgroundStars.map(star => (
        <div
          key={star.id}
          className="star"
          style={{
            left: `${star.x}vw`,
            top: `${star.y}vh`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.animationDelay,
            animationDuration: star.animationDuration,
          }}
        />
      ))}
    </div>
  );
});

export default StarrySky;
