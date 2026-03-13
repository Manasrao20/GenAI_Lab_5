
import React, { useState, useEffect, useMemo } from 'react';
import { View, Subject, StudyPlan, DailyPlan, StudyTask } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SubjectManager from './components/SubjectManager';
import Planner from './components/Planner';
import DailyTasks from './components/DailyTasks';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [currentPlan, setCurrentPlan] = useState<StudyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Persistence
  useEffect(() => {
    const savedSubjects = localStorage.getItem('lumina_subjects');
    const savedPlan = localStorage.getItem('lumina_plan');
    if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
    if (savedPlan) setCurrentPlan(JSON.parse(savedPlan));
  }, []);

  useEffect(() => {
    localStorage.setItem('lumina_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    if (currentPlan) {
      localStorage.setItem('lumina_plan', JSON.stringify(currentPlan));
    }
  }, [currentPlan]);

  const toggleTask = (dayIndex: number, taskId: string) => {
    if (!currentPlan) return;
    const newPlan = { ...currentPlan };
    newPlan.days[dayIndex].tasks = newPlan.days[dayIndex].tasks.map(t => 
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    );
    setCurrentPlan(newPlan);
  };

  const addSubject = (subject: Subject) => {
    setSubjects([...subjects, subject]);
  };

  const deleteSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
  };

  const streak = useMemo(() => {
    if (!currentPlan) return 0;
    let count = 0;
    const today = new Date().toISOString().split('T')[0];
    // Simple logic: count days where all tasks are done up to today
    for (const day of currentPlan.days) {
      if (day.date > today) break;
      if (day.tasks.length > 0 && day.tasks.every(t => t.isCompleted)) {
        count++;
      } else if (day.date < today) {
        count = 0; // Break streak if a past day was missed
      }
    }
    return count;
  }, [currentPlan]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12">
        <div className="max-w-6xl mx-auto">
          {currentView === 'dashboard' && (
            <Dashboard 
              subjects={subjects} 
              currentPlan={currentPlan} 
              streak={streak}
              onNavigate={setCurrentView}
            />
          )}
          
          {currentView === 'subjects' && (
            <SubjectManager 
              subjects={subjects} 
              onAdd={addSubject} 
              onDelete={deleteSubject} 
            />
          )}
          
          {currentView === 'planner' && (
            <Planner 
              subjects={subjects} 
              currentPlan={currentPlan} 
              onPlanGenerated={setCurrentPlan}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          )}
          
          {currentView === 'tasks' && (
            <DailyTasks 
              currentPlan={currentPlan} 
              onToggleTask={toggleTask} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
