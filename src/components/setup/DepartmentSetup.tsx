import { Building2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useScheduler } from '@/contexts/SchedulerContext';

export function DepartmentSetup() {
  const { config, setDepartmentName } = useScheduler();

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Department Information</CardTitle>
            <CardDescription>Enter the name of your department</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label htmlFor="deptName">Department Name</Label>
          <Input
            id="deptName"
            placeholder="e.g., Information Technology"
            value={config.name}
            onChange={(e) => setDepartmentName(e.target.value)}
            className="max-w-md"
          />
        </div>
      </CardContent>
    </Card>
  );
}
