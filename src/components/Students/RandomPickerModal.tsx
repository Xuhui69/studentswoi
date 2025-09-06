import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Minus, Plus, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useStudentStore } from '../../stores/useStudentStore';
import { Student } from '../../types';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Input from '../UI/Input';
import { showToast } from '../UI/Toast';

// 结果展示卡片，样式参考 StudentCard.tsx
const ResultStudentCard: React.FC<{ student: Student }> = ({ student }) => {
  const isMale = student.gender === 'male';
  const avatarBg = isMale ? 'bg-blue-400' : 'bg-pink-400';
  const getFirstChar = (name: string) => name.charAt(0);

  return (
    <div className="text-center">
      <div
        className={`w-24 h-24 rounded-full ${avatarBg} text-white flex items-center justify-center text-4xl font-bold shadow-lg border-4 border-white mx-auto`}
      >
        {student.avatar ? (
          <img src={student.avatar} alt={student.name} className="w-full h-full rounded-full object-cover" />
        ) : (
          getFirstChar(student.name)
        )}
      </div>
      <h3 className="font-bold text-gray-800 mt-3 text-lg truncate w-full">{student.name}</h3>
    </div>
  );
};

interface RandomPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RandomPickerModal: React.FC<RandomPickerModalProps> = ({ isOpen, onClose }) => {
  const students = useStudentStore(s => s.students);
  const searchQuery = useStudentStore(s => s.searchQuery);
  const selectedGender = useStudentStore(s => s.selectedGender);
  const randomPickStudents = useStudentStore(s => s.randomPickStudents);
  const availableStudents = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return students.filter(s => {
      const matchesSearch = !q || s.name.toLowerCase().includes(q);
      const matchesGender = selectedGender === 'all' || s.gender === selectedGender;
      return matchesSearch && matchesGender;
    });
  }, [students, searchQuery, selectedGender]);

  const [pickCount, setPickCount] = useState(1);
  const [pickedStudents, setPickedStudents] = useState<Student[]>([]);
  const [view, setView] = useState<'config' | 'rolling' | 'results'>('config');
  const [avoidRepeat, setAvoidRepeat] = useState(true);
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set());
  const resetPool = () => setExcludedIds(new Set());

  // 当可用学生数量变化时，确保抽取人数不超过上限
  useEffect(() => {
    if (pickCount > availableStudents.length) {
      setPickCount(Math.max(availableStudents.length, 1));
    }
  }, [availableStudents.length]);

  const handlePick = () => {
    const pool = avoidRepeat
      ? availableStudents.filter(s => !excludedIds.has(s.id))
      : availableStudents;

    if (pickCount > pool.length) {
      showToast.warning('抽取人数不能大于当前学生总数');
      return;
    }
    const winners = randomPickStudents(pickCount);
    setView('rolling');
    setTimeout(() => {
      setPickedStudents(winners);
      setView('results');
      if (avoidRepeat) {
        setExcludedIds(prev => new Set([...prev, ...winners.map(w => w.id)]));
      }
      confetti({
      particleCount: 100 + winners.length * 20,
      spread: 90,
      origin: { y: 0.6 },
      zIndex: 9999,
    });
    }, 1200);
  };

  const handleClose = () => {
    setView('config');
    setPickedStudents([]);
    setPickCount(1);
    onClose();
  };

  const handleReset = () => {
    setView('config');
    setPickedStudents([]);
    // 保持已抽取的排除集合，满足“避免重复”
  };

  const changeCount = (amount: number) => {
    const newCount = pickCount + amount;
    if (newCount > 0 && newCount <= availableStudents.length) {
      setPickCount(newCount);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="随机点名" size="xl">
      <div className="min-h-[400px] flex flex-col">
        <AnimatePresence mode="wait">
          {view === 'config' ? (
            <motion.div
              key="config"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col flex-1 space-y-6"
            >
              
              <div className="flex items-center justify-center gap-4">
                <Button icon={Minus} onClick={() => changeCount(-1)} disabled={pickCount <= 1} variant="secondary" />
                <span className="text-5xl font-bold text-purple-600 w-20 text-center">{pickCount}</span>
                <Button icon={Plus} onClick={() => changeCount(1)} disabled={pickCount >= availableStudents.length} variant="secondary" />
                <div className="w-28">
                  <Input type="number" value={String(pickCount)} onChange={e => {
                    const v = parseInt(e.target.value || '1', 10);
                    if (!isNaN(v)) {
                      const bounded = Math.min(Math.max(v, 1), availableStudents.length || 1);
                      setPickCount(bounded);
                    }
                  }} />
                </div>
                <Button size="md" onClick={handlePick} disabled={availableStudents.length === 0} icon={Award}>
                  开始抽取
                </Button>
              </div>
              <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
                <label className="flex items-center gap-2 select-none">
                  <input type="checkbox" className="accent-purple-600 w-4 h-4" checked={avoidRepeat} onChange={e => setAvoidRepeat(e.target.checked)} />
                  避免重复
                </label>
                <span>当前可选学生总数: { (avoidRepeat ? availableStudents.filter(s => !excludedIds.has(s.id)).length : availableStudents.length) }人</span>
              </div>
              {avoidRepeat && excludedIds.size > 0 && (
                <div className="flex items-center justify-center mt-1">
                  <Button size="sm" variant="secondary" onClick={resetPool}>重置候选池</Button>
                </div>
              )}

              {/* 空状态提示 */}
              {availableStudents.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  当前没有可抽取的学生（检查筛选条件或先添加学生）
                </div>
              ) : (
              /* 显示与学生管理一致风格的头像网格 */
              <div className="flex-1 overflow-y-auto mt-2">
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 gap-4">
                  {availableStudents.map((s) => {
                    const isMale = s.gender === 'male';
                    const avatarBg = isMale ? 'bg-blue-400' : 'bg-pink-400';
                    return (
                      <div key={s.id} className="flex flex-col items-center">
                        <div className={`w-14 h-14 rounded-full ${avatarBg} text-white flex items-center justify-center text-lg font-bold shadow-md border-2 border-white overflow-hidden`}>
                          {s.avatar ? (
                            <img src={s.avatar} alt={s.name} className="w-full h-full object-cover rounded-full" />
                          ) : (
                            s.name.charAt(0)
                          )}
                        </div>
                        <p className="mt-2 text-sm font-medium text-gray-800 truncate w-20 text-center">{s.name}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}
            </motion.div>
          ) : view === 'rolling' ? (
            <motion.div
              key="rolling"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex-1 min-h-[480px]"
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(236,72,153,0.08),_transparent_60%)]" />
              <div className="relative z-10 grid grid-cols-5 sm:grid-cols-7 md:grid-cols-9 gap-4 p-4">
                {availableStudents.map((s, idx) => {
                  const isMale = s.gender === 'male';
                  const avatarBg = isMale ? 'bg-blue-400' : 'bg-pink-400';
                  return (
                    <motion.div
                      key={s.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 0.85, scale: [1, 1.06, 1] }}
                      transition={{ delay: idx * 0.01, duration: 0.6, repeat: Infinity, repeatDelay: 0.8 }}
                      className="flex flex-col items-center"
                    >
                      <div className={`w-12 h-12 rounded-full ${avatarBg} text-white flex items-center justify-center text-base font-bold shadow-md border-2 border-white overflow-hidden`}>
                        {s.avatar ? (
                          <img src={s.avatar} alt={s.name} className="w-full h-full object-cover rounded-full" />
                        ) : (
                          s.name.charAt(0)
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[480px] h-[480px] rounded-full opacity-60 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.9),_rgba(168,85,247,0.25)_70%)] blur-2xl" />
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center text-purple-700 font-semibold">抽取中…</div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative flex flex-col flex-1 items-center justify-center"
            >
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[520px] h-[520px] rounded-full opacity-70 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.9),_rgba(236,72,153,0.25)_70%)] blur-3xl" />
              </div>

              <div className="z-10 grid grid-cols-2 sm:grid-cols-3 gap-6">
                <AnimatePresence>
                  {pickedStudents.map((student, index) => (
                    <motion.div
                      key={student.id}
                      initial={{ opacity: 0, y: 20, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: index * 0.1, type: 'spring', stiffness: 300, damping: 20 }}
                    >
                      <ResultStudentCard student={student} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="z-10 flex justify-center gap-4 pt-6 mt-8">
                <Button variant="secondary" onClick={handleReset} icon={RefreshCw}>重新抽取</Button>
                <Button onClick={handleClose}>完成</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Modal>
  );
};

export default RandomPickerModal;
