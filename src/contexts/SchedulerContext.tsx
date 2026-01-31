import React, { createContext, useContext, useState, useCallback } from 'react';
import { 
  DepartmentConfig, 
  Timetable, 
  Year, 
  Section, 
  Course, 
  Staff, 
  TimeSlot,
  Conflict,
  GAConfig
} from '@/types/scheduler';
import { generateTimetable } from '@/lib/geneticAlgorithm';

interface SchedulerContextType {
  config: DepartmentConfig;
  timetables: Timetable[];
  isGenerating: boolean;
  generationProgress: number;
  fitnessScore: number;
  conflicts: Conflict[];
  
  // Config setters
  setDepartmentName: (name: string) => void;
  addYear: (year: Omit<Year, 'id'>) => void;
  updateYear: (id: string, year: Partial<Year>) => void;
  removeYear: (id: string) => void;
  addSection: (section: Omit<Section, 'id'>) => void;
  updateSection: (id: string, section: Partial<Section>) => void;
  removeSection: (id: string) => void;
  addCourse: (course: Omit<Course, 'id'>) => void;
  updateCourse: (id: string, course: Partial<Course>) => void;
  removeCourse: (id: string) => void;
  addStaff: (staff: Omit<Staff, 'id'>) => void;
  updateStaff: (id: string, staff: Partial<Staff>) => void;
  removeStaff: (id: string) => void;
  setTimeSlots: (slots: TimeSlot[]) => void;
  
  // Generation
  generate: (gaConfig?: GAConfig) => Promise<void>;
  clearTimetables: () => void;
}

const defaultTimeSlots: TimeSlot[] = [
  { id: '1', startTime: '09:00', endTime: '10:00', isBreak: false },
  { id: '2', startTime: '10:00', endTime: '11:00', isBreak: false },
  { id: '3', startTime: '11:00', endTime: '11:15', isBreak: true, breakName: 'Short Break' },
  { id: '4', startTime: '11:15', endTime: '12:15', isBreak: false },
  { id: '5', startTime: '12:15', endTime: '13:15', isBreak: false },
  { id: '6', startTime: '13:15', endTime: '14:00', isBreak: true, breakName: 'Lunch Break' },
  { id: '7', startTime: '14:00', endTime: '15:00', isBreak: false },
  { id: '8', startTime: '15:00', endTime: '16:00', isBreak: false },
];

const SchedulerContext = createContext<SchedulerContextType | null>(null);

export function SchedulerProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<DepartmentConfig>({
    name: '',
    years: [],
    sections: [],
    courses: [],
    staff: [],
    timeSlots: defaultTimeSlots,
  });
  
  const [timetables, setTimetables] = useState<Timetable[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [fitnessScore, setFitnessScore] = useState(0);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  
  const generateId = () => Math.random().toString(36).substr(2, 9);
  
  const setDepartmentName = useCallback((name: string) => {
    setConfig(prev => ({ ...prev, name }));
  }, []);
  
  const addYear = useCallback((year: Omit<Year, 'id'>) => {
    setConfig(prev => ({
      ...prev,
      years: [...prev.years, { ...year, id: generateId() }],
    }));
  }, []);
  
  const updateYear = useCallback((id: string, year: Partial<Year>) => {
    setConfig(prev => ({
      ...prev,
      years: prev.years.map(y => y.id === id ? { ...y, ...year } : y),
    }));
  }, []);
  
  const removeYear = useCallback((id: string) => {
    setConfig(prev => ({
      ...prev,
      years: prev.years.filter(y => y.id !== id),
      sections: prev.sections.filter(s => s.yearId !== id),
      courses: prev.courses.filter(c => c.yearId !== id),
    }));
  }, []);
  
  const addSection = useCallback((section: Omit<Section, 'id'>) => {
    setConfig(prev => ({
      ...prev,
      sections: [...prev.sections, { ...section, id: generateId() }],
    }));
  }, []);
  
  const updateSection = useCallback((id: string, section: Partial<Section>) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.map(s => s.id === id ? { ...s, ...section } : s),
    }));
  }, []);
  
  const removeSection = useCallback((id: string) => {
    setConfig(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== id),
    }));
  }, []);
  
  const addCourse = useCallback((course: Omit<Course, 'id'>) => {
    setConfig(prev => ({
      ...prev,
      courses: [...prev.courses, { ...course, id: generateId() }],
    }));
  }, []);
  
  const updateCourse = useCallback((id: string, course: Partial<Course>) => {
    setConfig(prev => ({
      ...prev,
      courses: prev.courses.map(c => c.id === id ? { ...c, ...course } : c),
    }));
  }, []);
  
  const removeCourse = useCallback((id: string) => {
    setConfig(prev => ({
      ...prev,
      courses: prev.courses.filter(c => c.id !== id),
      staff: prev.staff.map(s => ({
        ...s,
        courseIds: s.courseIds.filter(cId => cId !== id),
      })),
    }));
  }, []);
  
  const addStaff = useCallback((staff: Omit<Staff, 'id'>) => {
    setConfig(prev => ({
      ...prev,
      staff: [...prev.staff, { ...staff, id: generateId() }],
    }));
  }, []);
  
  const updateStaff = useCallback((id: string, staff: Partial<Staff>) => {
    setConfig(prev => ({
      ...prev,
      staff: prev.staff.map(s => s.id === id ? { ...s, ...staff } : s),
    }));
  }, []);
  
  const removeStaff = useCallback((id: string) => {
    setConfig(prev => ({
      ...prev,
      staff: prev.staff.filter(s => s.id !== id),
    }));
  }, []);
  
  const setTimeSlots = useCallback((slots: TimeSlot[]) => {
    setConfig(prev => ({ ...prev, timeSlots: slots }));
  }, []);
  
  const generate = useCallback(async (gaConfig?: GAConfig) => {
    setIsGenerating(true);
    setGenerationProgress(0);
    
    // Use setTimeout to allow UI to update
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      const result = generateTimetable(
        config,
        gaConfig,
        (progress, fitness) => {
          setGenerationProgress(progress);
          setFitnessScore(fitness);
        }
      );
      
      setTimetables(result.timetables);
      setConflicts(result.conflicts);
      setFitnessScore(result.fitness);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(100);
    }
  }, [config]);
  
  const clearTimetables = useCallback(() => {
    setTimetables([]);
    setConflicts([]);
    setFitnessScore(0);
    setGenerationProgress(0);
  }, []);
  
  return (
    <SchedulerContext.Provider
      value={{
        config,
        timetables,
        isGenerating,
        generationProgress,
        fitnessScore,
        conflicts,
        setDepartmentName,
        addYear,
        updateYear,
        removeYear,
        addSection,
        updateSection,
        removeSection,
        addCourse,
        updateCourse,
        removeCourse,
        addStaff,
        updateStaff,
        removeStaff,
        setTimeSlots,
        generate,
        clearTimetables,
      }}
    >
      {children}
    </SchedulerContext.Provider>
  );
}

export function useScheduler() {
  const context = useContext(SchedulerContext);
  if (!context) {
    throw new Error('useScheduler must be used within a SchedulerProvider');
  }
  return context;
}
