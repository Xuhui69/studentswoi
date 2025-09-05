import React from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  padding?: 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  onClick,
  padding = 'md',
}) => {
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const baseClasses = `
    bg-white rounded-xl border border-gray-100 shadow-sm
    ${paddingClasses[padding]}
    ${onClick ? 'cursor-pointer' : ''}
    ${hover ? 'transition-all duration-200' : ''}
    ${className}
  `;

  const Component = hover || onClick ? motion.div : 'div';

  return (
    <Component
      className={baseClasses}
      onClick={onClick}
      {...(hover || onClick ? {
        whileHover: { scale: 1.02, boxShadow: '0 8px 24px rgba(139, 92, 246, 0.15)' },
        whileTap: onClick ? { scale: 0.98 } : undefined,
      } : {})}
    >
      {children}
    </Component>
  );
};

export default Card;