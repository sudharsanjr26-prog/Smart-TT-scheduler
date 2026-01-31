import { 
  DepartmentConfig, 
  Timetable, 
  TimetableSlot, 
  GAConfig, 
  Conflict,
  DAYS 
} from '@/types/scheduler';

interface Chromosome {
  timetables: Timetable[];
  fitness: number;
}

const DEFAULT_GA_CONFIG: GAConfig = {
  populationSize: 50,
  generations: 100,
  mutationRate: 0.1,
  crossoverRate: 0.8,
  elitismCount: 5,
};

export function generateTimetable(
  config: DepartmentConfig,
  gaConfig: GAConfig = DEFAULT_GA_CONFIG,
  onProgress?: (progress: number, fitness: number) => void
): { timetables: Timetable[]; conflicts: Conflict[]; fitness: number } {
  let population = initializePopulation(config, gaConfig.populationSize);
  
  for (let gen = 0; gen < gaConfig.generations; gen++) {
    // Evaluate fitness for all chromosomes
    population.forEach(chromosome => {
      chromosome.fitness = calculateFitness(chromosome, config);
    });
    
    // Sort by fitness (higher is better)
    population.sort((a, b) => b.fitness - a.fitness);
    
    // Report progress
    if (onProgress) {
      onProgress(
        ((gen + 1) / gaConfig.generations) * 100,
        population[0].fitness
      );
    }
    
    // Early termination if perfect fitness
    if (population[0].fitness >= 1000) {
      break;
    }
    
    // Create new generation
    const newPopulation: Chromosome[] = [];
    
    // Elitism - keep best chromosomes
    for (let i = 0; i < gaConfig.elitismCount; i++) {
      newPopulation.push(JSON.parse(JSON.stringify(population[i])));
    }
    
    // Fill rest with crossover and mutation
    while (newPopulation.length < gaConfig.populationSize) {
      const parent1 = tournamentSelection(population);
      const parent2 = tournamentSelection(population);
      
      let offspring: Chromosome;
      if (Math.random() < gaConfig.crossoverRate) {
        offspring = crossover(parent1, parent2, config);
      } else {
        offspring = JSON.parse(JSON.stringify(parent1));
      }
      
      if (Math.random() < gaConfig.mutationRate) {
        mutate(offspring, config);
      }
      
      newPopulation.push(offspring);
    }
    
    population = newPopulation;
  }
  
  // Get best solution
  population.forEach(chromosome => {
    chromosome.fitness = calculateFitness(chromosome, config);
  });
  population.sort((a, b) => b.fitness - a.fitness);
  
  const best = population[0];
  const conflicts = findConflicts(best, config);
  
  return {
    timetables: best.timetables,
    conflicts,
    fitness: best.fitness,
  };
}

function initializePopulation(config: DepartmentConfig, size: number): Chromosome[] {
  const population: Chromosome[] = [];
  
  for (let i = 0; i < size; i++) {
    const chromosome = createRandomChromosome(config);
    population.push(chromosome);
  }
  
  return population;
}

function createRandomChromosome(config: DepartmentConfig): Chromosome {
  const timetables: Timetable[] = [];
  
  for (const section of config.sections) {
    const slots: TimetableSlot[] = [];
    const year = config.years.find(y => y.id === section.yearId);
    const yearCourses = config.courses.filter(c => c.yearId === year?.id);
    
    // Track remaining hours for each course
    const remainingHours: Map<string, { theory: number; practical: number }> = new Map();
    yearCourses.forEach(course => {
      remainingHours.set(course.id, {
        theory: course.theoryHoursPerWeek,
        practical: course.practicalHoursPerWeek,
      });
    });
    
    for (let dayIndex = 0; dayIndex < DAYS.length; dayIndex++) {
      for (let slotIndex = 0; slotIndex < config.timeSlots.length; slotIndex++) {
        const timeSlot = config.timeSlots[slotIndex];
        
        if (timeSlot.isBreak) {
          slots.push({
            dayIndex,
            slotIndex,
            sectionId: section.id,
            isBreak: true,
            isPractical: false,
          });
          continue;
        }
        
        // Find a course that still needs hours
        const availableCourses = yearCourses.filter(course => {
          const remaining = remainingHours.get(course.id);
          if (!remaining) return false;
          return remaining.theory > 0 || remaining.practical > 0;
        });
        
        if (availableCourses.length === 0) {
          slots.push({
            dayIndex,
            slotIndex,
            sectionId: section.id,
            isBreak: false,
            isPractical: false,
          });
          continue;
        }
        
        const course = availableCourses[Math.floor(Math.random() * availableCourses.length)];
        const remaining = remainingHours.get(course.id)!;
        
        // Decide if theory or practical
        let isPractical = false;
        if (course.type === 'practical') {
          isPractical = true;
        } else if (course.type === 'hybrid') {
          isPractical = remaining.practical > 0 && (remaining.theory === 0 || Math.random() > 0.5);
        }
        
        // Find a staff member for this course
        const availableStaff = config.staff.filter(s => s.courseIds.includes(course.id));
        const staff = availableStaff.length > 0 
          ? availableStaff[Math.floor(Math.random() * availableStaff.length)]
          : undefined;
        
        slots.push({
          dayIndex,
          slotIndex,
          sectionId: section.id,
          courseId: course.id,
          staffId: staff?.id,
          isBreak: false,
          isPractical,
        });
        
        // Update remaining hours
        if (isPractical) {
          remaining.practical = Math.max(0, remaining.practical - 1);
        } else {
          remaining.theory = Math.max(0, remaining.theory - 1);
        }
      }
    }
    
    timetables.push({ sectionId: section.id, slots });
  }
  
  return { timetables, fitness: 0 };
}

