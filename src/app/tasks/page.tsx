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
  const [notificationPermission, setNotificationPermission] = useState('default');
  const [notifiedTaskIds, setNotifiedTaskIds] = useState<Set<string>>(new Set());

  // This effect now handles all browser-specific Notification API logic.
  useEffect(() => {
    // Ensure this runs only on the client.
    if (typeof window !== 'undefined' && 'Notification' in window) {
      // Set initial permission state.
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = useCallback(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          setNotificationPermission(permission);
        });
      }
    }
  }, []);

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
  
  useEffect(() => {
    const checkDuesTasks = () => {
        if (typeof window === 'undefined' || !('Notification'in window)) return;
        if (!tasks || Notification.permission !== 'granted') return;

        const now = new Date();
        tasks.forEach(task => {
            if (task.completed || notifiedTaskIds.has(task.id)) return;

            const dueDate = task.dueDate instanceof Date ? task.dueDate : (task.dueDate as any)?.toDate();
            if (dueDate && dueDate > now) {
                const timeDiff = dueDate.getTime() - now.getTime();
                const minutesUntilDue = timeDiff / (1000 * 60);

                if (minutesUntilDue > 0 && minutesUntilDue <= 1) {
                    if (typeof window !== "undefined") {
                      new Notification('Task Reminder', {
                          body: `Your task "${task.description}" is due now.`,
                          icon: '/logo.svg'
                      });
                    }
                    setNotifiedTaskIds(prev => new Set(prev).add(task.id));
                }
            }
        });
    }

    const intervalId = setInterval(checkDuesTasks, 60000); // Check every minute

    return () => clearInterval(intervalId);

  }, [tasks, notifiedTaskIds]);


  const addTask = (data: TaskFormData) => {
    if (!user) return;
    const tasksCollectionRef = collection(firestore, 'users', user.uid, 'tasks');
    const newDocRef = doc(tasksCollectionRef);
    
    const newTaskData: Omit<Task, 'id'> = {
      ...data,
      completed: false,
      createdAt: serverTimestamp(),
    };

    if (data.dueDate) {
      newTaskData.dueDate = Timestamp.fromDate(data.dueDate);
    }
    
    const newTask: Task = {
      ...newTaskData,
      id: newDocRef.id,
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
  
  const updateTaskPriority = (taskId: string, priority: Task['priority']) => {
    if (!user) return;
    const taskRef = doc(firestore, 'users', user.uid, 'tasks', taskId);
    updateDocumentNonBlocking(taskRef, { priority });
  };

  const { activeTasks, completedTasks } = useMemo(() => {
    if (!tasks) return { activeTasks: [], completedTasks: [] };
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    
    const active = tasks
      .filter(task => !task.completed)
      .sort((a, b) => {
        const aDate = a.dueDate ? (a.dueDate instanceof Date ? a.dueDate : (a.dueDate as any).toDate()) : null;
        const bDate = b.dueDate ? (b.dueDate instanceof Date ? b.dueDate : (b.dueDate as any).toDate()) : null;

        if (aDate && bDate) {
          const dateDiff = aDate.getTime() - bDate.getTime();
          if (dateDiff !== 0) return dateDiff;
        } else if (aDate) {
          return -1; // a has a date, b does not, so a comes first
        } else if (bDate) {
          return 1;  // b has a date, a does not, so b comes first
        }
        
        // If dates are the same or neither have dates, sort by priority
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });

    const completed = tasks
        .filter(task => task.completed)
        .sort((a, b) => {
            const aDate = a.dueDate instanceof Date ? a.dueDate : (a.dueDate as any)?.toDate();
            const bDate = b.dueDate instanceof Date ? b.dueDate : (b.dueDate as any)?.toDate();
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
            {notificationPermission === 'default' && (
              <div className="bg-muted border border-border rounded-lg p-4 flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Enable notifications to get task reminders.</p>
                  <button onClick={requestNotificationPermission} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm">
                      Enable
                  </button>
              </div>
            )}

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
