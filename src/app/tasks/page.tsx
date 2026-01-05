'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { TaskForm } from '@/components/TaskForm';
import { TaskList } from '@/components/TaskList';
import type { Task, TaskFormData } from '@/lib/types';
import { useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { setDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

const priorityOrder = { high: 1, medium: 2, low: 3 };

export default function TasksPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const tasksCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'tasks');
  }, [firestore, user]);

  const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksCollection);
  
  const addTask = (data: TaskFormData) => {
    if (!user) return;
    const tasksCollectionRef = collection(firestore, 'users', user.uid, 'tasks');
    const newDocRef = doc(tasksCollectionRef);
    
    const newTask: Omit<Task, 'id' | 'createdAt' | 'completed'> & { id: string } = {
        id: newDocRef.id,
        description: data.description,
        priority: data.priority ?? 'medium',
        category: data.category ?? 'work'
    };
    
    const dataToSet: any = {
      ...newTask,
      completed: false,
      createdAt: serverTimestamp(),
    };

    if(data.dueDate) {
        dataToSet.dueDate = Timestamp.fromDate(new Date(data.dueDate));
    }
    
    setDocumentNonBlocking(newDocRef, dataToSet, {});
    setIsDialogOpen(false); // Close dialog on submit
  };

  const toggleTaskCompletion = (taskId: string) => {
    if (!user) return;
    const taskRef = doc(firestore, 'users', user.uid, 'tasks', taskId);
    const task = tasks?.find(t => t.id === taskId);
    if(task) {
        updateDocumentNonBlocking(taskRef, { completed: !task.completed });
    }
  };

  const deleteTask = (taskId: string) => {
    if (!user) return;
    const taskRef = doc(firestore, 'users', user.uid, 'tasks', taskId);
    deleteDocumentNonBlocking(taskRef);
  };
  
  const updateTaskPriority = (taskId: string, priority: 'low' | 'medium' | 'high') => {
    if (!user) return;
    const taskRef = doc(firestore, 'users', user.uid, 'tasks', taskId);
    updateDocumentNonBlocking(taskRef, { priority });
  };

  const { activeTasks, completedTasks } = useMemo(() => {
    if (!tasks) return { activeTasks: [], completedTasks: [] };
    
    const sortedTasks = [...tasks].sort((a, b) => {
      // Sort by due date first (nulls last)
      const aDueDate = a.dueDate ? (a.dueDate as any).toDate().getTime() : Infinity;
      const bDueDate = b.dueDate ? (b.dueDate as any).toDate().getTime() : Infinity;
      if (aDueDate !== bDueDate) {
        return aDueDate - bDueDate;
      }
      // Then by priority
      const aPriority = priorityOrder[a.priority] || 3;
      const bPriority = priorityOrder[b.priority] || 3;
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      // Finally by creation date
      const aCreated = a.createdAt ? (a.createdAt as any).toDate().getTime() : 0;
      const bCreated = b.createdAt ? (b.createdAt as any).toDate().getTime() : 0;
      return bCreated - aCreated;
    });

    const active = sortedTasks.filter(task => !task.completed);
    const completed = sortedTasks
        .filter(task => task.completed)
        .sort((a, b) => {
            const aDate = a.createdAt ? (a.createdAt as any).toDate() : new Date();
            const bDate = b.createdAt ? (b.createdAt as any).toDate() : new Date();
            return (bDate?.getTime() || 0) - (aDate?.getTime() || 0);
        });

    return { activeTasks: active, completedTasks: completed };
  }, [tasks]);

  if (isUserLoading || areTasksLoading || !user) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
      </div>
    );
  }
  
  return (
    <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto grid gap-8">
          <div className="flex justify-between items-center">
             <h1 className="text-3xl font-bold tracking-tight">My Tasks</h1>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add New Task
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add a new task</DialogTitle>
                </DialogHeader>
                <TaskForm onAddTask={addTask} />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <TaskList
              title="To-Do"
              tasks={activeTasks}
              onToggleCompletion={toggleTaskCompletion}
              onDelete={deleteTask}
              onUpdatePriority={updateTaskPriority}
            />
            <TaskList
              title="Completed"
              tasks={completedTasks}
              onToggleCompletion={toggleTaskCompletion}
              onDelete={deleteTask}
              onUpdatePriority={updateTaskPriority}
            />
          </div>
        </div>
      </main>
  );
}
