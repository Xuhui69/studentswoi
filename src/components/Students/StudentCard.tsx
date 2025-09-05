import React, { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, History, ShoppingCart, Trash2 } from 'lucide-react';
import { Student } from '../../types';
import Card from '../UI/Card';
import IconButton from '../UI/IconButton';

interface StudentCardProps {
  student: Student;
  onDelete: (student: Student) => void;
  onShowAddModal: (student: Student) => void;
  onShowDeductModal: (student: Student) => void;
  onShowHistory: (student: Student) => void;
  onShowShop: (student: Student) => void;
  // v1.3 头像上传
  onAvatarUpdate?: (studentId: string, avatar: string) => void;
  // 多选相关props
  isMultiSelectMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (studentId: string) => void;
  // 动画props
  showPointsAnimation?: { points: number; show: boolean };
}

const StudentCard: React.FC<StudentCardProps> = ({
  student,
  onDelete,
  onShowAddModal,
  onShowDeductModal,
  onShowHistory,
  onShowShop,
  onAvatarUpdate,
  isMultiSelectMode = false,
  isSelected = false,
  onToggleSelect,
  showPointsAnimation,
}) => {
  // v1.2 全新设计：性别主题色彩
  const isMale = student.gender === 'male';
  const themeColors = {
    border: isMale ? 'border-blue-300' : 'border-pink-300',
    gradient: isMale 
      ? 'bg-gradient-to-b from-blue-50 to-white' 
      : 'bg-gradient-to-b from-pink-50 to-white',
    avatarBg: isMale ? 'bg-blue-400' : 'bg-pink-400',
    avatarText: 'text-white',
    pointsColor: 'text-gray-700',
    totalPointsBg: 'bg-gradient-to-r from-green-100 to-emerald-100',
    availablePointsBg: 'bg-gradient-to-r from-purple-100 to-indigo-100',
  };

  // 获取姓名首字
  const getFirstChar = (name: string) => {
    return name.charAt(0);
  };

  // v1.3 头像上传处理
  const handleAvatarClick = () => {
    if (!onAvatarUpdate) return;
    
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.jpg,.jpeg,.png,image/jpeg,image/png';
    input.style.display = 'none';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      // 文件类型验证
      if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
        alert('请选择JPG或PNG格式的图片');
        return;
      }
      
      // 文件大小验证 (2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('图片大小不能超过2MB');
        return;
      }
      
      // 转换为base64
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        onAvatarUpdate(student.id, base64);
      };
      reader.onerror = () => {
        alert('图片读取失败，请重试');
      };
      reader.readAsDataURL(file);
    };
    
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  };

  return (
    <Card 
      className={`
        relative group transition-all duration-150 w-full max-w-[200px] mx-auto
        ${themeColors.border} border-2 ${themeColors.gradient}
        ${isSelected ? 'ring-2 ring-purple-400 scale-105' : 'hover:shadow-lg hover:-translate-y-1'}
      `}
    >
      {/* 多选复选框 */}
      {isMultiSelectMode && (
        <div className="absolute top-2 left-2 z-10">
          <button
            onClick={() => onToggleSelect?.(student.id)}
            className={`
              w-5 h-5 rounded border-2 flex items-center justify-center transition-all
              ${isSelected 
                ? 'bg-purple-600 border-purple-600 text-white' 
                : 'bg-white border-gray-300 hover:border-purple-400'
              }
            `}
          >
            {isSelected && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.3, duration: 0.2 }}
              >
                ✓
              </motion.div>
            )}
          </button>
        </div>
      )}

      {/* v1.2 新设计：顶部头像区域 */}
      <div className="flex flex-col items-center pt-4 pb-3">
        <div 
          className={`
            w-16 h-16 rounded-full ${themeColors.avatarBg} ${themeColors.avatarText}
            flex items-center justify-center text-2xl font-bold shadow-lg
            border-4 border-white cursor-pointer hover:opacity-80 transition-opacity
            relative group
          `}
          onClick={handleAvatarClick}
          title="点击上传头像"
        >
          {student.avatar ? (
            <img 
              src={student.avatar} 
              alt={student.name} 
              className="w-full h-full rounded-full object-cover" 
            />
          ) : (
            getFirstChar(student.name)
          )}
          {/* 上传提示覆盖层 */}
          {onAvatarUpdate && (
            <div className="absolute inset-0 rounded-full bg-black bg-opacity-40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white text-xs font-medium">上传</span>
            </div>
          )}
        </div>
        <h3 className="font-bold text-gray-900 mt-2 text-lg">{student.name}</h3>
        {student.groupId && (
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full mt-1">
            已分组
          </span>
        )}
      </div>

      {/* v1.4 积分信息区域 - 紧凑设计 */}
      <div className="px-3 pb-2 space-y-1">
        <div className={`${themeColors.totalPointsBg} p-2 rounded text-xs`}>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">总分</span>
            <span className="font-bold text-green-700">{student.totalPoints}</span>
          </div>
        </div>
        
        <div className={`${themeColors.availablePointsBg} p-2 rounded text-xs`}>
          <div className="flex items-center justify-between">
            <span className="text-gray-600">可用</span>
            <span className="font-bold text-purple-700">{student.availablePoints}</span>
          </div>
        </div>
      </div>

      {/* v2.1 操作按钮区域 - 水平排列，仅图标带tooltip */}
      <div className="px-3 pb-3">
        <div className="flex justify-center gap-2">
          <IconButton
            icon={Plus}
            onClick={() => onShowAddModal(student)}
            title="加分"
            variant="success"
            className="w-9 h-9"
          />
          <IconButton
            icon={Minus}
            onClick={() => onShowDeductModal(student)}
            title="扣分"
            variant="danger"
            className="w-9 h-9"
          />
          <IconButton
            icon={History}
            onClick={() => onShowHistory(student)}
            title="积分记录"
            variant="secondary"
            className="w-9 h-9"
          />
          <IconButton
            icon={ShoppingCart}
            onClick={() => onShowShop(student)}
            title="个人商店"
            variant="secondary"
            className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 w-9 h-9"
          />
        </div>
        
        {/* 删除按钮 - hover时显示 */}
        <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
          <IconButton
            icon={Trash2}
            onClick={() => onDelete(student)}
            title="删除学生"
            variant="danger"
            className="w-8 h-8"
          />
        </div>
      </div>

      {/* 积分变化动画 */}
      <AnimatePresence>
        {showPointsAnimation?.show && (
          <motion.div
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ 
              opacity: 0, 
              y: showPointsAnimation.points > 0 ? -50 : 50,
              scale: 1.2
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`
              absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
              text-2xl font-bold pointer-events-none z-20
              ${showPointsAnimation.points > 0 ? 'text-green-600' : 'text-red-600'}
            `}
          >
            {showPointsAnimation.points > 0 ? '+' : ''}{showPointsAnimation.points}分
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
};

// v1.3 性能优化：使用React.memo避免不必要的重渲染
export default memo(StudentCard);