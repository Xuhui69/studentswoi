import React, { useEffect } from 'react';
import { useAppStore } from './stores/useAppStore';
import { useStudentStore } from './stores/useStudentStore';
import { useRuleStore } from './stores/useRuleStore';
import { useGroupStore } from './stores/useGroupStore';
import { initializeDatabase } from './utils/database';
import MainLayout from './components/Layout/MainLayout';
import StudentsPage from './components/Students/StudentsPage';
import GroupsPage from './components/Groups/GroupsPage';
import LoginPage from './components/Auth/LoginPage';
import { ToastContainer } from './components/UI/Toast';
import './styles/index.css';

const App: React.FC = () => {
  // v2.5: 使用新的认证状态和方法
  const { 
    activeTab, 
    isInitialized, 
    isAuthenticated, // 使用 isAuthenticated
    initialize, 
    checkPassword, 
    login 
  } = useAppStore();
  
  const { loadStudents } = useStudentStore();
  const { loadRules } = useRuleStore();
  const { loadGroups } = useGroupStore();

  useEffect(() => {
    const initApp = async () => {
      try {
        await initializeDatabase();
        await initialize(); // initialize 会调用 initializeAuth
        
        await Promise.all([
          loadStudents(),
          loadRules(),
          loadGroups(),
        ]);
        
        console.log('应用初始化完成');
      } catch (error) {
        console.error('应用初始化失败:', error);
      }
    };

    initApp();
    // v2.5: 移除 checkSession 依赖
  }, [initialize, loadStudents, loadRules, loadGroups]);

  if (!isInitialized) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-pink-600 to-indigo-600">
        <div className="text-center text-white">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold mb-2">班级积分管理系统</h2>
          <p>正在初始化...</p>
        </div>
      </div>
    );
  }

  // v2.5: 新的登录处理逻辑
  const handleLogin = (password: string): boolean => {
    if (checkPassword(password)) {
      login(); // 验证成功后，调用无参数的 login
      return true;
    }
    return false;
  };

  // 如果未认证，显示登录页面
  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'students':
        return <StudentsPage />;
      case 'groups':
        return <GroupsPage />;
      default:
        return <StudentsPage />;
    }
  };

  return (
    <>
      <MainLayout>
        {renderCurrentPage()}
      </MainLayout>
      <ToastContainer />
    </>
  );
};

export default App;