function calculateFitness(chromosome: Chromosome, config: DepartmentConfig): number {
  let fitness = 1000;
  const conflicts = findConflicts(chromosome, config);
  
  // Penalize each conflict
  conflicts.forEach(conflict => {
    switch (conflict.type) {
      case 'staff':
        fitness -= 100; // Heavy penalty for staff conflicts
        break;
      case 'section':
        fitness -= 50;
        break;
      default:
        fitness -= 25;
    }
  });
  
  // Reward even distribution of courses
  chromosome.timetables.forEach(timetable => {
    const section = config.sections.find(s => s.id === timetable.sectionId);
    if (!section) return;
    
    const year = config.years.find(y => y.id === section.yearId);
    const yearCourses = config.courses.filter(c => c.yearId === year?.id);
    
    yearCourses.forEach(course => {
      const courseSlots = timetable.slots.filter(s => s.courseId === course.id);
      const expectedTotal = course.theoryHoursPerWeek + course.practicalHoursPerWeek;
      const actualTotal = courseSlots.length;
      
      // Penalize if not meeting required hours
      fitness -= Math.abs(expectedTotal - actualTotal) * 10;
      
      // Bonus for practical sessions being 2 hours (consecutive)
      if (course.type === 'practical' || course.type === 'hybrid') {
        const practicalSlots = courseSlots.filter(s => s.isPractical);
        // Check for consecutive practicals
        for (let i = 0; i < practicalSlots.length - 1; i++) {
          if (practicalSlots[i].dayIndex === practicalSlots[i + 1].dayIndex &&
              practicalSlots[i].slotIndex + 1 === practicalSlots[i + 1].slotIndex) {
            fitness += 20; // Bonus for consecutive practical
          }
        }
      }
    });
  });
  
  return Math.max(0, fitness);
}

function findConflicts(chromosome: Chromosome, config: DepartmentConfig): Conflict[] {
  const conflicts: Conflict[] = [];
  
  // Check for staff conflicts (same staff teaching multiple sections at same time)
  for (let dayIndex = 0; dayIndex < DAYS.length; dayIndex++) {
    for (let slotIndex = 0; slotIndex < config.timeSlots.length; slotIndex++) {
      const staffAtSlot: Map<string, string[]> = new Map();
      
      chromosome.timetables.forEach(timetable => {
        const slot = timetable.slots.find(
          s => s.dayIndex === dayIndex && s.slotIndex === slotIndex
        );
        
        if (slot?.staffId) {
          const sections = staffAtSlot.get(slot.staffId) || [];
          sections.push(timetable.sectionId);
          staffAtSlot.set(slot.staffId, sections);
        }
      });
      
      staffAtSlot.forEach((sections, staffId) => {
        if (sections.length > 1) {
          const staff = config.staff.find(s => s.id === staffId);
          conflicts.push({
            type: 'staff',
            description: `${staff?.name || 'Staff'} is assigned to multiple sections at ${DAYS[dayIndex]} slot ${slotIndex + 1}`,
            dayIndex,
            slotIndex,
            involvedIds: [staffId, ...sections],
          });
        }
      });
    }
  }
  
  return conflicts;
}

function tournamentSelection(population: Chromosome[], tournamentSize: number = 3): Chromosome {
  const tournament: Chromosome[] = [];
  
  for (let i = 0; i < tournamentSize; i++) {
    const randomIndex = Math.floor(Math.random() * population.length);
    tournament.push(population[randomIndex]);
  }
  
  return tournament.reduce((best, current) => 
    current.fitness > best.fitness ? current : best
  );
}

function crossover(parent1: Chromosome, parent2: Chromosome, config: DepartmentConfig): Chromosome {
  const offspring: Chromosome = { timetables: [], fitness: 0 };
  
  for (let i = 0; i < parent1.timetables.length; i++) {
    if (Math.random() < 0.5) {
      offspring.timetables.push(JSON.parse(JSON.stringify(parent1.timetables[i])));
    } else {
      offspring.timetables.push(JSON.parse(JSON.stringify(parent2.timetables[i])));
    }
  }
  
  return offspring;
}

function mutate(chromosome: Chromosome, config: DepartmentConfig): void {
  const timetableIndex = Math.floor(Math.random() * chromosome.timetables.length);
  const timetable = chromosome.timetables[timetableIndex];
  
  const nonBreakSlots = timetable.slots.filter(s => !s.isBreak);
  if (nonBreakSlots.length < 2) return;
  
  // Swap two random slots
  const idx1 = Math.floor(Math.random() * nonBreakSlots.length);
  let idx2 = Math.floor(Math.random() * nonBreakSlots.length);
  while (idx2 === idx1) {
    idx2 = Math.floor(Math.random() * nonBreakSlots.length);
  }
  
  const slot1 = nonBreakSlots[idx1];
  const slot2 = nonBreakSlots[idx2];
  
  // Swap course and staff
  const tempCourse = slot1.courseId;
  const tempStaff = slot1.staffId;
  const tempPractical = slot1.isPractical;
  
  slot1.courseId = slot2.courseId;
  slot1.staffId = slot2.staffId;
  slot1.isPractical = slot2.isPractical;
  
  slot2.courseId = tempCourse;
  slot2.staffId = tempStaff;
  slot2.isPractical = tempPractical;
}
