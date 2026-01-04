import { z } from 'zod';

export const taskSchema = z.object({
  description: z.string().min(1, { message: "Description cannot be empty." }).max(100, { message: "Description is too long." }),
  dueDate: z.date().optional(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
});

export type TaskFormData = z.infer<typeof taskSchema>;

export type Task = TaskFormData & {
  id: string;
  completed: boolean;
};
