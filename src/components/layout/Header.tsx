import { Calendar, Settings, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useScheduler } from '@/contexts/SchedulerContext';

interface HeaderProps {
  currentStep: number;
  onStepChange: (step: number) => void;
}

const steps = [
  { id: 0, name: 'Setup', icon: Settings },
  { id: 1, name: 'Generate', icon: Calendar },
  { id: 2, name: 'View', icon: BarChart3 },
];

export function Header({ currentStep, onStepChange }: HeaderProps) {
  const { config } = useScheduler();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-card/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Smart Scheduler</h1>
            {config.name && (
              <p className="text-xs text-muted-foreground">{config.name} Department</p>
            )}
          </div>
        </div>
        
        <nav className="flex items-center gap-1">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isPast = currentStep > step.id;
            
            return (
              <Button
                key={step.id}
                variant={isActive ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onStepChange(step.id)}
                className={`gap-2 ${isPast ? 'text-primary' : ''}`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{step.name}</span>
              </Button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
