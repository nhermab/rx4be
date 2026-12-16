import React from 'react';
import { useJourney } from '../context/JourneyContext';
import { ContinuityCategory } from '../types/journey';

interface ContinuityValueProps {
  category: ContinuityCategory;
  children: React.ReactNode;
  lightSurface?: boolean;
  className?: string;
  title?: string;
}

export const ContinuityValue: React.FC<ContinuityValueProps> = ({
  category,
  children,
  lightSurface = false,
  className = '',
  title,
}) => {
  const { isContinuityActive, setHoveredContinuity } = useJourney();
  const active = isContinuityActive(category);

  const activeClass =
    category === 'identity'
      ? lightSurface
        ? 'continuity-identity-light'
        : 'continuity-identity'
      : category === 'order'
      ? lightSurface
        ? 'continuity-order-light'
        : 'continuity-order'
      : lightSurface
      ? 'continuity-alert-light'
      : 'continuity-alert';

  return (
    <span
      onMouseEnter={() => setHoveredContinuity(category)}
      onMouseLeave={() => setHoveredContinuity(null)}
      title={title}
      className={`inline-flex items-center rounded px-1.5 py-0.5 border transition-all duration-200 ${
        active ? activeClass : 'border-transparent'
      } ${className}`}
    >
      {children}
    </span>
  );
};
