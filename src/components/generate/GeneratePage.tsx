import { Play, Settings2, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useScheduler } from '@/contexts/SchedulerContext';
import { useState } from 'react';
import { GAConfig } from '@/types/scheduler';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function GeneratePage() {
  const { 
    config, 
    generate, 
    isGenerating, 
    generationProgress, 
    fitnessScore,
    conflicts,
    timetables 
  } = useScheduler();
  
  const [gaConfig, setGaConfig] = useState<GAConfig>({
    populationSize: 50,
    generations: 100,
    mutationRate: 0.1,
    crossoverRate: 0.8,
    elitismCount: 5,
  });

  const isConfigValid = () => {
    return (
      config.name.trim() !== '' &&
      config.years.length > 0 &&
      config.sections.length > 0 &&
      config.courses.length > 0 &&
      config.staff.length > 0 &&
      config.timeSlots.filter(s => !s.isBreak).length > 0
    );
  };

  const getConfigSummary = () => {
    const items = [
      { label: 'Department', value: config.name || 'Not set', valid: !!config.name },
      { label: 'Years', value: config.years.length, valid: config.years.length > 0 },
      { label: 'Sections', value: config.sections.length, valid: config.sections.length > 0 },
      { label: 'Courses', value: config.courses.length, valid: config.courses.length > 0 },
      { label: 'Staff', value: config.staff.length, valid: config.staff.length > 0 },
      { label: 'Time Slots', value: config.timeSlots.filter(s => !s.isBreak).length, valid: config.timeSlots.filter(s => !s.isBreak).length > 0 },
    ];
    return items;
  };

  const handleGenerate = async () => {
    await generate(gaConfig);
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">Generate Timetable</h2>
        <p className="text-muted-foreground">
          Configure algorithm parameters and generate conflict-free timetables
        </p>
      </div>

      {/* Configuration Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings2 className="h-5 w-5" />
            Configuration Summary
          </CardTitle>
          <CardDescription>Review your setup before generating</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {getConfigSummary().map((item) => (
              <div
                key={item.label}
                className={`flex items-center justify-between rounded-lg border p-3 ${
                  item.valid ? 'border-success/50 bg-success/5' : 'border-destructive/50 bg-destructive/5'
                }`}
              >
                <span className="text-sm font-medium">{item.label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{item.value}</span>
                  {item.valid ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* GA Parameters */}
      <Card>
        <CardHeader>
          <CardTitle>Algorithm Parameters</CardTitle>
          <CardDescription>Tune the genetic algorithm for better results</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-3">
              <Label>Population Size: {gaConfig.populationSize}</Label>
              <Slider
                value={[gaConfig.populationSize]}
                onValueChange={([v]) => setGaConfig({ ...gaConfig, populationSize: v })}
                min={20}
                max={200}
                step={10}
              />
              <p className="text-xs text-muted-foreground">
                Larger populations explore more solutions
              </p>
            </div>
            
            <div className="space-y-3">
              <Label>Generations: {gaConfig.generations}</Label>
              <Slider
                value={[gaConfig.generations]}
                onValueChange={([v]) => setGaConfig({ ...gaConfig, generations: v })}
                min={50}
                max={500}
                step={25}
              />
              <p className="text-xs text-muted-foreground">
                More generations allow better optimization
              </p>
            </div>
            
            <div className="space-y-3">
              <Label>Mutation Rate: {(gaConfig.mutationRate * 100).toFixed(0)}%</Label>
              <Slider
                value={[gaConfig.mutationRate * 100]}
                onValueChange={([v]) => setGaConfig({ ...gaConfig, mutationRate: v / 100 })}
                min={1}
                max={30}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                Higher rates add more randomness
              </p>
            </div>
            
            <div className="space-y-3">
              <Label>Crossover Rate: {(gaConfig.crossoverRate * 100).toFixed(0)}%</Label>
              <Slider
                value={[gaConfig.crossoverRate * 100]}
                onValueChange={([v]) => setGaConfig({ ...gaConfig, crossoverRate: v / 100 })}
                min={50}
                max={100}
                step={5}
              />
              <p className="text-xs text-muted-foreground">
                Probability of combining parent solutions
              </p>
            </div>
            
            <div className="space-y-3">
              <Label>Elitism Count: {gaConfig.elitismCount}</Label>
              <Slider
                value={[gaConfig.elitismCount]}
                onValueChange={([v]) => setGaConfig({ ...gaConfig, elitismCount: v })}
                min={1}
                max={20}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                Best solutions preserved each generation
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generation Status */}
      {(isGenerating || timetables.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Generation Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isGenerating && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Progress</span>
                  <span>{generationProgress.toFixed(0)}%</span>
                </div>
                <Progress value={generationProgress} />
              </div>
            )}
            
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-border p-4 text-center">
                <p className="text-2xl font-bold text-primary">{fitnessScore.toFixed(0)}</p>
                <p className="text-sm text-muted-foreground">Fitness Score</p>
              </div>
              <div className="rounded-lg border border-border p-4 text-center">
                <p className="text-2xl font-bold text-foreground">{timetables.length}</p>
                <p className="text-sm text-muted-foreground">Timetables Generated</p>
              </div>
              <div className={`rounded-lg border p-4 text-center ${
                conflicts.length === 0 ? 'border-success bg-success/5' : 'border-destructive bg-destructive/5'
              }`}>
                <p className={`text-2xl font-bold ${conflicts.length === 0 ? 'text-success' : 'text-destructive'}`}>
                  {conflicts.length}
                </p>
                <p className="text-sm text-muted-foreground">Conflicts</p>
              </div>
            </div>

            {conflicts.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Conflicts Detected</AlertTitle>
                <AlertDescription>
                  <ul className="mt-2 list-inside list-disc text-sm">
                    {conflicts.slice(0, 5).map((conflict, i) => (
                      <li key={i}>{conflict.description}</li>
                    ))}
                    {conflicts.length > 5 && (
                      <li>...and {conflicts.length - 5} more</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Generate Button */}
      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={handleGenerate}
          disabled={!isConfigValid() || isGenerating}
          className="gap-2 px-8"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Play className="h-5 w-5" />
              Generate Timetable
            </>
          )}
        </Button>
      </div>

      {!isConfigValid() && (
        <p className="text-center text-sm text-muted-foreground">
          Complete all configuration sections before generating
        </p>
      )}
    </div>
  );
}
