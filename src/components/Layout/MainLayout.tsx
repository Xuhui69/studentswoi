import React, { useState } from 'react';
import Header from './Header';
import TabNavigation from './TabNavigation';
import SettingsModal from '../Settings/SettingsModal';
import { useAppStore } from '../../stores/useAppStore';
import { exportData, importData } from '../../utils/database';

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { logout } = useAppStore();
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `class-points-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('导出数据失败:', error);
      alert('导出数据失败，请稍后重试');
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          await importData(data);
          alert('数据导入成功！请刷新页面查看。');
          window.location.reload();
        } catch (error) {
          console.error('导入数据失败:', error);
          alert('导入数据失败，请检查文件格式');
        }
      }
    };
    input.click();
  };

  const handleSettings = () => {
    setIsSettingsModalOpen(true);
  };

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header 
        onExport={handleExport}
        onImport={handleImport}
        onSettings={handleSettings}
        onLogout={handleLogout}
      />
      <TabNavigation />
      
      <main className="flex-1 overflow-hidden">
        <div className="h-full flex">
          {children}
        </div>
      </main>
      
      {/* 设置弹窗 */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
    </div>
  );
};

export default MainLayout;