'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase, useUser, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { Task } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardCheck, ListTodo, AlertCircle, CalendarCheck } from 'lucide-react';
import { TaskItem } from '@/components/TaskItem';
import { deleteDocumentNonBlocking } from '@/firebase';
import { isToday } from 'date-fns';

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

  const { stats, pendingTasks } = useMemo(() => {
    const defaultStats = {
      total: 0,
      completed: 0,
      pending: 0,
      dueToday: 0,
    };
    
    if (!tasks) {
      return { stats: defaultStats, pendingTasks: [] };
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
      stats: {
        total: tasks.length,
        completed: tasks.filter(t => t.completed).length,
        pending: allPendingTasks.length,
        dueToday: todaysTasks.length,
      },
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

        <div className="hidden lg:grid lg:grid-cols-4 lg:gap-4">
          <div className="flex gap-4 overflow-x-auto pb-4 lg:pb-0 lg:grid lg:grid-cols-4 lg:col-span-4">
            <Card className="min-w-[220px] flex-1 lg:min-w-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
                <ListTodo className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.total}</div>
              </CardContent>
            </Card>
            <Card className="min-w-[220px] flex-1 lg:min-w-0">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Tasks</CardTitle>
                    <CalendarCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stats.dueToday}</div>
                </CardContent>
            </Card>
            <Card className="min-w-[220px] flex-1 lg:min-w-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.pending}</div>
              </CardContent>
            </Card>
            <Card className="min-w-[220px] flex-1 lg:min-w-0">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed</CardTitle>
                <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.completed}</div>
                <p className="text-xs text-muted-foreground">out of {stats.total} tasks</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Today's Tasks</CardTitle>
            <p className="text-sm text-muted-foreground">Here are your outstanding tasks due today.</p>
          </CardHeader>
          <CardContent>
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
