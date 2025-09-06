import React, { useState, useEffect, useMemo, memo } from 'react';
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core';
import { Plus, Users } from 'lucide-react';
import { useGroupStore } from '../../stores/useGroupStore';
import { useStudentStore } from '../../stores/useStudentStore';
import { Student, Group } from '../../types';
import DroppableGroupArea from './DroppableGroupArea';
import GroupMemberModal from './GroupMemberModal';
import AddGroupMemberModal from './AddGroupMemberModal';
import CreateGroupModal from './CreateGroupModal';
import EditGroupNameModal from './EditGroupNameModal';
import RightSidebar from '../Layout/RightSidebar';
import Button from '../UI/Button';
import { showToast } from '../UI/Toast';
import ConfirmDialog from '../UI/ConfirmDialog';
import BatchPointsModal from '../Students/BatchPointsModal';

const GroupsPage: React.FC = () => {
  const {
    groups,
    isLoading: groupsLoading,
    loadGroups,
    addGroup,
    updateGroup,
    deleteGroup,
    addMemberToGroup,
    removeMemberFromGroup,
  } = useGroupStore();

  const {
    students,
    isLoading: studentsLoading,
    loadStudents,
    updateStudent,
    addPoints,
  } = useStudentStore();

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [renameModal, setRenameModal] = useState<{ isOpen: boolean; group: Group | null }>({ isOpen: false, group: null });
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; group: Group | null }>({ isOpen: false, group: null });
  const [groupBatchModal, setGroupBatchModal] = useState<{ isOpen: boolean; type: 'add' | 'deduct'; groupId: string }>({ isOpen: false, type: 'add', groupId: '' });
  const [addMemberModal, setAddMemberModal] = useState<{
    isOpen: boolean;
    groupId: string;
    groupName: string;
  }>({
    isOpen: false,
    groupId: '',
    groupName: '',
  });

  useEffect(() => {
    loadGroups();
    loadStudents();
  }, [loadGroups, loadStudents]);

  // 监听学生数据变化，确保小组页面实时更新
  useEffect(() => {
    // 当学生数据发生变化时，强制重新渲染
    // 这确保了学生管理页面的头像/姓名更新能立即反映到小组管理页面
  }, [students]);

  // 获取未分组的学生
  const ungroupedStudents = useMemo(() => {
    return students.filter(student => !student.groupId);
  }, [students]);

  // v1.4 移除搜索功能：简化界面

  // 获取各小组的学生
  const getGroupStudents = (groupId: string) => {
    return students.filter(student => student.groupId === groupId);
  };

  // 处理拖拽结束
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const draggedData = active.data.current;
    const dropData = over.data.current;

    if (draggedData?.type === 'student' && dropData?.type === 'group') {
      const student = draggedData.student as Student;
      const targetGroupId = dropData.groupId as string;
      const sourceGroupId = draggedData.sourceGroupId as string;

      // 检查目标小组是否已满
      const targetGroupStudents = getGroupStudents(targetGroupId);
      if (targetGroupStudents.length >= 50) {
        alert('该小组已满员（50人），无法添加更多学生');
        return;
      }

      // 移动学生到目标小组
      if (sourceGroupId && sourceGroupId !== targetGroupId) {
        // 从一个小组移动到另一个小组
        removeMemberFromGroup(sourceGroupId, student.id);
        addMemberToGroup(targetGroupId, student.id);
      } else if (!sourceGroupId) {
        // 从未分组移动到小组
        addMemberToGroup(targetGroupId, student.id);
      }
    }
  };

  // 创建新小组
  const handleCreateGroup = (name: string, description: string) => {
    addGroup({
      name,
      description,
      memberIds: [],
    });
    showToast.success(`小组“${name}”创建成功`);
  };

  // 编辑小组（主题弹窗）
  const handleEditGroup = (group: Group) => {
    setRenameModal({ isOpen: true, group });
  };

  // 删除小组（主题弹窗）
  const handleDeleteGroup = (group: Group) => {
    setDeleteModal({ isOpen: true, group });
  };

  // 添加学生到小组
  const handleAddStudent = (groupId: string) => {
    if (ungroupedStudents.length === 0) {
      alert('没有可添加的学生，所有学生都已分组');
      return;
    }

    // 检查目标小组是否已满
    const targetGroupStudents = getGroupStudents(groupId);
    if (targetGroupStudents.length >= 50) {
      alert('该小组已满员（50人），无法添加更多学生');
      return;
    }

    const targetGroup = groups.find(g => g.id === groupId);
    if (!targetGroup) return;

    // 打开友好的选择模态框
    setAddMemberModal({
      isOpen: true,
      groupId,
      groupName: targetGroup.name,
    });
  };

  // 处理添加成员到小组
  const handleConfirmAddMember = (studentId: string) => {
    if (addMemberModal.groupId) {
      addMemberToGroup(addMemberModal.groupId, studentId);
    }
  };

  // 关闭添加成员模态框
  const handleCloseAddMemberModal = () => {
    setAddMemberModal({
      isOpen: false,
      groupId: '',
      groupName: '',
    });
  };

  // 批量加分
  const handleBatchAddPoints = (groupId: string, points: number, reason: string) => {
    const groupStudents = getGroupStudents(groupId);
    if (groupStudents.length === 0) {
      alert('该小组暂无成员');
      return;
    }
    
    // 为小组内所有学生加分
    groupStudents.forEach(student => {
      addPoints(student.id, points, reason);
    });
  };

  // 查看学生详情
  const handleStudentDoubleClick = (student: Student) => {
    setSelectedStudent(student);
  };

  // 不再阻塞整页渲染：改为在页面内显示加载指示，避免因某些环境下持久化库响应慢而看不到主体内容

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="flex-1 flex">
        {/* 主内容区 */}
        <div className="flex-1 p-6 overflow-y-auto">
          {(groupsLoading || studentsLoading) && (
            <div className="mb-4 flex items-center gap-2 text-purple-600">
              <div className="w-5 h-5 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
              <span>加载中…</span>
            </div>
          )}
          {/* 工具栏 */}
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-900">小组管理</h2>
              <Button
                icon={Plus}
                onClick={() => setIsCreateGroupModalOpen(true)}
              >
                创建小组
              </Button>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
