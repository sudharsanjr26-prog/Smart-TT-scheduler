export type CourseType = 'theory' | 'practical' | 'hybrid';

export interface Course {
  id: string;
  name: string;
  code: string;
  type: CourseType;
  theoryHoursPerWeek: number;
  practicalHoursPerWeek: number;
  yearId: string;
}

export interface Staff {
  id: string;
  name: string;
  shortName: string;
  courseIds: string[];
}

export interface Section {
  id: string;
  name: string;
  yearId: string;
}

export interface Year {
  id: string;
  name: string;
  number: number;
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isBreak: boolean;
  breakName?: string;
}

export interface DepartmentConfig {
  name: string;
  years: Year[];
  sections: Section[];
  courses: Course[];
  staff: Staff[];
  timeSlots: TimeSlot[];
}

export interface TimetableSlot {
  dayIndex: number;
  slotIndex: number;
  sectionId: string;
  courseId?: string;
  staffId?: string;
  isPractical: boolean;
  isBreak: boolean;
}

export interface Timetable {
  sectionId: string;
  slots: TimetableSlot[];
}

export interface GAConfig {
  populationSize: number;
  generations: number;
  mutationRate: number;
  crossoverRate: number;
  elitismCount: number;
}

export interface SchedulerState {
  config: DepartmentConfig;
  timetables: Timetable[];
  isGenerating: boolean;
  generationProgress: number;
  fitnessScore: number;
  conflicts: Conflict[];
}

export interface Conflict {
  type: 'staff' | 'section' | 'room';
  description: string;
  dayIndex: number;
  slotIndex: number;
  involvedIds: string[];
}

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
export type Day = typeof DAYS[number];
