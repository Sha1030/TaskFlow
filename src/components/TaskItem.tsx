'use client';

import type { Task } from '@/lib/types';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreVertical,
  Trash2,
  Calendar as CalendarIcon,
  Flag,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

type TaskItemProps = {
  task: Task;
  onToggleCompletion: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onUpdatePriority: (taskId: string, priority: 'low' | 'medium' | 'high') => void;
};


const priorityStyles = {
    high: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700/80',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700/80',
    low: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700/80'
}

export function TaskItem({ task, onToggleCompletion, onDelete, onUpdatePriority }: TaskItemProps) {
    const formattedDueDate = task.dueDate
    ? format(typeof task.dueDate === 'string' ? new Date(task.dueDate) : (task.dueDate as any).toDate(), 'MMM d')
    : null;

  return (
    <>
    <div className={cn(
        "flex items-start gap-4 p-2 rounded-lg transition-all duration-300 hover:bg-muted/50",
        task.completed && "opacity-60"
    )}>
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        onCheckedChange={() => onToggleCompletion(task.id)}
        className="h-5 w-5 mt-1"
        aria-label={`Mark task as ${task.completed ? 'incomplete' : 'complete'}`}
      />
      <div className="flex-1 grid gap-1">
        <label
          htmlFor={`task-${task.id}`}
          className={cn(
            'font-medium cursor-pointer',
            task.completed && 'line-through text-muted-foreground'
          )}
        >
          {task.description}
        </label>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {task.priority && (
                <Badge variant="outline" className={cn("capitalize", priorityStyles[task.priority])}>
                    {task.priority}
                </Badge>
            )}
            {formattedDueDate && (
                <div className="flex items-center gap-1">
                    <CalendarIcon className="h-3 w-3" />
                    <span>{formattedDueDate}</span>
                </div>
            )}
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
            <MoreVertical className="h-4 w-4" />
            <span className="sr-only">Task options</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Flag className="mr-2 h-4 w-4" />
              <span>Change Priority</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => onUpdatePriority(task.id, 'high')}>High</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUpdatePriority(task.id, 'medium')}>Medium</DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUpdatePriority(task.id, 'low')}>Low</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10" onClick={() => onDelete(task.id)}>
            <Trash2 className="mr-2 h-4 w-4" /> Delete Task
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <Separator className="last:hidden" />
    </>
  );
}
