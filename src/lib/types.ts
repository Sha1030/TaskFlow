'use client';

import { z } from 'zod';

export const taskSchema = z.object({
  description: z.string().min(1, { message: "Description cannot be empty." }).max(100, { message: "Description is too long." }),
  priority: z.enum(['low', 'medium', 'high']),
  // Use z.coerce.date() to automatically convert the string from the input to a Date object.
  dueDate: z.coerce.date().optional(),
});

export type TaskFormData = z.infer<typeof taskSchema>;

export type Task = {
  id: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: import('firebase/firestore').Timestamp | Date;
  createdAt?: import('firebase/firestore').Timestamp | Date;
};
