import { create } from 'zustand';
import { Product, ExchangeRecord } from '../types';
import { db } from '../utils/database';

interface ShopStore {
  products: Product[];
  exchangeRecords: ExchangeRecord[];
  isLoading: boolean;
  
  // Actions
  loadProducts: () => Promise<void>;
  loadExchangeRecords: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'createTime'>) => Promise<void>;
  updateProduct: (productId: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  
  // 兑换相关
  canExchange: (productId: string, studentPoints: number) => boolean;
  exchangeProduct: (
    studentId: string, 
    studentName: string, 
    productId: string, 
    onSuccess?: () => void
  ) => Promise<boolean>;
  getStudentExchangeRecords: (studentId: string) => Promise<ExchangeRecord[]>;
  revokeExchange: (recordId: string) => Promise<boolean>;
  
  // 分类获取
  getProductsByCategory: (category?: string) => Product[];
  getAvailableProducts: () => Product[]; // 有库存的商品
}

export const useShopStore = create<ShopStore>((set, get) => ({
  products: [],
  exchangeRecords: [],
  isLoading: false,

  loadProducts: async () => {
    set({ isLoading: true });
    try {
      const products = await db.products.toArray();
      set({ products, isLoading: false });
    } catch (error) {
      console.error('加载商品失败:', error);
      set({ isLoading: false });
    }
  },

  loadExchangeRecords: async () => {
    try {
      const records = await db.exchangeRecords.toArray();
      set({ exchangeRecords: records });
    } catch (error) {
      console.error('加载兑换记录失败:', error);
    }
  },

  addProduct: async (productData) => {
    try {
      const product: Product = {
        ...productData,
        id: crypto.randomUUID(),
        createTime: Date.now()
      };
      
      await db.products.add(product);
      
      set(state => ({
        products: [...state.products, product]
      }));
      
      console.log('商品已添加:', product);
    } catch (error) {
      console.error('添加商品失败:', error);
      throw error;
    }
  },

  updateProduct: async (productId, updates) => {
    try {
      await db.products.update(productId, updates);
      
      set(state => ({
        products: state.products.map(p => 
          p.id === productId ? { ...p, ...updates } : p
        )
      }));
    } catch (error) {
      console.error('更新商品失败:', error);
      throw error;
    }
  },

  deleteProduct: async (productId) => {
    try {
      await db.products.delete(productId);
      
      set(state => ({
        products: state.products.filter(p => p.id !== productId)
      }));
    } catch (error) {
      console.error('删除商品失败:', error);
      throw error;
    }
  },

  canExchange: (productId: string, studentPoints: number) => {
    const product = get().products.find(p => p.id === productId);
    return product ? product.stock > 0 && studentPoints >= product.requiredPoints : false;
  },

  exchangeProduct: async (studentId, studentName, productId) => {
    try {
      const product = get().products.find(p => p.id === productId);
      if (!product) {
        console.error('商品不存在');
        return false;
      }

      const student = await db.students.get(studentId);
      if (!student) {
        console.error('学生信息不存在');
        return false;
      }

      if (student.availablePoints < product.requiredPoints) {
        console.error('积分不足');
        return false;
      }

      if (product.stock <= 0) {
        console.error('商品已售罄');
        return false;
      }

      await db.transaction('rw', [db.students, db.products, db.exchangeRecords, db.pointHistory], async () => {
        await db.students.update(studentId, {
          availablePoints: student.availablePoints - product.requiredPoints,
          updateTime: Date.now()
        });

        await db.products.update(productId, {
          stock: product.stock - 1
        });

        const exchangeRecord: ExchangeRecord = {
          id: crypto.randomUUID(),
          studentId,
          studentName,
          productId,
          productName: product.name,
          pointsUsed: product.requiredPoints,
          timestamp: Date.now(),
          status: 'completed'
        };
        await db.exchangeRecords.add(exchangeRecord);

        const { useHistoryStore } = await import('./useHistoryStore');
        const { addHistory } = useHistoryStore.getState();
        await addHistory({
          studentId,
          studentName,
          points: -product.requiredPoints,
          reason: `兑换商品：${product.name}`,
          category: '商品兑换',
          type: 'exchange',
          isRevoked: false
        });

        set(state => ({
          products: state.products.map(p => 
            p.id === productId ? { ...p, stock: p.stock - 1 } : p
          ),
          exchangeRecords: [...state.exchangeRecords, exchangeRecord]
        }));
      });

      return true;
    } catch (error) {
      console.error('兑换商品失败:', error);
      return false;
    }
  },

  getStudentExchangeRecords: async (studentId: string) => {
    try {
      const records = await db.exchangeRecords
        .where('studentId')
        .equals(studentId)
        .reverse()
        .sortBy('timestamp');
      
      return records.filter(r => r.status === 'completed');
    } catch (error) {
      console.error('获取学生兑换记录失败:', error);
      return [];
    }
  },

  revokeExchange: async (recordId: string) => {
    try {
      const record = await db.exchangeRecords.get(recordId);
      if (!record || record.status !== 'completed') {
        return false;
      }

      // 退还积分，增加库存
      await db.transaction('rw', [db.students, db.products, db.exchangeRecords], async () => {
        const student = await db.students.get(record.studentId);
        if (student) {
          await db.students.update(record.studentId, {
            availablePoints: student.availablePoints + record.pointsUsed,
            updateTime: Date.now()
          });
        }

        const product = await db.products.get(record.productId);
        if (product) {
          await db.products.update(record.productId, {
            stock: product.stock + 1
          });
        }

        await db.exchangeRecords.update(recordId, {
          status: 'revoked'
        });
      });

      // 更新本地状态
      set(state => ({
        exchangeRecords: state.exchangeRecords.map(r => 
          r.id === recordId ? { ...r, status: 'revoked' as const } : r
        ),
        products: state.products.map(p => 
          p.id === record.productId ? { ...p, stock: p.stock + 1 } : p
        )
      }));

      return true;
    } catch (error) {
      console.error('撤回兑换失败:', error);
      return false;
    }
  },

  getProductsByCategory: (category?: string) => {
    const products = get().products;
    return category 
      ? products.filter(p => p.description?.includes(category))
      : products;
  },

  getAvailableProducts: () => {
    return get().products.filter(p => p.stock > 0);
  },
}));