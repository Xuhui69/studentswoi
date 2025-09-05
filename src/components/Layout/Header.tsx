import React from 'react';
import { School, Settings, Download, Upload, LogOut } from 'lucide-react';

interface HeaderProps {
  onExport: () => void;
  onImport: () => void;
  onSettings: () => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ onExport, onImport, onSettings, onLogout }) => {

  return (
    <header className="h-16 bg-white shadow-sm border-b border-gray-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-purple to-primary-pink flex items-center justify-center">
          <School className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">班级积分管理系统</h1>
          <p className="text-sm text-gray-500">让班级管理更轻松</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <button
          onClick={onImport}
          className="btn btn-secondary flex items-center gap-2 text-sm"
          title="导入数据"
        >
          <Upload className="w-4 h-4" />
          导入
        </button>
        
        <button
          onClick={onExport}
          className="btn btn-secondary flex items-center gap-2 text-sm"
          title="导出数据"
        >
          <Download className="w-4 h-4" />
          导出
        </button>
        
        <button
          onClick={onSettings}
          className="btn btn-secondary p-2"
          title="设置"
        >
          <Settings className="w-4 h-4" />
        </button>
        
        <div className="w-px h-6 bg-gray-300 mx-2"></div>
        
        <button
          onClick={onLogout}
          className="btn btn-secondary flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50"
          title="退出登录"
        >
          <LogOut className="w-4 h-4" />
          退出
        </button>
      </div>
    </header>
  );
};

export default Header;