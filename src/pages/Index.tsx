import { useState } from 'react';
import { SchedulerProvider } from '@/contexts/SchedulerContext';
import { Header } from '@/components/layout/Header';
import { SetupPage } from '@/components/setup/SetupPage';
import { GeneratePage } from '@/components/generate/GeneratePage';
import { ViewPage } from '@/components/view/ViewPage';

const Index = () => {
  const [currentStep, setCurrentStep] = useState(0);

  return (
    <SchedulerProvider>
      <div className="min-h-screen bg-background">
        <Header currentStep={currentStep} onStepChange={setCurrentStep} />
        
        <main className="container py-8">
          {currentStep === 0 && <SetupPage />}
          {currentStep === 1 && <GeneratePage />}
          {currentStep === 2 && <ViewPage />}
        </main>
      </div>
    </SchedulerProvider>
  );
};

export default Index;
