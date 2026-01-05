'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase, useUser, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { Task } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { TaskItem } from '@/components/TaskItem';
import { deleteDocumentNonBlocking } from '@/firebase';
import { isToday } from 'date-fns';
import { Home, Briefcase, GraduationCap, Repeat } from 'lucide-react';

const priorityOrder = { high: 1, medium: 2, low: 3 };

const categoryIcons = {
  personal: { icon: Home, color: 'text-pink-500' },
  study: { icon: GraduationCap, color: 'text-teal-500' },
  work: { icon: Briefcase, color: 'text-orange-500' },
  habits: { icon: Repeat, color: 'text-indigo-500' },
};

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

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

  const { pendingTasks } = useMemo(() => {
    if (!tasks) {
      return { pendingTasks: [] };
    }

    const allPendingTasks = tasks.filter(t => !t.completed);

    const todaysTasks = allPendingTasks.filter(task => {
        if (!task.dueDate) return false;
        // The dueDate can be a string or a Firestore Timestamp.
        const date = typeof task.dueDate === 'string' ? new Date(task.dueDate) : (task.dueDate as any).toDate();
        return isToday(date);
    }).sort((a, b) => {
        // Sort by priority first
        const aPriority = priorityOrder[a.priority] || 3;
        const bPriority = priorityOrder[b.priority] || 3;
        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }
        // Then by creation date
        const aCreated = a.createdAt ? (a.createdAt as any).toDate().getTime() : 0;
        const bCreated = b.createdAt ? (b.createdAt as any).toDate().getTime() : 0;
        return bCreated - aCreated;
    });

    return {
      pendingTasks: todaysTasks,
    };
  }, [tasks]);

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
  
  if (isUserLoading || areTasksLoading || !user) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
      </div>
    );
  }

  return (
    <main className="flex-grow container mx-auto p-4 md:p-8">
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">A quick overview of your tasks for today.</p>
        </header>

         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(categoryIcons).map(([key, { icon: Icon, color }]) => (
            <Card key={key} className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white/80 dark:bg-card/80 backdrop-blur-sm">
                <CardContent className="p-4 flex flex-col items-start gap-2">
                    <Icon className={`h-6 w-6 ${color}`} />
                    <p className="font-semibold capitalize text-foreground">{key}</p>
                </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardContent className="p-4">
            {pendingTasks.length > 0 ? (
              <div className="space-y-2">
                {pendingTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggleCompletion={toggleTaskCompletion}
                    onDelete={deleteTask}
                    onUpdatePriority={updateTaskPriority}
                  />
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No tasks due today. Enjoy your day! 🚀
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
