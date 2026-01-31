import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useScheduler } from '@/contexts/SchedulerContext';
import { useState } from 'react';
import { CourseType } from '@/types/scheduler';

export function CoursesSetup() {
  const { config, addCourse, removeCourse } = useScheduler();
  const [newCourse, setNewCourse] = useState({
    name: '',
    code: '',
    type: 'theory' as CourseType,
    theoryHoursPerWeek: 3,
    practicalHoursPerWeek: 0,
    yearId: '',
  });

  const handleAddCourse = () => {
    if (newCourse.name.trim() && newCourse.code.trim() && newCourse.yearId) {
      addCourse({
        ...newCourse,
        name: newCourse.name.trim(),
        code: newCourse.code.trim(),
      });
      setNewCourse({
        ...newCourse,
        name: '',
        code: '',
      });
    }
  };

  const handleTypeChange = (type: CourseType) => {
    let theory = newCourse.theoryHoursPerWeek;
    let practical = newCourse.practicalHoursPerWeek;
    
    if (type === 'theory') {
      practical = 0;
      theory = theory || 3;
    } else if (type === 'practical') {
      theory = 0;
      practical = practical || 2;
    } else {
      theory = theory || 2;
      practical = practical || 2;
    }
    
    setNewCourse({ ...newCourse, type, theoryHoursPerWeek: theory, practicalHoursPerWeek: practical });
  };

  const getCoursesByYear = (yearId: string) => {
    return config.courses.filter(c => c.yearId === yearId);
  };

  const getTypeColor = (type: CourseType) => {
    switch (type) {
      case 'theory': return 'bg-timetable-theory text-primary-foreground';
      case 'practical': return 'bg-timetable-practical text-primary-foreground';
      case 'hybrid': return 'bg-timetable-hybrid text-primary-foreground';
    }
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Courses</CardTitle>
            <CardDescription>Add courses with theory/practical hours for each year</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {config.years.length === 0 ? (
          <p className="text-sm text-muted-foreground">Please add years first</p>
        ) : (
          <>
            <div className="space-y-3">
              {config.years.map((year) => (
                <div key={year.id} className="rounded-lg border border-border p-3">
                  <h4 className="mb-2 font-medium">{year.name}</h4>
                  <div className="flex flex-wrap gap-2">
                    {getCoursesByYear(year.id).map((course) => (
                      <div
                        key={course.id}
                        className="flex items-center gap-2 rounded-md bg-secondary px-2 py-1"
                      >
                        <Badge variant="secondary" className={getTypeColor(course.type)}>
                          {course.type}
                        </Badge>
                        <span className="text-sm font-medium">{course.code}</span>
                        <span className="text-sm text-muted-foreground">{course.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({course.theoryHoursPerWeek}T + {course.practicalHoursPerWeek}P)
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-destructive hover:text-destructive"
                          onClick={() => removeCourse(course.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    {getCoursesByYear(year.id).length === 0 && (
                      <span className="text-sm text-muted-foreground">No courses added</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label>Year</Label>
                <Select 
                  value={newCourse.yearId} 
                  onValueChange={(v) => setNewCourse({ ...newCourse, yearId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {config.years.map((year) => (
                      <SelectItem key={year.id} value={year.id}>
                        {year.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="courseCode">Course Code</Label>
                <Input
                  id="courseCode"
                  placeholder="e.g., CS101"
                  value={newCourse.code}
                  onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="courseName">Course Name</Label>
                <Input
                  id="courseName"
                  placeholder="e.g., Data Structures"
                  value={newCourse.name}
                  onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Course Type</Label>
                <Select 
                  value={newCourse.type} 
                  onValueChange={(v) => handleTypeChange(v as CourseType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="theory">Theory Only</SelectItem>
                    <SelectItem value="practical">Practical Only</SelectItem>
                    <SelectItem value="hybrid">Theory + Practical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="theoryHours">Theory Hours/Week</Label>
                <Input
                  id="theoryHours"
                  type="number"
                  min={0}
                  max={10}
                  value={newCourse.theoryHoursPerWeek}
                  onChange={(e) => setNewCourse({ 
                    ...newCourse, 
                    theoryHoursPerWeek: parseInt(e.target.value) || 0 
                  })}
                  disabled={newCourse.type === 'practical'}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="practicalHours">Practical Hours/Week</Label>
                <Input
                  id="practicalHours"
                  type="number"
                  min={0}
                  max={10}
                  value={newCourse.practicalHoursPerWeek}
                  onChange={(e) => setNewCourse({ 
                    ...newCourse, 
                    practicalHoursPerWeek: parseInt(e.target.value) || 0 
                  })}
                  disabled={newCourse.type === 'theory'}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAddCourse} disabled={!newCourse.yearId} className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Add Course
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
