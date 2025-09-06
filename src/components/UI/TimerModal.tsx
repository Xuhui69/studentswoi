import React, { useState, useEffect, useRef } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { Play, Pause, RotateCcw, Timer, Minus, X, Clock } from 'lucide-react';
import Button from './Button';
import Card from './Card';

interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Position {
  x: number;
  y: number;
}

type TimerMode = 'stopwatch' | 'countdown';

const TimerModal: React.FC<TimerModalProps> = ({ isOpen, onClose }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0); // 秒数
  const [mode, setMode] = useState<TimerMode>('stopwatch');
  const [countdownMinutes, setCountdownMinutes] = useState(5);
  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState<Position>({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const constraintsRef = useRef<HTMLDivElement>(null);
  
  // 初始化音频
  useEffect(() => {
    // 创建简单的beep音效
    const createBeep = () => {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    };
    
    audioRef.current = { play: createBeep } as any;
  }, []);

  // 计时器逻辑
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => {
          if (mode === 'stopwatch') {
            return prevTime + 1;
          } else {
            // 倒计时
            const newTime = prevTime - 1;
            if (newTime <= 0) {
              setIsRunning(false);
              // 播放提示音
              audioRef.current?.play();
              alert('⏰ 倒计时结束！');
              return 0;
            }
            return newTime;
          }
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, mode]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (mode === 'countdown' && time === 0) {
      setTime(countdownMinutes * 60);
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(mode === 'countdown' ? countdownMinutes * 60 : 0);
  };

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTime(newMode === 'countdown' ? countdownMinutes * 60 : 0);
  };

  const handleCountdownMinutesChange = (minutes: number) => {
    setCountdownMinutes(minutes);
    if (mode === 'countdown' && !isRunning) {
      setTime(minutes * 60);
    }
  };

  const handleDrag = (_event: any, info: PanInfo) => {
    setPosition({
      x: position.x + info.delta.x,
      y: position.y + info.delta.y,
    });
  };

  // 打开时将计时器居中（仅首次）
  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => {
      if (!modalRef.current) return;
      const rect = modalRef.current.getBoundingClientRect();
      const centered = {
        x: Math.max((window.innerWidth - rect.width) / 2, 0),
        y: Math.max((window.innerHeight - rect.height) / 2, 0)
      } as Position;
      // 每次打开都强制居中
      setPosition(centered);
    });
    return () => cancelAnimationFrame(raf);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* 约束边界 */}
      <div ref={constraintsRef} className="fixed inset-0 pointer-events-none" />
      
      {/* 计时器浮窗 */}
      <motion.div
        ref={modalRef}
        drag
        dragConstraints={constraintsRef}
        dragElastic={0.1}
        dragMomentum={false}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={(event, info) => {
          handleDrag(event, info);
          setIsDragging(false);
        }}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ 
          scale: isMinimized ? 0.6 : 1, 
          opacity: 1,
          x: position.x,
          y: position.y
        }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 500 }}
        className={`fixed z-50 cursor-move ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ 
          left: 0, 
          top: 0,
          width: isMinimized ? '200px' : '320px'
        }}
      >
        <Card className="shadow-2xl border-2 border-purple-200 bg-white/95 backdrop-blur-sm overflow-hidden">
          {/* 标题栏 */}
          <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white cursor-move">
            <div className="flex items-center gap-2">
              <Timer className="w-5 h-5" />
              <span className="font-semibold">
                {mode === 'stopwatch' ? '⏱️ 正计时' : '⏰ 倒计时'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1 hover:bg-white/20 rounded"
                title={isMinimized ? '展开' : '最小化'}
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1 hover:bg-white/20 rounded"
                title="关闭"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 计时器内容 */}
          {!isMinimized && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-4 space-y-4"
            >
              {/* 模式切换 */}
              <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                <button
                  onClick={() => handleModeChange('stopwatch')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md font-medium transition-all ${
                    mode === 'stopwatch'
                      ? 'bg-white text-purple-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  正计时
                </button>
                <button
                  onClick={() => handleModeChange('countdown')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md font-medium transition-all ${
                    mode === 'countdown'
                      ? 'bg-white text-purple-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Timer className="w-4 h-4" />
                  倒计时
                </button>
              </div>

              {/* 倒计时设置 */}
              {mode === 'countdown' && !isRunning && (
                <div className="bg-gray-50 p-3 rounded-lg">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    倒计时时长（分钟）
                  </label>
                  <div className="flex gap-2">
                    {[1, 3, 5, 10, 15, 25].map(minutes => (
                      <button
                        key={minutes}
                        onClick={() => handleCountdownMinutesChange(minutes)}
                        className={`px-3 py-1 text-sm rounded transition-all ${
                          countdownMinutes === minutes
                            ? 'bg-purple-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-purple-50'
                        }`}
                      >
                        {minutes}m
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 时间显示 */}
              <div className="text-center">
                <div className={`text-4xl font-mono font-bold mb-2 ${
                  isRunning ? 'text-green-600' : 'text-gray-900'
                } ${time <= 10 && mode === 'countdown' && isRunning ? 'text-red-600 animate-pulse' : ''}`}>
                  {formatTime(time)}
                </div>
                <div className="text-sm text-gray-500">
                  {isRunning ? '运行中...' : '已暂停'}
                </div>
              </div>

              {/* 控制按钮 */}
              <div className="flex gap-2">
                {!isRunning ? (
                  <Button
                    onClick={handleStart}
                    icon={Play}
                    className="flex-1"
                    variant="success"
                  >
                    开始
                  </Button>
                ) : (
                  <Button
                    onClick={handlePause}
                    icon={Pause}
                    className="flex-1"
                    variant="secondary"
                  >
                    暂停
                  </Button>
                )}
                <Button
                  onClick={handleReset}
                  icon={RotateCcw}
                  className="flex-1"
                  variant="danger"
                >
                  重置
                </Button>
              </div>

              {/* 状态提示 */}
              {mode === 'countdown' && time <= 10 && time > 0 && isRunning && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-200 p-3 rounded-lg text-center"
                >
                  <p className="text-red-700 font-semibold">⚠️ 即将结束！</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* 最小化状态显示 */}
          {isMinimized && (
            <div className="p-2 text-center">
              <div className="text-lg font-mono font-bold text-purple-600">
                {formatTime(time)}
              </div>
              <div className="text-xs text-gray-500">
                {isRunning ? '⏵' : '⏸'}
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </>
  );
};

export default TimerModal;
