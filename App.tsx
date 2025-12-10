import React, { useState, useEffect } from 'react';
import { GenericManager } from './components/GenericManager';
import { 
  Student, CommitteeMember, WorkPlan, MeetingRecord, 
  AwardRecord, ClassMeeting, ParentContact, ThoughtEducation,
  ColumnDefinition
} from './types';

// Tab Definitions
enum Tab {
  STUDENT = 'student',
  COMMITTEE = 'committee',
  PLAN = 'plan',
  MEETING = 'meeting',
  CLASS_MEETING = 'class_meeting',
  AWARD = 'award',
  CONTACT = 'contact',
  THOUGHT = 'thought'
}

const TABS = [
  { id: Tab.STUDENT, label: '学生情况' },
  { id: Tab.COMMITTEE, label: '班/团委' },
  { id: Tab.PLAN, label: '工作计划' },
  { id: Tab.MEETING, label: '校会记录' },
  { id: Tab.CLASS_MEETING, label: '班会记录' },
  { id: Tab.AWARD, label: '奖惩记录' },
  { id: Tab.CONTACT, label: '家长联系' },
  { id: Tab.THOUGHT, label: '思想教育' },
];

// --- Column Definitions ---

const StudentCols: ColumnDefinition<Student>[] = [
  { key: 'number', label: '学号', type: 'text' },
  { key: 'name', label: '姓名', type: 'text' },
  { key: 'gender', label: '性别', type: 'select', options: ['男', '女'] },
  { key: 'address', label: '家庭地址', type: 'text' },
  { key: 'studentPhone', label: '学生电话', type: 'text' },
  { key: 'fatherName', label: '父亲姓名', type: 'text' },
  { key: 'motherName', label: '母亲姓名', type: 'text' },
  { key: 'parentPhone', label: '联系电话', type: 'text' },
];

const CommitteeCols: ColumnDefinition<CommitteeMember>[] = [
  { key: 'type', label: '类别', type: 'select', options: ['班委会', '团支委'] },
  { key: 'role', label: '职务', type: 'text' },
  { key: 'name', label: '姓名', type: 'text' },
  { key: 'gender', label: '性别', type: 'select', options: ['男', '女'] },
  { key: 'phone', label: '联系电话', type: 'text' },
];

const PlanCols: ColumnDefinition<WorkPlan>[] = [
  { key: 'date', label: '日期', type: 'date' },
  { key: 'content', label: '计划要点', type: 'textarea' },
];

const MeetingCols: ColumnDefinition<MeetingRecord>[] = [
  { key: 'date', label: '时间', type: 'date' },
  { key: 'location', label: '地点', type: 'text' },
  { key: 'content', label: '记录内容', type: 'textarea' },
];

const ClassMeetingCols: ColumnDefinition<ClassMeeting>[] = [
  { key: 'week', label: '周次', type: 'text' },
  { key: 'date', label: '日期', type: 'date' },
  { key: 'content', label: '班会内容', type: 'textarea' },
];

const AwardCols: ColumnDefinition<AwardRecord>[] = [
  { key: 'date', label: '日期', type: 'date' },
  { key: 'name', label: '姓名', type: 'text' },
  { key: 'gender', label: '性别', type: 'select', options: ['男', '女'] },
  { key: 'content', label: '奖惩情况', type: 'textarea' },
];

const ContactCols: ColumnDefinition<ParentContact>[] = [
  { key: 'date', label: '日期', type: 'date' },
  { key: 'studentName', label: '学生姓名', type: 'text' },
  { key: 'parentName', label: '家长姓名', type: 'text' },
  { key: 'content', label: '内容', type: 'textarea' },
];

const ThoughtCols: ColumnDefinition<ThoughtEducation>[] = [
  { key: 'date', label: '日期', type: 'date' },
  { key: 'studentName', label: '学生姓名', type: 'text' },
  { key: 'content', label: '内容', type: 'textarea' },
];


