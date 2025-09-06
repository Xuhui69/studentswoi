import React, { useState, useEffect, useMemo } from 'react';
import { X, User, Trophy, History, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import { Student, PointRecord } from '../../types';
import { db } from '../../utils/database';
import Modal from '../UI/Modal';
import Card from '../UI/Card';
// import { motion } from 'framer-motion';
import Input from '../UI/Input';
import Button from '../UI/Button';
import { useStudentStore } from '../../stores/useStudentStore';

interface GroupMemberModalProps {
  student: Student | null;
  isOpen: boolean;
  onClose: () => void;
}

const GroupMemberModal: React.FC<GroupMemberModalProps> = ({
  student,
  isOpen,
  onClose,
}) => {
  const [pointHistory, setPointHistory] = useState<PointRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [opPoints, setOpPoints] = useState('');
  const [opReason, setOpReason] = useState('');
  const addPoints = useStudentStore(s => s.addPoints);

  // 加载学生积分历史
  useEffect(() => {
    if (!student || !isOpen) return;

    const loadPointHistory = async () => {
      setIsLoading(true);
      try {
        const records = await db.pointRecords
          .where('studentId')
          .equals(student.id)
          .toArray();
        // 手动排序
        records.sort((a, b) => b.timestamp - a.timestamp);
        setPointHistory(records);
      } catch (error) {
        console.error('加载积分历史失败:', error);
        setPointHistory([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadPointHistory();
  }, [student, isOpen]);

  // 统计数据
  const stats = useMemo(() => {
    if (!pointHistory.length) return null;

    const totalGains = pointHistory.filter(r => r.points > 0).reduce((sum, r) => sum + r.points, 0);
    const totalLosses = Math.abs(pointHistory.filter(r => r.points < 0).reduce((sum, r) => sum + r.points, 0));
    const recordCount = pointHistory.length;
    const recentDays = 7;
    const recentTimestamp = Date.now() - (recentDays * 24 * 60 * 60 * 1000);
    const recentRecords = pointHistory.filter(r => r.timestamp > recentTimestamp);

    return {
      totalGains,
      totalLosses,
      recordCount,
      recentActivity: recentRecords.length,
    };
  }, [pointHistory]);

  // 格式化时间（精确到秒）
  const formatTime = (timestamp: number) => {
    const d = new Date(timestamp);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const yyyy = d.getFullYear();
    const MM = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const HH = pad(d.getHours());
    const mm = pad(d.getMinutes());
    const ss = pad(d.getSeconds());
    return `${yyyy}-${MM}-${dd} ${HH}:${mm}:${ss}`;
  };

  if (!student) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg" title={`学生详情 - ${student?.name || ''}`}>
      <div className="p-6">
        {/* 头部信息 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className={`
              w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold
              ${student.gender === 'male' ? 'bg-gradient-to-br from-blue-400 to-blue-600' : 'bg-gradient-to-br from-pink-400 to-pink-600'}
            `}>
              {student.avatar ? (
                <img src={student.avatar} alt={student.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="w-8 h-8" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student.name}</h2>
              <p className="text-gray-600">{student.gender === 'male' ? '男生' : '女生'}</p>
              <p className="text-sm text-gray-500">
                创建于 {new Date(student.createTime).toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
      </div>

        {/* 积分统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="text-center bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <Trophy className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <h3 className="text-lg font-bold text-purple-900">{student.totalPoints}</h3>
            <p className="text-sm text-purple-700">总积分</p>
          </Card>
          
          <Card className="text-center bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <h3 className="text-lg font-bold text-green-900">{stats?.totalGains || 0}</h3>
            <p className="text-sm text-green-700">累计获得</p>
          </Card>
          
          <Card className="text-center bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <TrendingDown className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <h3 className="text-lg font-bold text-red-900">{stats?.totalLosses || 0}</h3>
            <p className="text-sm text-red-700">累计扣除</p>
          </Card>
        </div>

        {/* 活动统计 */}
        {stats && (
          <Card className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">活动统计</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">总记录数</span>
                <span className="font-medium">{stats.recordCount}条</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">最近7天活动</span>
                <span className="font-medium">{stats.recentActivity}次</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">可用积分</span>
                <span className="font-medium text-purple-600">{student.availablePoints}分</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">积分转化率</span>
                <span className="font-medium">
                  {student.totalPoints > 0 
                    ? Math.round((student.availablePoints / student.totalPoints) * 100) 
                    : 100
                  }%
                </span>
              </div>
            </div>
          </Card>
        )}

        {/* 单人自定义积分 */}
        <Card className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">单人自定义积分</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <Input
              label="分值（可正可负）"
              type="number"
              value={opPoints}
              onChange={(e) => setOpPoints(e.target.value)}
              placeholder="例如：5 或 -3"
            />
            <Input
              label="原因"
              value={opReason}
              onChange={(e) => setOpReason(e.target.value)}
              placeholder="例如：课堂表现积极"
            />
            <Button
              onClick={async () => {
                if (!student) return;
                const val = parseInt(opPoints, 10);
                if (isNaN(val) || val === 0) return alert('请输入非零分值');
                if (!opReason.trim()) return alert('请输入原因');
                await addPoints(student.id, val, opReason.trim());
                // 刷新历史
                const records = await db.pointRecords.where('studentId').equals(student.id).toArray();
                records.sort((a, b) => b.timestamp - a.timestamp);
                setPointHistory(records);
                setOpPoints('');
                setOpReason('');
              }}
            >
              确认提交
            </Button>
          </div>
        </Card>

        {/* 积分历史 */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-900">积分历史</h3>
            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
              {pointHistory.length}条记录
            </span>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm text-gray-600">加载中...</p>
              </div>
            ) : pointHistory.length > 0 ? (
              <ul className="divide-y divide-gray-200">
                {pointHistory.map((record) => (
                  <li key={record.id} className="py-2 text-sm flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span className="tabular-nums">{formatTime(record.timestamp)}</span>
                    </div>
                    <div className="flex-1 px-3 text-gray-800 truncate">{record.reason}</div>
                    <div className={`font-bold ${record.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {record.points > 0 ? '+' : ''}{record.points}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <History className="w-12 h-12 mx-auto mb-2" />
                <p className="text-sm">暂无积分记录</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </Modal>
  );
};

export default GroupMemberModal;
