'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase, useUser, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { Task } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskItem } from '@/components/TaskItem';
import { deleteDocumentNonBlocking } from '@/firebase';
import { isToday } from 'date-fns';
import { List, ListChecks, Calendar, CheckSquare } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

const priorityOrder = { high: 1, medium: 2, low: 3 };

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

  const { pendingTasks, completedTasks, todaysTasks } = useMemo(() => {
    if (!tasks) {
      return { pendingTasks: [], completedTasks: [], todaysTasks: [] };
    }

    const allPendingTasks = tasks.filter(t => !t.completed);
    const allCompletedTasks = tasks.filter(t => t.completed);

    const todays = allPendingTasks.filter(task => {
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
      pendingTasks: allPendingTasks,
      completedTasks: allCompletedTasks,
      todaysTasks: todays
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

  const stats = [
      { name: 'Total Tasks', value: tasks?.length || 0, icon: List },
      { name: 'Completed', value: completedTasks.length, icon: ListChecks },
      { name: 'Pending', value: pendingTasks.length, icon: Calendar },
      { name: 'Today\'s Tasks', value: todaysTasks.length, icon: CheckSquare },
  ];

  return (
    <main className="flex-grow container mx-auto p-4 md:p-8">
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">A quick overview of your tasks for today.</p>
        </header>

         <div className="w-full overflow-x-auto pb-4">
            <div className="flex flex-nowrap gap-4 md:grid md:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.name} className="min-w-[180px] flex-shrink-0 md:min-w-0">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
                            <stat.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Today's Tasks</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {todaysTasks.length > 0 ? (
              <div className="space-y-2">
                {todaysTasks.map((task) => (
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
