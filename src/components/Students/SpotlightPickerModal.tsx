import React, { useState, useEffect, memo } from 'react';
import { X, Sparkles, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Student } from '../../types';
import Button from '../UI/Button';
import confetti from 'canvas-confetti';

interface SpotlightPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
}

// v2.3 Unified Student Card UI
const SpotlightCard = memo(({ student, isSpotlighted }: { student: Student, isSpotlighted: boolean }) => (
    <motion.div
      className={`relative bg-white rounded-xl p-3 text-center transition-all duration-300 h-full flex flex-col justify-center ${isSpotlighted ? 'shadow-2xl ring-4 ring-yellow-400 ring-opacity-80' : 'opacity-50'}`}
      whileHover={!isSpotlighted ? { scale: 1.05 } : {}}
    >
      <p className={`font-bold truncate w-full ${isSpotlighted ? 'text-base text-gray-900' : 'text-sm text-gray-600'}`}>
        {student.name}
      </p>
      <p className={`text-xs ${isSpotlighted ? 'text-purple-600' : 'text-gray-500'}`}>
        {student.totalPoints}分
      </p>
      {isSpotlighted && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2 }}
          className="absolute -top-2 -right-2"
        >
          <span className="text-2xl">✨</span>
        </motion.div>
      )}
    </motion.div>
));


const SpotlightPickerModal: React.FC<SpotlightPickerModalProps> = ({
  isOpen,
  onClose,
  students
}) => {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [pickCount, setPickCount] = useState(1);
  const [spotlightIndices, setSpotlightIndices] = useState<number[]>([]);

  useEffect(() => {
    if (isOpen) {
      setSelectedStudents([]);
      setSpotlightIndices([]);
    }
  }, [isOpen]);

  const handlePick = () => {
    if (isSelecting || students.length === 0) return;

    setIsSelecting(true);
    setSelectedStudents([]);
    setSpotlightIndices([]);

    let animationCount = 0;
    const maxAnimations = 20;
    let speed = 50;

    const animate = () => {
      const tempIndices: number[] = [];
      for (let i = 0; i < pickCount; i++) {
        let index;
        do {
          index = Math.floor(Math.random() * students.length);
        } while (tempIndices.includes(index));
        tempIndices.push(index);
      }
      setSpotlightIndices(tempIndices);

      animationCount++;
      
      if (animationCount > maxAnimations * 0.7) speed += 30;
      else if (animationCount > maxAnimations * 0.5) speed += 15;

      if (animationCount < maxAnimations) {
        setTimeout(animate, speed);
      } else {
        const finalSelected: Student[] = [];
        const finalIndices: number[] = [];
        
        const availableIndices = Array.from({ length: students.length }, (_, i) => i);
        for (let i = 0; i < Math.min(pickCount, students.length); i++) {
          const randomIndex = Math.floor(Math.random() * availableIndices.length);
          const studentIndex = availableIndices[randomIndex];
          availableIndices.splice(randomIndex, 1);
          
          finalSelected.push(students[studentIndex]);
          finalIndices.push(studentIndex);
        }

        setTimeout(() => {
          setSpotlightIndices(finalIndices);
          setSelectedStudents(finalSelected);
          setIsSelecting(false);

          confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.5 }
          });
        }, 300);
      }
    };

    animate();
  };

  if (!isOpen) return null;

  const columns = Math.min(8, Math.ceil(Math.sqrt(students.length) * 2));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center z-50 p-8"
        >
          <div 
            className="absolute inset-0 bg-black transition-all duration-300"
            style={{ opacity: spotlightIndices.length > 0 ? 0.5 : 0.8 }}
            onClick={onClose}
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute -top-12 right-0 p-2 text-white hover:bg-white/10 rounded-full transition-colors z-50"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                <Sparkles className="w-8 h-8 text-yellow-400" />
                幸运聚光灯
                <Sparkles className="w-8 h-8 text-yellow-400" />
              </h2>
              <p className="text-white/80">聚光灯将照亮幸运儿！</p>
            </div>

            <div className="relative">
              <div 
                className="grid gap-3 p-4"
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {students.map((student, index) => {
                  const isSpotlighted = spotlightIndices.includes(index);
                  
                  return (
                    <motion.div
                      key={student.id}
                      className="relative h-20"
                      animate={{ scale: isSpotlighted ? 1.2 : 1, zIndex: isSpotlighted ? 20 : 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      {isSpotlighted && (
                        <motion.div
                          className="absolute inset-0 -m-4"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <div className="absolute inset-0 bg-gradient-radial from-yellow-400/40 via-yellow-300/20 to-transparent rounded-full blur-xl" />
                          <div className="absolute inset-0 bg-gradient-radial from-white/30 via-white/10 to-transparent rounded-full" />
                        </motion.div>
                      )}
                      <SpotlightCard student={student} isSpotlighted={isSpotlighted} />
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-xl p-6 mt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-white flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    抽取人数：
                  </span>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(num => (
                      <button
                        key={num}
                        onClick={() => setPickCount(num)}
                        disabled={isSelecting || num > students.length}
                        className={`w-10 h-10 rounded-lg font-bold transition-all ${pickCount === num ? 'bg-yellow-400 text-gray-900 scale-110 shadow-lg' : 'bg-white/20 text-white hover:bg-white/30'} ${num > students.length ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handlePick}
                  disabled={isSelecting || students.length === 0}
                  size="lg"
                  className="bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white font-bold shadow-lg transform hover:scale-105 transition-all"
                >
                  {isSelecting ? "抽取中..." : <><Sparkles className="w-5 h-5 mr-2" />开始抽取</>}
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {selectedStudents.length > 0 && !isSelecting && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", bounce: 0.4 }}
                  className="absolute inset-x-0 bottom-full mb-4 pointer-events-none"
                >
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white rounded-2xl p-4 shadow-2xl mx-auto max-w-md">
                    <h3 className="text-xl font-bold text-center mb-2">🎉 恭喜中选！</h3>
                    <div className="flex justify-center gap-4 p-4">
                      {selectedStudents.map(student => (
                        <div key={student.id} className="w-24">
                           <div className="bg-white rounded-xl p-2 text-center shadow-lg">
                               <p className="font-bold text-gray-900 truncate">{student.name}</p>
                               <p className="text-sm text-purple-600">{student.totalPoints}分</p>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SpotlightPickerModal;
