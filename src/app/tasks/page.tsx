'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TaskForm } from '@/components/TaskForm';
import { TaskList } from '@/components/TaskList';
import type { Task, TaskFormData } from '@/lib/types';
import { useAuth, useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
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
    
    const newTask: Task = {
      ...data,
      id: newDocRef.id,
      completed: false,
      createdAt: serverTimestamp(),
    };
    
    setDocumentNonBlocking(newDocRef, newTask, {});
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
  
  const { activeTasks, completedTasks } = useMemo(() => {
    if (!tasks) return { activeTasks: [], completedTasks: [] };
    
    const active = tasks
      .filter(task => !task.completed)
      .sort((a, b) => {
        const aDate = a.createdAt ? (a.createdAt instanceof Date ? a.createdAt : (a.createdAt as any).toDate()) : new Date();
        const bDate = b.createdAt ? (b.createdAt instanceof Date ? b.createdAt : (b.createdAt as any).toDate()) : new Date();
        return bDate.getTime() - aDate.getTime();
      });

    const completed = tasks
        .filter(task => task.completed)
        .sort((a, b) => {
            const aDate = a.createdAt ? (a.createdAt instanceof Date ? a.createdAt : (a.createdAt as any).toDate()) : new Date();
            const bDate = b.createdAt ? (b.createdAt instanceof Date ? b.createdAt : (b.createdAt as any).toDate()) : new Date();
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
            />
            <TaskList
              title="Completed"
              tasks={completedTasks}
              onToggleCompletion={toggleTaskCompletion}
              onDelete={deleteTask}
            />
          </div>
        </div>
      </main>
  );
}
