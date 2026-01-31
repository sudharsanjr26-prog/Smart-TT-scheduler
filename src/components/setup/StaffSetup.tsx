import { UserCog, Plus, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useScheduler } from '@/contexts/SchedulerContext';
import { useState } from 'react';

export function StaffSetup() {
  const { config, addStaff, removeStaff, updateStaff } = useScheduler();
  const [newStaff, setNewStaff] = useState({
    name: '',
    shortName: '',
    courseIds: [] as string[],
  });
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);

  const handleAddStaff = () => {
    if (newStaff.name.trim() && newStaff.shortName.trim()) {
      addStaff({
        name: newStaff.name.trim(),
        shortName: newStaff.shortName.trim(),
        courseIds: newStaff.courseIds,
      });
      setNewStaff({ name: '', shortName: '', courseIds: [] });
    }
  };

  const toggleCourseForNewStaff = (courseId: string) => {
    setNewStaff(prev => ({
      ...prev,
      courseIds: prev.courseIds.includes(courseId)
        ? prev.courseIds.filter(id => id !== courseId)
        : [...prev.courseIds, courseId],
    }));
  };

  const toggleCourseForExistingStaff = (staffId: string, courseId: string) => {
    const staff = config.staff.find(s => s.id === staffId);
    if (!staff) return;
    
    const newCourseIds = staff.courseIds.includes(courseId)
      ? staff.courseIds.filter(id => id !== courseId)
      : [...staff.courseIds, courseId];
    
    updateStaff(staffId, { courseIds: newCourseIds });
  };

  const getCourseName = (courseId: string) => {
    const course = config.courses.find(c => c.id === courseId);
    return course ? `${course.code} - ${course.name}` : courseId;
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UserCog className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Staff / Faculty</CardTitle>
            <CardDescription>Add staff members and assign courses they can teach</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing Staff */}
        <div className="space-y-3">
          {config.staff.map((staff) => (
            <div key={staff.id} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{staff.name}</span>
                  <Badge variant="outline">{staff.shortName}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingStaffId(editingStaffId === staff.id ? null : staff.id)}
                  >
                    {editingStaffId === staff.id ? 'Done' : 'Edit Courses'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => removeStaff(staff.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {editingStaffId === staff.id ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {config.courses.map((course) => (
                    <div key={course.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`staff-${staff.id}-course-${course.id}`}
                        checked={staff.courseIds.includes(course.id)}
                        onCheckedChange={() => toggleCourseForExistingStaff(staff.id, course.id)}
                      />
                      <label 
                        htmlFor={`staff-${staff.id}-course-${course.id}`}
                        className="text-sm cursor-pointer"
                      >
                        {course.code} - {course.name}
                      </label>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-2 flex flex-wrap gap-1">
                  {staff.courseIds.length > 0 ? (
                    staff.courseIds.map((courseId) => (
                      <Badge key={courseId} variant="secondary" className="text-xs">
                        {config.courses.find(c => c.id === courseId)?.code || courseId}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">No courses assigned</span>
                  )}
                </div>
              )}
            </div>
          ))}
          {config.staff.length === 0 && (
            <p className="text-sm text-muted-foreground">No staff members added yet</p>
          )}
        </div>

        {/* Add New Staff */}
        <div className="rounded-lg border border-dashed border-border p-4">
          <h4 className="mb-3 font-medium">Add New Staff Member</h4>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="staffName">Full Name</Label>
              <Input
                id="staffName"
                placeholder="e.g., Dr. John Smith"
                value={newStaff.name}
                onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staffShortName">Short Name/Initials</Label>
              <Input
                id="staffShortName"
                placeholder="e.g., JDS"
                value={newStaff.shortName}
                onChange={(e) => setNewStaff({ ...newStaff, shortName: e.target.value })}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleAddStaff} className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Staff
              </Button>
            </div>
          </div>
          
          {config.courses.length > 0 && (
            <div className="mt-4">
              <Label className="mb-2 block">Assign Courses</Label>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {config.courses.map((course) => (
                  <div key={course.id} className="flex items-center gap-2">
                    <Checkbox
                      id={`new-staff-course-${course.id}`}
                      checked={newStaff.courseIds.includes(course.id)}
                      onCheckedChange={() => toggleCourseForNewStaff(course.id)}
                    />
                    <label 
                      htmlFor={`new-staff-course-${course.id}`}
                      className="text-sm cursor-pointer"
                    >
                      {course.code} - {course.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
