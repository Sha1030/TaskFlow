'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';
import type { Task } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardCheck, ListTodo, AlertCircle, Clock } from 'lucide-react';
import { isToday } from 'date-fns';
import { TaskItem } from '@/components/TaskItem';
import { updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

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

  const { stats, dueTodayTasks } = useMemo(() => {
    const defaultStats = {
      total: 0,
      completed: 0,
      pending: 0,
      dueToday: 0,
    };
    
    if (!tasks) {
      return { stats: defaultStats, dueTodayTasks: [] };
    }

    let dueToday = 0;
    const dueTodayTasks: Task[] = [];

    tasks.forEach(task => {
      if (!task.completed) {
        const dueDate = task.dueDate instanceof Date ? task.dueDate : (task.dueDate as Timestamp)?.toDate();
        if (dueDate && isToday(dueDate)) {
          dueToday++;
          dueTodayTasks.push(task);
        }
      }
    });

    return {
      stats: {
        total: tasks.length,
        completed: tasks.filter(t => t.completed).length,
        pending: tasks.filter(t => !t.completed).length,
        dueToday: dueToday,
      },
      dueTodayTasks: dueTodayTasks.sort((a,b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      })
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
  
  const updateTaskPriority = (taskId: string, priority: Task['priority']) => {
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
          <p className="text-muted-foreground">A quick overview of your tasks.</p>
        </header>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              <ListTodo className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.completed}</div>
              <p className="text-xs text-muted-foreground">out of {stats.total} tasks</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Due Today</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.dueToday}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Due Today</CardTitle>
            <p className="text-sm text-muted-foreground">Here are the tasks you need to focus on today.</p>
          </CardHeader>
          <CardContent>
            {dueTodayTasks.length > 0 ? (
              <div className="space-y-2">
                {dueTodayTasks.map((task) => (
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
                No tasks due today. Great job! 🚀
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
