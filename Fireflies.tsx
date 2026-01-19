
import React from 'react';

const Fireflies: React.FC = () => {
  const fireflies = Array.from({ length: 15 });
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[9999]">
      {fireflies.map((_, i) => (
        <div
          key={i}
          className="firefly"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            width: `${Math.random() * 4 + 2}px`,
            height: `${Math.random() * 4 + 2}px`,
            animationDuration: `${Math.random() * 10 + 5}s`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        />
      ))}
    </div>
  );
};

export default Fireflies;
