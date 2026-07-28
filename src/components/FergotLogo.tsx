import React, { useState } from 'react';
import logoImg from '../assets/images/logo.png';

interface FergotLogoProps {
  className?: string;
  height?: number;
}

export const FergotLogo: React.FC<FergotLogoProps> = ({ className = '', height = 48 }) => {
  const [currentSrc, setCurrentSrc] = useState<string>(logoImg);

  return (
    <div className={`flex items-center ${className}`}>
      <img
        src={currentSrc}
        alt="FERGOT INDUSTRIA FERRETERA"
        style={{ height: `${height}px`, width: 'auto' }}
        className="object-contain select-none max-w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
        onError={() => {
          if (currentSrc !== '/logo.png') {
            setCurrentSrc('/logo.png');
          } else if (currentSrc !== '/logo.svg') {
            setCurrentSrc('/logo.svg');
          }
        }}
      />
    </div>
  );
};

