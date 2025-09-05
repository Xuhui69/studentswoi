import React, { useState, memo } from 'react';
import { Plus, Minus, Users } from 'lucide-react';
import { Student } from '../../types';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';

interface BatchPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'add' | 'deduct';
  selectedStudents: Student[];
  onConfirm: (points: number, reason: string) => void;
}

const BatchPointsModal: React.FC<BatchPointsModalProps> = ({
  isOpen,
  onClose,
  type,
  selectedStudents,
  onConfirm,
}) => {
  const [points, setPoints] = useState('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const pointsValue = parseInt(points);
    
    if (isNaN(pointsValue) || pointsValue === 0) {
      alert('请输入有效的分值');
      return;
    }

    if (!reason.trim()) {
      alert('请输入操作原因');
      return;
    }

    if (type === 'add' && pointsValue < 0) {
      alert('加分操作请输入正数');
      return;
    }

    if (type === 'deduct' && pointsValue > 0) {
      alert('减分操作请输入负数或正数（系统将自动转为负数）');
    }

    setIsSubmitting(true);
    try {
      const finalPoints = type === 'deduct' && pointsValue > 0 ? -pointsValue : pointsValue;
      await onConfirm(finalPoints, reason.trim());
      
      // 重置表单
      setPoints('');
      setReason('');
      onClose();
    } catch (error) {
      console.error('批量操作失败:', error);
      alert('操作失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setPoints('');
    setReason('');
    onClose();
  };

  const displayPoints = type === 'deduct' && parseInt(points) > 0 
    ? -parseInt(points) 
    : parseInt(points) || 0;

  const isAddMode = type === 'add';

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title={`批量${isAddMode ? '加分' : '减分'}设置`}
      size="md"
    >
      <div className="space-y-6">
        {/* 选中学生信息 */}
        <Card className={`${isAddMode ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-full ${isAddMode ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                {isAddMode ? <Plus className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
              </div>
              <div>
                <h4 className="font-medium text-gray-900">
                  批量{isAddMode ? '加分' : '减分'}操作
                </h4>
                <p className="text-sm text-gray-600">
                  已选择 {selectedStudents.length} 名学生
                </p>
              </div>
            </div>
            
            {/* 学生名单 */}
            <div className="flex flex-wrap gap-2">
              {selectedStudents.slice(0, 10).map((student) => (
                <span 
                  key={student.id}
                  className="px-2 py-1 bg-white rounded-full text-xs border"
                >
                  {student.name}
                </span>
              ))}
              {selectedStudents.length > 10 && (
                <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                  +{selectedStudents.length - 10}人
                </span>
              )}
            </div>
          </div>
        </Card>

        {/* 操作表单 */}
        <div className="space-y-4">
          <Input
            label={`${isAddMode ? '加分' : '减分'}分值`}
            type="number"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            placeholder={`请输入${isAddMode ? '正整数' : '分值（正数将自动转为负数）'}`}
            required
          />

          <Input
            label="操作原因"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={`请输入${isAddMode ? '加分' : '减分'}原因`}
            required
          />

          {/* 预览 */}
          {points && reason && (
            <Card className="bg-gray-50 border-gray-200">
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-700">操作预览</span>
                  </div>
                  <div className={`text-lg font-bold ${displayPoints > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {displayPoints > 0 ? '+' : ''}{displayPoints}分
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  将为 {selectedStudents.length} 名学生各{isAddMode ? '加' : '减'} {Math.abs(displayPoints)} 分
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  原因：{reason}
                </p>
              </div>
            </Card>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-3 pt-4 border-t">
          <Button variant="secondary" onClick={handleClose} className="flex-1">
            取消
          </Button>
          <Button 
            variant={isAddMode ? "success" : "danger"}
            onClick={handleSubmit} 
            disabled={!points || !reason || isSubmitting}
            className="flex-1"
            loading={isSubmitting}
          >
            {isSubmitting 
              ? `${isAddMode ? '加分' : '减分'}中...` 
              : `确认${isAddMode ? '加分' : '减分'}`
            }
          </Button>
        </div>
      </div>
    </Modal>
  );
};

// v1.3 性能优化：使用React.memo避免不必要的重渲染
export default memo(BatchPointsModal);