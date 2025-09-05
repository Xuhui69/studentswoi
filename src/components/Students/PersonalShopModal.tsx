import React, { useState, useEffect, useMemo } from 'react';
import { ShoppingCart, Package, Coins, History, Gift } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Student, Product, ExchangeRecord } from '../../types';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import Card from '../UI/Card';
import { useShopStore } from '../../stores/useShopStore';
import { useStudentStore } from '../../stores/useStudentStore';
import { showToast } from '../UI/Toast';

interface PersonalShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onSuccess?: () => void;
}

const PersonalShopModal: React.FC<PersonalShopModalProps> = ({
  isOpen,
  onClose,
  student,
  onSuccess,
}) => {
  const [selectedTab, setSelectedTab] = useState<'products' | 'records'>('products');
  const [isExchanging, setIsExchanging] = useState<string | null>(null);
  const [studentRecords, setStudentRecords] = useState<ExchangeRecord[]>([]);

  const { 
    products, 
    loadProducts, 
    canExchange, 
    exchangeProduct, 
    getStudentExchangeRecords 
  } = useShopStore();
  const { loadStudents } = useStudentStore();

  const availableProducts = useMemo(() => {
    return products.filter(product => product.stock > 0);
  }, [products]);

  useEffect(() => {
    if (isOpen) {
      loadProducts();
    }
  }, [isOpen, loadProducts]);

  const loadStudentRecords = async () => {
    if (!student) return;
    try {
      const records = await getStudentExchangeRecords(student.id);
      setStudentRecords(records);
    } catch (error) {
      console.error('加载兑换记录失败:', error);
    }
  };

  useEffect(() => {
    if (isOpen && student && selectedTab === 'records') {
      loadStudentRecords();
    }
  }, [isOpen, student, selectedTab]);

  const handleExchange = async (product: Product) => {
    if (!student || isExchanging) return;

    if (!canExchange(product.id, student.availablePoints)) {
      if (product.stock <= 0) {
        showToast.warning('该商品已售罄');
      } else {
        showToast.warning(`积分不足！需要${product.requiredPoints}分`);
      }
      return;
    }

    if (!confirm(`确定要用 ${product.requiredPoints} 积分兑换 "${product.name}" 吗？`)) {
      return;
    }

    setIsExchanging(product.id);
    try {
      const success = await exchangeProduct(student.id, student.name, product.id);

      if (success) {
        showToast.success(`成功兑换 ${product.name}！`);
        
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          zIndex: 9999
        });

        loadStudents();
        onSuccess?.();
        
        if (selectedTab === 'records') {
          await loadStudentRecords();
        }
      } else {
        showToast.error('兑换失败，请检查库存或积分后重试');
      }
    } catch (error) {
      console.error('兑换商品时发生未知错误:', error);
      showToast.error('发生未知错误，兑换失败');
    } finally {
      setIsExchanging(null);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const tabs = [
    { key: 'products', name: '商品兑换', icon: <ShoppingCart className="w-4 h-4" />, count: availableProducts.length },
    { key: 'records', name: '兑换记录', icon: <History className="w-4 h-4" />, count: studentRecords.length },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${student?.name} 的个人商店`} size="lg">
      <div className="space-y-6">
        {student && (
          <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-400 text-white rounded-full">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">可用积分</h4>
                    <p className="text-sm text-gray-600">用于兑换心仪的商品</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-yellow-600">
                  {student.availablePoints}分
                </div>
              </div>
            </div>
          </Card>
        )}

        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedTab(tab.key as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md font-medium transition-all ${
                selectedTab === tab.key
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.icon}
              {tab.name}
              <span className={`px-2 py-0.5 text-xs rounded-full ${
                selectedTab === tab.key
                  ? 'bg-purple-100 text-purple-600'
                  : 'bg-gray-200 text-gray-500'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className="min-h-64">
          {selectedTab === 'products' ? (
            <div className="space-y-4">
              {availableProducts.length > 0 ? (
                <div className="grid grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-2">
                  <AnimatePresence>
                    {availableProducts.map((product, index) => {
                      const canBuy = student ? canExchange(product.id, student.availablePoints) : false;
                      
                      return (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Card className={`hover:shadow-lg transition-all h-full flex flex-col ${
                            canBuy 
                              ? 'border-green-300 bg-gradient-to-br from-green-50 to-white hover:border-green-400' 
                              : 'border-gray-200 opacity-75 bg-gray-50'
                          }`}>
                            <div className="p-4 flex flex-col h-full">
                              <div className="text-center mb-3">
                                <motion.div 
                                  className="text-5xl inline-block"
                                  whileHover={{ scale: 1.2, rotate: 10 }}
                                  transition={{ type: "spring", stiffness: 300 }}
                                >
                                  {product.icon}
                                </motion.div>
                              </div>
                              
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900 text-center mb-1">
                                  {product.name}
                                </h4>
                                {product.description && (
                                  <p className="text-xs text-gray-500 text-center mb-2 line-clamp-2">
                                    {product.description}
                                  </p>
                                )}
                              </div>
                              
                              <div className="space-y-2 mb-3">
                                <div className="flex items-center justify-center gap-1">
                                  <Coins className="w-4 h-4 text-yellow-500" />
                                  <span className="text-lg font-bold text-yellow-600">
                                    {product.requiredPoints}分
                                  </span>
                                </div>
                                <div className="flex items-center justify-center gap-1 text-xs">
                                  <Package className="w-3 h-3 text-gray-400" />
                                  <span className={`${
                                    product.stock > 5 ? 'text-green-600' : 
                                    product.stock > 0 ? 'text-orange-600' : 'text-red-600'
                                  }`}>
                                    库存: {product.stock}
                                  </span>
                                </div>
                              </div>
                              
                              <Button
                                variant={canBuy ? "primary" : "secondary"}
                                size="sm"
                                onClick={() => handleExchange(product)}
                                disabled={!canBuy || isExchanging === product.id}
                                loading={isExchanging === product.id}
                                className="w-full"
                              >
                                {isExchanging === product.id ? '兑换中...' : 
                                 canBuy ? '兑换' : 
                                 product.stock <= 0 ? '售罄' : '积分不足'}
                              </Button>
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h4 className="font-medium text-gray-900 mb-2">暂无可兑换商品</h4>
                  <p>所有商品都已售罄，请等待补货</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {studentRecords.length > 0 ? (
                <AnimatePresence>
                  {studentRecords.map((record, index) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="hover:shadow-sm transition-all">
                        <div className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-purple-100 text-purple-600 rounded-full">
                                <Gift className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="font-medium text-gray-900">{record.productName}</h4>
                                <p className="text-sm text-gray-500">{formatTime(record.timestamp)}</p>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <div className="text-lg font-bold text-purple-600">
                                -{record.pointsUsed}分
                              </div>
                              <div className={`text-xs px-2 py-1 rounded-full ${
                                record.status === 'completed' 
                                  ? 'bg-green-100 text-green-600'
                                  : 'bg-red-100 text-red-600'
                              }`}>
                                {record.status === 'completed' ? '已完成' : '已撤回'}
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <History className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h4 className="font-medium text-gray-900 mb-2">暂无兑换记录</h4>
                  <p>开始兑换商品来建立你的记录吧</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose}>
            关闭
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default PersonalShopModal;