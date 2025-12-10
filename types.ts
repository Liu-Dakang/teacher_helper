export interface BaseEntity {
  id: string;
}

export interface Student extends BaseEntity {
  number: string;
  name: string;
  gender: string;
  address: string;
  studentPhone: string;
  fatherName: string;
  motherName: string;
  parentPhone: string;
}

export interface CommitteeMember extends BaseEntity {
  role: string;
  name: string;
  gender: string;
  phone: string;
  type: 'Class' | 'Branch'; // 班委 or 团支委
}

export interface WorkPlan extends BaseEntity {
  date: string; // YYYY-MM-DD
  content: string;
}

export interface MeetingRecord extends BaseEntity {
  date: string;
  location: string;
  content: string;
}

export interface AwardRecord extends BaseEntity {
  date: string;
  name: string;
  gender: string;
  content: string;
}

export interface ClassMeeting extends BaseEntity {
  week: string;
  date: string;
  content: string;
}

export interface ParentContact extends BaseEntity {
  date: string;
  studentName: string;
  parentName: string;
  content: string;
}

export interface ThoughtEducation extends BaseEntity {
  studentName: string;
  date: string;
  content: string;
}

// Union type for all data
export type AppData = 
  | Student 
  | CommitteeMember 
  | WorkPlan 
  | MeetingRecord 
  | AwardRecord 
  | ClassMeeting 
  | ParentContact 
  | ThoughtEducation;

export type ColumnType = 'text' | 'date' | 'select' | 'textarea';

export interface ColumnDefinition<T> {
  key: keyof T;
  label: string;
  type: ColumnType;
  options?: string[]; // For select inputs
  width?: string;
}