共{groups.length}个小组
              </span>
            </div>
          </div>

          {/* 小组列表 */}
          {groups.length > 0 ? (
            <div className="space-y-6">
              {groups.map((group) => (
                <DroppableGroupArea
                  key={group.id}
                  group={group}
                  students={getGroupStudents(group.id)}
                  onEditGroup={handleEditGroup}
                  onDeleteGroup={handleDeleteGroup}
                  onAddStudent={handleAddStudent}
                  onBatchAddPoints={handleBatchAddPoints}
                  onOpenBatchModal={(groupId, type) => setGroupBatchModal({ isOpen: true, type, groupId })}
                  onStudentDoubleClick={handleStudentDoubleClick}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">还没有创建小组</h3>
              <p className="text-gray-500 mb-6">创建小组来管理学生，支持拖拽分组</p>
              <Button
                icon={Plus}
                onClick={() => setIsCreateGroupModalOpen(true)}
              >
                创建第一个小组
              </Button>
            </div>
          )}
        </div>

        {/* 4列功能边栏 */}
        <RightSidebar />
      </div>
      
      {/* 学生详情弹窗 */}
      <GroupMemberModal
        student={selectedStudent}
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />
      {/* 编辑组名 */}
      <EditGroupNameModal
        isOpen={renameModal.isOpen}
        defaultName={renameModal.group?.name || ''}
        onClose={() => setRenameModal({ isOpen: false, group: null })}
        onSave={(newName) => renameModal.group && updateGroup(renameModal.group.id, { name: newName })}
      />

      {/* 删除确认 */}
      <ConfirmDialog
        isOpen={deleteModal.isOpen}
        title="确认删除"
        message={<div>
          <p>删除小组“{deleteModal.group?.name}”？</p>
          {deleteModal.group && getGroupStudents(deleteModal.group.id).length > 0 && (
            <p className="text-sm text-gray-600 mt-1">组内 {getGroupStudents(deleteModal.group.id).length} 名成员将被移回未分组。</p>
          )}
        </div>}
        variant="danger"
        confirmText="确认删除"
        onConfirm={() => {
          const g = deleteModal.group;
          if (g) {
            // 将小组内的学生移回未分组
            const list = getGroupStudents(g.id);
            list.forEach(student => updateStudent(student.id, { groupId: undefined }));
            deleteGroup(g.id);
          }
          setDeleteModal({ isOpen: false, group: null });
        }}
        onClose={() => setDeleteModal({ isOpen: false, group: null })}
      />

      
      
      {/* 创建小组模态框 */}
      <CreateGroupModal
        isOpen={isCreateGroupModalOpen}
        onClose={() => setIsCreateGroupModalOpen(false)}
        onCreateGroup={handleCreateGroup}
      />
      
      {/* 添加成员模态框 */}
      <AddGroupMemberModal
        isOpen={addMemberModal.isOpen}
        onClose={handleCloseAddMemberModal}
        groupName={addMemberModal.groupName}
        ungroupedStudents={ungroupedStudents}
        onAddMember={handleConfirmAddMember}
      />
      {/* 小组批量加/减分：复用学生批量 modal */}
      <BatchPointsModal
        isOpen={groupBatchModal.isOpen}
        onClose={() => setGroupBatchModal({ ...groupBatchModal, isOpen: false })}
        type={groupBatchModal.type}
        selectedStudents={groupBatchModal.groupId ? getGroupStudents(groupBatchModal.groupId) : []}
        onConfirm={async (points, reason) => {
          const gid = groupBatchModal.groupId;
          await handleBatchAddPoints(gid, points, reason);
        }}
      />
      
      {/* v1.4 界面精简：移除未分组学生浮动框，减少界面干扰 */}
    </DndContext>
  );
};

// v1.3 性能优化：使用React.memo避免不必要的重渲染
export default memo(GroupsPage);
