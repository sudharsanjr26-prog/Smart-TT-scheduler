import { Clock, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useScheduler } from '@/contexts/SchedulerContext';
import { useState } from 'react';
import { TimeSlot } from '@/types/scheduler';

export function TimeSlotsSetup() {
  const { config, setTimeSlots } = useScheduler();
  const [newSlot, setNewSlot] = useState({
    startTime: '09:00',
    endTime: '10:00',
    isBreak: false,
    breakName: '',
  });

  const handleAddSlot = () => {
    const slot: TimeSlot = {
      id: Math.random().toString(36).substr(2, 9),
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
      isBreak: newSlot.isBreak,
      breakName: newSlot.isBreak ? newSlot.breakName : undefined,
    };
    
    // Sort by start time
    const newSlots = [...config.timeSlots, slot].sort((a, b) => 
      a.startTime.localeCompare(b.startTime)
    );
    setTimeSlots(newSlots);
    
    // Calculate next slot time
    const [hours, minutes] = newSlot.endTime.split(':').map(Number);
    const nextStart = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    const nextEnd = `${String(hours + 1).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    
    setNewSlot({
      startTime: nextStart,
      endTime: nextEnd,
      isBreak: false,
      breakName: '',
    });
  };

  const handleRemoveSlot = (id: string) => {
    setTimeSlots(config.timeSlots.filter(s => s.id !== id));
  };

  return (
    <Card className="animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Time Slots</CardTitle>
            <CardDescription>Configure daily time slots including breaks</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Existing Slots */}
        <div className="space-y-2">
          {config.timeSlots.map((slot, index) => (
            <div 
              key={slot.id} 
              className={`flex items-center justify-between rounded-lg border p-3 ${
                slot.isBreak ? 'border-accent bg-accent/10' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="w-8 text-center text-sm font-medium text-muted-foreground">
                  #{index + 1}
                </span>
                <span className="font-mono text-sm">
                  {slot.startTime} - {slot.endTime}
                </span>
                {slot.isBreak && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
                    {slot.breakName || 'Break'}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => handleRemoveSlot(slot.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Add New Slot */}
        <div className="rounded-lg border border-dashed border-border p-4">
          <h4 className="mb-3 font-medium">Add Time Slot</h4>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={newSlot.startTime}
                onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={newSlot.endTime}
                onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="isBreak">Is Break?</Label>
              <div className="flex h-10 items-center">
                <Switch
                  id="isBreak"
                  checked={newSlot.isBreak}
                  onCheckedChange={(checked) => setNewSlot({ ...newSlot, isBreak: checked })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="breakName">Break Name</Label>
              <Input
                id="breakName"
                placeholder="e.g., Lunch"
                value={newSlot.breakName}
                onChange={(e) => setNewSlot({ ...newSlot, breakName: e.target.value })}
                disabled={!newSlot.isBreak}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleAddSlot} className="w-full gap-2">
                <Plus className="h-4 w-4" />
                Add Slot
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
