import { useState } from 'react';
import { Calendar, Users, User, Download, Filter } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useScheduler } from '@/contexts/SchedulerContext';
import { TimetableGrid } from './TimetableGrid';
import { DAYS } from '@/types/scheduler';

export function ViewPage() {
  const { config, timetables, conflicts, fitnessScore } = useScheduler();
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [selectedStaff, setSelectedStaff] = useState<string>('');
  const [viewMode, setViewMode] = useState<'section' | 'staff'>('section');

  const filteredTimetables = timetables.filter(tt => {
    if (selectedYear === 'all') return true;
    const section = config.sections.find(s => s.id === tt.sectionId);
    return section?.yearId === selectedYear;
  });

  const getStaffTimetable = (staffId: string) => {
    const staffSlots: { day: string; time: string; course: string; section: string; isPractical: boolean }[] = [];
    
    timetables.forEach(tt => {
      const section = config.sections.find(s => s.id === tt.sectionId);
      const year = config.years.find(y => y.id === section?.yearId);
      
      tt.slots.forEach(slot => {
        if (slot.staffId === staffId && slot.courseId) {
          const course = config.courses.find(c => c.id === slot.courseId);
          const timeSlot = config.timeSlots[slot.slotIndex];
          
          staffSlots.push({
            day: DAYS[slot.dayIndex],
            time: `${timeSlot?.startTime} - ${timeSlot?.endTime}`,
            course: course?.code || '',
            section: `${year?.name} - ${section?.name}`,
            isPractical: slot.isPractical,
          });
        }
      });
    });
    
    return staffSlots;
  };

  if (timetables.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
            <CardTitle>No Timetables Generated</CardTitle>
            <CardDescription>
              Go to the Generate tab to create timetables for your department
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">View Timetables</h2>
          <p className="text-muted-foreground">
            Browse generated schedules by section or faculty
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={conflicts.length === 0 ? 'default' : 'destructive'}>
            {conflicts.length === 0 ? 'No Conflicts' : `${conflicts.length} Conflicts`}
          </Badge>
          <Badge variant="outline">Fitness: {fitnessScore.toFixed(0)}</Badge>
        </div>
      </div>

      {/* View Mode Tabs */}
      <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'section' | 'staff')}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="section" className="gap-2">
              <Users className="h-4 w-4" />
              By Section
            </TabsTrigger>
            <TabsTrigger value="staff" className="gap-2">
              <User className="h-4 w-4" />
              By Faculty
            </TabsTrigger>
          </TabsList>
          
          {viewMode === 'section' && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {config.years.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          
          {viewMode === 'staff' && (
            <Select value={selectedStaff} onValueChange={setSelectedStaff}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select faculty" />
              </SelectTrigger>
              <SelectContent>
                {config.staff.map((staff) => (
                  <SelectItem key={staff.id} value={staff.id}>
                    {staff.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <TabsContent value="section" className="mt-6 space-y-6">
          {filteredTimetables.map((tt) => {
            const section = config.sections.find(s => s.id === tt.sectionId);
            const year = config.years.find(y => y.id === section?.yearId);
            
            return (
              <Card key={tt.sectionId} className="overflow-hidden">
                <CardHeader className="bg-muted/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {year?.name} - {section?.name}
                      </CardTitle>
                      <CardDescription>
                        Weekly Schedule
                      </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Download className="h-4 w-4" />
                      Export
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <TimetableGrid timetable={tt} />
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="staff" className="mt-6">
          {selectedStaff ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  {config.staff.find(s => s.id === selectedStaff)?.name}'s Schedule
                </CardTitle>
                <CardDescription>Weekly teaching schedule</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="p-3 text-left font-semibold">Day</th>
                        <th className="p-3 text-left font-semibold">Time</th>
                        <th className="p-3 text-left font-semibold">Course</th>
                        <th className="p-3 text-left font-semibold">Section</th>
                        <th className="p-3 text-left font-semibold">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getStaffTimetable(selectedStaff).map((slot, i) => (
                        <tr key={i} className="border-b border-border last:border-0">
                          <td className="p-3">{slot.day}</td>
                          <td className="p-3 font-mono text-sm">{slot.time}</td>
                          <td className="p-3 font-medium">{slot.course}</td>
                          <td className="p-3">{slot.section}</td>
                          <td className="p-3">
                            <Badge variant={slot.isPractical ? 'default' : 'secondary'}>
                              {slot.isPractical ? 'Practical' : 'Theory'}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                      {getStaffTimetable(selectedStaff).length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-muted-foreground">
                            No classes assigned
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <User className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">Select a faculty member to view their schedule</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-l-4 border-l-timetable-theory bg-timetable-theory-light" />
              <span className="text-sm">Theory Class</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-l-4 border-l-timetable-practical bg-timetable-practical-light" />
              <span className="text-sm">Practical/Lab</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-l-4 border-l-timetable-hybrid bg-timetable-hybrid-light" />
              <span className="text-sm">Hybrid Course</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-l-4 border-l-timetable-break bg-timetable-break-light" />
              <span className="text-sm">Break</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
