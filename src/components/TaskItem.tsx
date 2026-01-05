'use client';

import type { Task } from '@/lib/types';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Minus,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import { format, isPast } from 'date-fns';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import type { Timestamp } from 'firebase/firestore';

type TaskItemProps = {
  task: Task;
  onToggleCompletion: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onUpdatePriority: (taskId: string, priority: Task['priority']) => void;
};

const priorityConfig = {
  high: { icon: ArrowUp, label: 'High', className: 'text-destructive' },
  medium: { icon: Minus, label: 'Medium', className: 'text-primary' },
  low: { icon: ArrowDown, label: 'Low', className: 'text-muted-foreground' },
};

export function TaskItem({ task, onToggleCompletion, onDelete, onUpdatePriority }: TaskItemProps) {
  const PriorityIcon = priorityConfig[task.priority].icon;
  const priorityClassName = priorityConfig[task.priority].className;

  const dueDate = task.dueDate instanceof Date ? task.dueDate : (task.dueDate as Timestamp)?.toDate();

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
        <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {dueDate && (
            <div className={cn(
                "flex items-center gap-1.5",
                isPast(dueDate) && !task.completed && "text-destructive"
            )}>
              <CalendarDays className="h-4 w-4" />
              <span>{format(dueDate, 'MMM d, yyyy')}</span>
            </div>
          )}
          <div className={cn("flex items-center gap-1.5", priorityClassName)}>
            <PriorityIcon className="h-4 w-4" />
            <span>{priorityConfig[task.priority].label} Priority</span>
          </div>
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
          <DropdownMenuItem onClick={() => onUpdatePriority(task.id, 'high')}>
            <ArrowUp className="mr-2 h-4 w-4 text-destructive" /> Set High Priority
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onUpdatePriority(task.id, 'medium')}>
            <Minus className="mr-2 h-4 w-4 text-primary" /> Set Medium Priority
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onUpdatePriority(task.id, 'low')}>
            <ArrowDown className="mr-2 h-4 w-4 text-muted-foreground" /> Set Low Priority
          </DropdownMenuItem>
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
