import React from 'react';
import PngLogo from '../../NowasteLogo.png';
// WebP optional; fallback to PNG if missing

interface BrandLogoProps {
  className?: string;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-16 w-auto' }) => {
  return (
    <img src={PngLogo} alt="NoWasté" className={className} />
  );
};

export default BrandLogo;


