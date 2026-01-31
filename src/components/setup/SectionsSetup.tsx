import { Users, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useScheduler } from '@/contexts/SchedulerContext';
import { useState } from 'react';

export function SectionsSetup() {
  const { config, addSection, removeSection } = useScheduler();
  const [newSectionName, setNewSectionName] = useState('');
  const [selectedYearId, setSelectedYearId] = useState('');

  const handleAddSection = () => {
    if (newSectionName.trim() && selectedYearId) {
      addSection({ name: newSectionName.trim(), yearId: selectedYearId });
      setNewSectionName('');
    }
  };

  const getSectionsByYear = (yearId: string) => {
    return config.sections.filter(s => s.yearId === yearId);
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Sections / Classes</CardTitle>
            <CardDescription>Add sections for each year</CardDescription>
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
                    {getSectionsByYear(year.id).map((section) => (
                      <div
                        key={section.id}
                        className="flex items-center gap-2 rounded-md bg-secondary px-2 py-1"
                      >
                        <span className="text-sm">{section.name}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-destructive hover:text-destructive"
                          onClick={() => removeSection(section.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    {getSectionsByYear(year.id).length === 0 && (
                      <span className="text-sm text-muted-foreground">No sections added</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-end gap-3 pt-2">
              <div className="space-y-2">
                <Label>Select Year</Label>
                <Select value={selectedYearId} onValueChange={setSelectedYearId}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Choose year" />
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
                <Label htmlFor="sectionName">Section Name</Label>
                <Input
                  id="sectionName"
                  placeholder="e.g., Section A"
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  className="w-40"
                />
              </div>
              <Button onClick={handleAddSection} disabled={!selectedYearId} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Section
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
