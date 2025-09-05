import React, { useState, useEffect, useMemo } from 'react';
import { Minus, AlertTriangle, BookOpen, Award, Heart, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Student, PointRule } from '../../types';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Input from '../UI/Input';
import Card from '../UI/Card';
import { useRuleStore } from '../../stores/useRuleStore';
import { useStudentStore } from '../../stores/useStudentStore';
import { useHistoryStore } from '../../stores/useHistoryStore';

interface PointsDeductModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onSuccess?: (points: number) => void;
}

const PointsDeductModal: React.FC<PointsDeductModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'study' | 'discipline' | 'hygiene' | 'honor' | 'other'>('all');
  const [selectedRule, setSelectedRule] = useState<PointRule | null>(null);
  const [customPoints, setCustomPoints] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [mode, setMode] = useState<'preset' | 'custom'>('preset');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { rules, loadRules, subscribeToChanges } = useRuleStore();
  const { addPoints } = useStudentStore();
  const { addHistory } = useHistoryStore();

  // 过滤减分规则
  const deductRules = useMemo(() => {
    return rules.filter(rule => rule.points < 0);
  }, [rules]);

  const filteredRules = useMemo(() => {
    if (selectedCategory === 'all') {
      return deductRules;
    }
    return deductRules.filter(rule => rule.category === selectedCategory);
  }, [deductRules, selectedCategory]);
  
  // v2.1 订阅规则变化实现实时更新
  useEffect(() => {
    if (isOpen) {
      const unsubscribe = subscribeToChanges(() => {
        // 规则变化时自动重新加载
        loadRules();
      });
      
      return () => {
        unsubscribe();
      };
    }
  }, [isOpen, subscribeToChanges, loadRules]);

  useEffect(() => {
    if (isOpen && rules.length === 0) {
      loadRules();
    }
  }, [isOpen, rules.length, loadRules]);

  const handlePresetSubmit = async () => {
    if (!student || !selectedRule || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // 添加积分（减分规则的points已经是负数）
      await addPoints(student.id, selectedRule.points, selectedRule.name);
      
      // 添加历史记录
      await addHistory({
        studentId: student.id,
        studentName: student.name,
        points: selectedRule.points,
        reason: selectedRule.name,
        ruleId: selectedRule.id,
        category: selectedRule.category,
        type: 'deduct',
        isRevoked: false
      });

      // 触发动画
      onSuccess?.(selectedRule.points);
      
      // 重置状态并关闭
      setSelectedRule(null);
      onClose();
    } catch (error) {
      console.error('减分操作失败:', error);
      alert('减分操作失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomSubmit = async () => {
    if (!student || !customPoints || !customReason || isSubmitting) return;

    let points = parseInt(customPoints);
    if (isNaN(points) || points === 0) {
      alert('请输入有效的非零整数分值');
      return;
    }

    // 确保减分值为负数
    if (points > 0) {
      points = -points;
    }

    setIsSubmitting(true);
    try {
      // 添加积分
      await addPoints(student.id, points, customReason);
      
      // 添加历史记录
      await addHistory({
        studentId: student.id,
        studentName: student.name,
        points: points,
        reason: customReason,
        category: 'discipline',
        type: 'deduct',
        isRevoked: false
      });

      // 触发动画
      onSuccess?.(points);
      
      // 重置状态并关闭
      setCustomPoints('');
      setCustomReason('');
      onClose();
    } catch (error) {
      console.error('自定义减分操作失败:', error);
      alert('减分操作失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedRule(null);
    setCustomPoints('');
    setCustomReason('');
    setMode('preset');
    setSelectedCategory('all');
    onClose();
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'study': return <BookOpen className="w-4 h-4" />;
      case 'discipline': return <AlertTriangle className="w-4 h-4" />;
      case 'hygiene': return <Heart className="w-4 h-4" />;
      case 'honor': return <Award className="w-4 h-4" />;
      case 'other': return <Settings className="w-4 h-4" />;
      default: return <Minus className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'study': return '学习';
      case 'discipline': return '纪律';
      case 'hygiene': return '卫生';
      case 'honor': return '荣誉';
      case 'other': return '其他';
      default: return '全部';
    }
  };

  const categories = [
    { key: 'all', name: '全部', icon: <Minus className="w-4 h-4" /> },
    { key: 'discipline', name: '纪律', icon: <AlertTriangle className="w-4 h-4" /> },
    { key: 'study', name: '学习', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'hygiene', name: '卫生', icon: <Heart className="w-4 h-4" /> },
    { key: 'other', name: '其他', icon: <Settings className="w-4 h-4" /> },
  ];

  // 显示用的分值（用于自定义减分预览）
  const displayPoints = customPoints ? (parseInt(customPoints) > 0 ? -parseInt(customPoints) : parseInt(customPoints)) : 0;

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title={`为 ${student?.name} 减分`}
      size="lg"
    >
      <div className="space-y-6">
        {/* 模式切换 */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <button
            onClick={() => setMode('preset')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
              mode === 'preset'
                ? 'bg-white text-red-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            预设规则
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
              mode === 'custom'
                ? 'bg-white text-red-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Minus className="w-4 h-4" />
            自定义减分
          </button>
        </div>

        {mode === 'preset' ? (
          <>
            {/* 分类筛选 */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => setSelectedCategory(category.key as any)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                    selectedCategory === category.key
                      ? 'bg-red-100 text-red-700 border border-red-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category.icon}
                  {category.name}
                </button>
              ))}
            </div>

            {/* 规则列表 */}
            <div className="max-h-64 overflow-y-auto space-y-2">
              <AnimatePresence>
                {filteredRules.map((rule, index) => (
                  <motion.div
                    key={rule.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedRule?.id === rule.id
                          ? 'ring-2 ring-red-400 bg-red-50 border-red-300'
                          : 'hover:border-red-300'
                      }`}
                      onClick={() => setSelectedRule(rule)}
                    >
                      <div className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{rule.icon}</span>
                          <div>
                            <div className="font-medium text-gray-900">{rule.name}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-2">
                              {getCategoryIcon(rule.category)}
                              {getCategoryName(rule.category)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-red-600">{rule.points}分</div>
                          {rule.isPreset && (
                            <div className="text-xs text-gray-400">预设</div>
                          )}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {filteredRules.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Minus className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p>该分类下暂无减分规则</p>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                取消
              </Button>
              <Button 
                variant="danger"
                onClick={handlePresetSubmit} 
                disabled={!selectedRule || isSubmitting}
                className="flex-1"
                loading={isSubmitting}
              >
                {isSubmitting ? '减分中...' : `确认减分 ${selectedRule?.points || 0}分`}
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* 自定义减分表单 */}
            <div className="space-y-4">
              <Input
                label="减分分值"
                type="number"
                value={customPoints}
                onChange={(e) => setCustomPoints(e.target.value)}
                placeholder="请输入减分分值（正整数，系统会自动转为负分）"
                required
              />

              <Input
                label="减分原因"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="请输入减分原因"
                required
              />

              {/* 预览卡片 */}
              {customPoints && customReason && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", bounce: 0.3 }}
                >
                  <Card className="bg-red-50 border-red-200">
                    <div className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">{customReason}</div>
                          <div className="text-sm text-gray-500">自定义减分</div>
                        </div>
                        <div className="text-lg font-bold text-red-600">
                          {displayPoints}分
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-3 pt-4 border-t">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                取消
              </Button>
              <Button 
                variant="danger"
                onClick={handleCustomSubmit} 
                disabled={!customPoints || !customReason || isSubmitting}
                className="flex-1"
                loading={isSubmitting}
              >
                {isSubmitting ? '减分中...' : `确认减分 ${displayPoints}分`}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default PointsDeductModal;