function App() {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.STUDENT);

  // --- State Storage ---
  // A helper to create persistence
  const usePersistentState = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [state, setState] = useState<T>(() => {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    });

    useEffect(() => {
      localStorage.setItem(key, JSON.stringify(state));
    }, [key, state]);

    return [state, setState];
  };

  const [students, setStudents] = usePersistentState<Student[]>('db_students', []);
  const [committee, setCommittee] = usePersistentState<CommitteeMember[]>('db_committee', []);
  const [plans, setPlans] = usePersistentState<WorkPlan[]>('db_plans', []);
  const [meetings, setMeetings] = usePersistentState<MeetingRecord[]>('db_meetings', []);
  const [classMeetings, setClassMeetings] = usePersistentState<ClassMeeting[]>('db_class_meetings', []);
  const [awards, setAwards] = usePersistentState<AwardRecord[]>('db_awards', []);
  const [contacts, setContacts] = usePersistentState<ParentContact[]>('db_contacts', []);
  const [thoughts, setThoughts] = usePersistentState<ThoughtEducation[]>('db_thoughts', []);

  // --- CRUD Helpers ---
  const createCrud = <T extends { id: string }>(
    data: T[], 
    setData: React.Dispatch<React.SetStateAction<T[]>>
  ) => ({
    onSave: (item: T) => {
      setData(prev => {
        const index = prev.findIndex(i => i.id === item.id);
        if (index >= 0) {
          const newArr = [...prev];
          newArr[index] = item;
          return newArr;
        }
        return [...prev, item];
      });
    },
    onDelete: (id: string) => {
      setData(prev => prev.filter(i => i.id !== id));
    }
  });

  const renderContent = () => {
    switch (activeTab) {
      case Tab.STUDENT:
        return (
          <GenericManager
            title="学生情况表"
            data={students}
            columns={StudentCols}
            {...createCrud(students, setStudents)}
          />
        );
      case Tab.COMMITTEE:
        return (
          <GenericManager
            title="班委会/团支委名单"
            data={committee}
            columns={CommitteeCols}
            {...createCrud(committee, setCommittee)}
            renderPrintHeader={() => (
                <div className="mb-4">
                    <h1 className="text-center text-xl font-bold">第一学期班委会/团支委名单</h1>
                </div>
            )}
          />
        );
      case Tab.PLAN:
        return (
          <GenericManager
            title="工作计划要点"
            data={plans}
            columns={PlanCols}
            {...createCrud(plans, setPlans)}
            renderPrintHeader={() => (
                <div className="mb-4">
                    <h1 className="text-xl font-bold">第一学期工作计划要点</h1>
                </div>
            )}
          />
        );
      case Tab.MEETING:
        return (
          <GenericManager
            title="班主任会议/校会记录"
            data={meetings}
            columns={MeetingCols}
            {...createCrud(meetings, setMeetings)}
          />
        );
      case Tab.CLASS_MEETING:
        return (
          <GenericManager
            title="班会记录"
            data={classMeetings}
            columns={ClassMeetingCols}
            {...createCrud(classMeetings, setClassMeetings)}
          />
        );
      case Tab.AWARD:
        return (
          <GenericManager
            title="学生奖惩记录"
            data={awards}
            columns={AwardCols}
            {...createCrud(awards, setAwards)}
          />
        );
      case Tab.CONTACT:
        return (
          <GenericManager
            title="与家长(单位)联系记录"
            data={contacts}
            columns={ContactCols}
            {...createCrud(contacts, setContacts)}
          />
        );
      case Tab.THOUGHT:
        return (
          <GenericManager
            title="学生思想教育情况记录"
            data={thoughts}
            columns={ThoughtCols}
            {...createCrud(thoughts, setThoughts)}
          />
        );
      default:
        return <div>Select a tab</div>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Navigation Bar - Hidden on print */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-lg">
                C
              </div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                ClassManager <span className="text-primary">Pro</span>
              </h1>
            </div>
            {/* Simple User profile or settings placeholder could go here */}
          </div>
          
          {/* Scrollable Tabs */}
          <div className="flex space-x-1 overflow-x-auto pb-[-1px] scrollbar-hide">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm transition-all duration-200
                  ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {renderContent()}
        </div>
      </main>

      {/* Footer - Hidden on print */}
      <footer className="bg-white border-t border-slate-200 mt-auto no-print">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} ClassManager Pro. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
