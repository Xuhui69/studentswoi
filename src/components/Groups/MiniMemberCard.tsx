import React, { memo } from 'react';
import { Student } from '../../types';

interface MiniMemberCardProps {
  student: Student;
  onClick?: (student: Student) => void;
  showPoints?: boolean;
  isSelected?: boolean;
}

const MiniMemberCard: React.FC<MiniMemberCardProps> = ({
  student,
  onClick,
  showPoints = true,
  isSelected = false,
}) => {
  // 获取姓名首字
  const getFirstChar = (name: string) => {
    return name.charAt(0);
  };

  // v1.2 性别主题色彩
  const isMale = student.gender === 'male';
  const themeColors = {
    avatarBg: isMale ? 'bg-blue-400' : 'bg-pink-400',
    avatarText: 'text-white',
    borderColor: isMale ? 'border-blue-200' : 'border-pink-200',
  };

  return (
    <div
      className={`
        relative p-2 rounded-lg border-2 cursor-pointer transition-all duration-150
        ${themeColors.borderColor} hover:shadow-md hover:-translate-y-0.5
        ${isSelected ? 'ring-2 ring-purple-400 scale-105' : ''}
        ${onClick ? 'cursor-pointer' : 'cursor-default'}
        bg-white
      `}
      onClick={() => onClick?.(student)}
      title={`${student.name} - 可用积分: ${student.availablePoints}`}
    >
      {/* 头像 */}
      <div className="flex flex-col items-center">
        <div className={`
          w-8 h-8 rounded-full ${themeColors.avatarBg} ${themeColors.avatarText}
          flex items-center justify-center text-sm font-bold
          border-2 border-white shadow-sm
        `}>
          {student.avatar ? (
            <img 
              src={student.avatar} 
              alt={student.name} 
              className="w-full h-full rounded-full object-cover" 
            />
          ) : (
            getFirstChar(student.name)
          )}
        </div>
        
        {/* 姓名 */}
        <p className="text-xs font-medium text-gray-900 mt-1 text-center truncate w-full">
          {student.name}
        </p>
        
        {/* 可用积分 */}
        {showPoints && (
          <div className="mt-1 px-1.5 py-0.5 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full">
            <span className="text-xs font-bold text-purple-700">
              {student.availablePoints}分
            </span>
          </div>
        )}
        
        {/* 分组状态 */}
        {student.groupId && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white" />
        )}
      </div>
    </div>
  );
};

// v1.3 性能优化：使用React.memo避免不必要的重渲染
export default memo(MiniMemberCard);