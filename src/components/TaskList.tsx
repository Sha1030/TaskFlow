import type { Task } from '@/lib/types';
import { TaskItem } from './TaskItem';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

type TaskListProps = {
  title: string;
  tasks: Task[];
  onToggleCompletion: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onUpdatePriority: (taskId: string, priority: 'low' | 'medium' | 'high') => void;
};

export function TaskList({ title, tasks, onToggleCompletion, onDelete, onUpdatePriority }: TaskListProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl font-headline">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {tasks.length > 0 ? (
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleCompletion={onToggleCompletion}
                onDelete={onDelete}
                onUpdatePriority={onUpdatePriority}
              />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            {title === "Completed" ? "No completed tasks yet." : "You're all caught up! ✨"}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
