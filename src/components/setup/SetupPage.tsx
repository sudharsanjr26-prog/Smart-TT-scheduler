import { DepartmentSetup } from './DepartmentSetup';
import { YearsSetup } from './YearsSetup';
import { SectionsSetup } from './SectionsSetup';
import { CoursesSetup } from './CoursesSetup';
import { StaffSetup } from './StaffSetup';
import { TimeSlotsSetup } from './TimeSlotsSetup';

export function SetupPage() {
  return (
    <div className="space-y-6 pb-10">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">Department Setup</h2>
        <p className="text-muted-foreground">
          Configure your department's structure, courses, staff, and schedule
        </p>
      </div>
      
      <DepartmentSetup />
      <YearsSetup />
      <SectionsSetup />
      <CoursesSetup />
      <StaffSetup />
      <TimeSlotsSetup />
    </div>
  );
}
