'use client';

import { useState, useEffect, useMemo } from 'react';
import { Header } from '@/components/Header';
import { TaskForm } from '@/components/TaskForm';
import { TaskList } from '@/components/TaskList';
import type { Task, TaskFormData } from '@/lib/types';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const storedTasks = localStorage.getItem('tasks');
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks, (key, value) => {
          if (key === 'dueDate' && value) {
            return new Date(value);
          }
          return value;
        }));
      }
    } catch (error) {
      console.error("Failed to parse tasks from localStorage", error);
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }
  }, [tasks, isMounted]);

  const addTask = (data: TaskFormData) => {
    const newTask: Task = {
      ...data,
      id: crypto.randomUUID(),
      completed: false,
    };
    setTasks(prevTasks => [newTask, ...prevTasks]);
  };

  const toggleTaskCompletion = (taskId: string) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };
  
  const updateTaskPriority = (taskId: string, priority: Task['priority']) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, priority } : task
    ));
  };

  const { activeTasks, completedTasks } = useMemo(() => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    
    const active = tasks
      .filter(task => !task.completed)
      .sort((a, b) => {
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        if (a.dueDate && b.dueDate) {
          return a.dueDate.getTime() - b.dueDate.getTime();
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return 0;
      });

    const completed = tasks
        .filter(task => task.completed)
        .sort((a, b) => new Date(b.dueDate || 0).getTime() - new Date(a.dueDate || 0).getTime());

    return { activeTasks: active, completedTasks: completed };
  }, [tasks]);

  if (!isMounted) {
    return (
      <div className="flex flex-col min-h-screen bg-background">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4"></div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto grid gap-8">
          <TaskForm onAddTask={addTask} />
          
          <TaskList
            title="To-Do"
            tasks={activeTasks}
            onToggleCompletion={toggleTaskCompletion}
            onDelete={deleteTask}
            onUpdatePriority={updateTaskPriority}
          />

          {completedTasks.length > 0 && (
            <TaskList
              title="Completed"
              tasks={completedTasks}
              onToggleCompletion={toggleTaskCompletion}
              onDelete={deleteTask}
              onUpdatePriority={updateTaskPriority}
            />
          )}
        </div>
      </main>
    </div>
  );
}
