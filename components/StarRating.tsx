
import React, { useState } from 'react';

interface StarRatingProps {
  rating: number;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
}

const StarRating: React.FC<StarRatingProps> = ({ rating, onChange, size = 'md', readonly = false }) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  };

  const currentRating = hoverRating !== null ? hoverRating : rating;

  const handleMouseMove = (e: React.MouseEvent, index: number) => {
    if (readonly) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    setHoverRating(index + (isHalf ? 0.5 : 1));
  };

  const handleMouseLeave = () => {
    setHoverRating(null);
  };

  const handleClick = (e: React.MouseEvent, index: number) => {
    if (readonly || !onChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    onChange(index + (isHalf ? 0.5 : 1));
  };

  return (
    <div 
      className={`flex items-center gap-0.5 ${readonly ? '' : 'cursor-pointer'}`}
      onMouseLeave={handleMouseLeave}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const full = currentRating >= index + 1;
        const half = currentRating >= index + 0.5 && !full;

        return (
          <div
            key={index}
            className={`${starSizes[size]} relative text-slate-700`}
            onMouseMove={(e) => handleMouseMove(e, index)}
            onClick={(e) => handleClick(e, index)}
          >
            {/* Background star */}
            <svg className="w-full h-full fill-slate-800" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-5-4.87 6.91-1.01L12 2z" />
            </svg>
            
            {/* Foreground star (filled) */}
            <div 
              className="absolute inset-0 overflow-hidden" 
              style={{ width: full ? '100%' : half ? '50%' : '0%' }}
            >
              <svg className="w-full h-full fill-amber-400" viewBox="0 0 24 24" style={{ width: size === 'sm' ? '1rem' : size === 'md' ? '1.5rem' : '2rem' }}>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14l-5-4.87 6.91-1.01L12 2z" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StarRating;
