import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { User, Crown, Star } from 'lucide-react';
import { Student } from '../../types';
import { motion } from 'framer-motion';

interface DraggableStudentCardProps {
  student: Student;
  groupId?: string;
  onDoubleClick: (student: Student) => void;
  rank?: number;
}

const DraggableStudentCard: React.FC<DraggableStudentCardProps> = ({
  student,
  groupId,
  onDoubleClick,
  rank,
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `student-${student.id}`,
    data: {
      type: 'student',
      student,
      sourceGroupId: groupId,
    },
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-4 h-4 text-yellow-500" />;
    if (rank <= 3) return <Star className="w-4 h-4 text-orange-500" />;
    return null;
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onDoubleClick={() => onDoubleClick(student)}
      className={`
        relative bg-white rounded-lg p-3 border-2 transition-all duration-200 cursor-pointer
        ${isDragging 
          ? 'border-purple-400 shadow-lg scale-105 z-50' 
          : 'border-gray-200 hover:border-purple-300 hover:shadow-md'
        }
        ${student.gender === 'male' ? 'bg-blue-50' : 'bg-pink-50'}
      `}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {rank && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
          {rank <= 3 ? getRankIcon(rank) : rank}
        </div>
      )}
      
      <div className="flex flex-col items-center gap-2">
        {/* 头像 */}
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center overflow-hidden
          ${student.gender === 'male' 
            ? 'bg-blue-100 text-blue-600' 
            : 'bg-pink-100 text-pink-600'
          }
        `}>
          {student.avatar ? (
            <img 
              src={student.avatar} 
              alt={student.name}
              className="w-10 h-10 rounded-full object-cover"
              onError={(e) => {
                // 头像加载失败时的回退处理
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.setAttribute('style', 'display: block');
              }}
            />
          ) : null}
          <User 
            className="w-6 h-6" 
            style={{ display: student.avatar ? 'none' : 'block' }}
          />
        </div>
        
        {/* 姓名 */}
        <div className="text-center">
          <p 
            className="font-medium text-gray-900 text-sm truncate w-16" 
            title={`${student.name} (${student.gender === 'male' ? '男' : '女'})`}
          >
            {student.name}
          </p>
          <p className="text-xs text-purple-600 font-bold">
            总分: {student.totalPoints}
          </p>
          {student.availablePoints !== student.totalPoints && (
            <p className="text-xs text-green-600">
              可用: {student.availablePoints}
            </p>
          )}
        </div>
      </div>
      
      {/* 拖拽指示器 */}
      {isDragging && (
        <div className="absolute inset-0 bg-purple-100 bg-opacity-50 rounded-lg border-2 border-dashed border-purple-400" />
      )}
    </motion.div>
  );
};

export default DraggableStudentCard;