import React, { memo } from 'react';
import { LucideIcon } from 'lucide-react';

interface IconButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  title?: string;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  disabled?: boolean;
  className?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
  icon: Icon,
  onClick,
  title,
  variant = 'secondary',
  disabled = false,
  className = '',
}) => {
  // v1.4 设计：固定32x32px尺寸，纯图标显示
  const baseClasses = 'w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variantClasses = {
    primary: 'bg-purple-600 text-white hover:bg-purple-700 focus:ring-purple-500',
    secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900 focus:ring-gray-400',
    success: 'bg-green-100 text-green-700 hover:bg-green-200 hover:text-green-800 focus:ring-green-500',
    danger: 'bg-red-100 text-red-700 hover:bg-red-200 hover:text-red-800 focus:ring-red-500',
    ghost: 'text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:ring-gray-400',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
};

// v1.4 性能优化：使用React.memo避免不必要的重渲染
export default memo(IconButton);