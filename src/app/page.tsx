'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { TaskForm } from '@/components/TaskForm';
import { TaskList } from '@/components/TaskList';
import type { Task, TaskFormData } from '@/lib/types';
import { useAuth, useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, doc, serverTimestamp } from 'firebase/firestore';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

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
        if (typeof window === 'undefined' || !('Notification' in window)) return;
        if (!tasks || Notification.permission !== 'granted') return;

        const now = new Date();
        tasks.forEach(task => {
            if (task.completed || notifiedTaskIds.has(task.id)) return;

            const dueDate = task.dueDate instanceof Date ? task.dueDate : (task.dueDate as any)?.toDate();
            if (dueDate && dueDate > now) {
                const timeDiff = dueDate.getTime() - now.getTime();
                const minutesUntilDue = timeDiff / (1000 * 60);

                if (minutesUntilDue > 0 && minutesUntilDue <= 1) {
                    new Notification('Task Reminder', {
                        body: `Your task "${task.description}" is due now.`,
                        icon: '/logo.svg'
                    });
                    setNotifiedTaskIds(prev => new Set(prev).add(task.id));
                }
            }
        });
    }

    const intervalId = setInterval(checkDuesTasks, 60000); // Check every minute

    return () => clearInterval(intervalId);

  }, [tasks, notifiedTaskIds]);


  const addTask = (data: TaskFormData) => {
    if (!tasksCollection) return;
    // Generate a new document reference with a unique ID
    const newDocRef = doc(tasksCollection);
    
    const newTask = {
      ...data,
      id: newDocRef.id, // Assign the unique ID to the task data
      completed: false,
      createdAt: serverTimestamp(),
    };
    
    // Use setDocumentNonBlocking with the new reference
    setDocumentNonBlocking(newDocRef, newTask, {});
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
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        if (a.dueDate && b.dueDate) {
          const aDate = a.dueDate instanceof Date ? a.dueDate : (a.dueDate as any).toDate();
          const bDate = b.dueDate instanceof Date ? b.dueDate : (b.dueDate as any).toDate();
          return aDate.getTime() - bDate.getTime();
        }
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return 0;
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
      <div className="flex flex-col min-h-screen bg-background">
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
          {notificationPermission === 'default' && (
            <div className="bg-muted border border-border rounded-lg p-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Enable notifications to get task reminders.</p>
                <button onClick={requestNotificationPermission} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm">
                    Enable
                </button>
            </div>
          )}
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
