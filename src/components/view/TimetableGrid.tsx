import { useScheduler } from '@/contexts/SchedulerContext';
import { DAYS, Timetable } from '@/types/scheduler';
import { cn } from '@/lib/utils';

interface TimetableGridProps {
  timetable: Timetable;
}

export function TimetableGrid({ timetable }: TimetableGridProps) {
  const { config } = useScheduler();
  
  const section = config.sections.find(s => s.id === timetable.sectionId);
  const year = config.years.find(y => y.id === section?.yearId);
  
  const getSlot = (dayIndex: number, slotIndex: number) => {
    return timetable.slots.find(
      s => s.dayIndex === dayIndex && s.slotIndex === slotIndex
    );
  };
  
  const getCellClass = (slot: typeof timetable.slots[0] | undefined) => {
    if (!slot) return 'timetable-cell-empty';
    if (slot.isBreak) return 'timetable-cell-break';
    if (!slot.courseId) return 'timetable-cell-empty';
    
    const course = config.courses.find(c => c.id === slot.courseId);
    if (!course) return 'timetable-cell-empty';
    
    if (slot.isPractical) return 'timetable-cell-practical';
    if (course.type === 'hybrid') return 'timetable-cell-hybrid';
    return 'timetable-cell-theory';
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
      <div className="min-w-[800px]">
        {/* Header */}
        <div className="grid grid-cols-[100px_repeat(5,1fr)] border-b border-border bg-muted/50">
          <div className="p-3 font-semibold text-center text-sm">Time</div>
          {DAYS.map((day) => (
            <div key={day} className="p-3 font-semibold text-center text-sm border-l border-border">
              {day}
            </div>
          ))}
        </div>
        
        {/* Time slots */}
        {config.timeSlots.map((timeSlot, slotIndex) => (
          <div 
            key={timeSlot.id} 
            className={cn(
              "grid grid-cols-[100px_repeat(5,1fr)]",
              slotIndex < config.timeSlots.length - 1 && "border-b border-border"
            )}
          >
            <div className="p-2 text-center text-xs text-muted-foreground flex flex-col justify-center">
              <span className="font-medium">{timeSlot.startTime}</span>
              <span className="text-[10px]">to</span>
              <span className="font-medium">{timeSlot.endTime}</span>
            </div>
            
            {DAYS.map((_, dayIndex) => {
              const slot = getSlot(dayIndex, slotIndex);
              const course = slot?.courseId ? config.courses.find(c => c.id === slot.courseId) : null;
              const staff = slot?.staffId ? config.staff.find(s => s.id === slot.staffId) : null;
              
              return (
                <div
                  key={dayIndex}
                  className={cn(
                    "p-2 border-l border-border min-h-[80px] timetable-cell",
                    getCellClass(slot)
                  )}
                >
                  {slot?.isBreak ? (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-sm font-medium text-accent">
                        {timeSlot.breakName || 'Break'}
                      </span>
                    </div>
                  ) : course ? (
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <p className="font-semibold text-sm">{course.code}</p>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {course.name}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-[10px] font-medium uppercase tracking-wide opacity-70">
                          {slot?.isPractical ? 'LAB' : 'LEC'}
                        </span>
                        {staff && (
                          <span className="text-[10px] bg-background/50 px-1 rounded">
                            {staff.shortName}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-xs text-muted-foreground">—</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
