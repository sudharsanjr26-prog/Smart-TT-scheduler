import { GraduationCap, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useScheduler } from '@/contexts/SchedulerContext';
import { useState } from 'react';

export function YearsSetup() {
  const { config, addYear, removeYear } = useScheduler();
  const [newYearName, setNewYearName] = useState('');
  const [newYearNumber, setNewYearNumber] = useState(1);

  const handleAddYear = () => {
    if (newYearName.trim()) {
      addYear({ name: newYearName.trim(), number: newYearNumber });
      setNewYearName('');
      setNewYearNumber(config.years.length + 2);
    }
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Academic Years</CardTitle>
            <CardDescription>Add the years/batches in your department</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {config.years.map((year) => (
            <div
              key={year.id}
              className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-2"
            >
              <span className="font-medium">{year.name}</span>
              <span className="text-xs text-muted-foreground">Year {year.number}</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-destructive hover:text-destructive"
                onClick={() => removeYear(year.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
        
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="yearName">Year Name</Label>
            <Input
              id="yearName"
              placeholder="e.g., First Year"
              value={newYearName}
              onChange={(e) => setNewYearName(e.target.value)}
              className="w-48"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="yearNumber">Year Number</Label>
            <Input
              id="yearNumber"
              type="number"
              min={1}
              max={10}
              value={newYearNumber}
              onChange={(e) => setNewYearNumber(parseInt(e.target.value) || 1)}
              className="w-24"
            />
          </div>
          <Button onClick={handleAddYear} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Year
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
