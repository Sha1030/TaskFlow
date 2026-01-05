'use client';

import { z } from 'zod';

export const taskSchema = z.object({
  description: z.string().min(1, { message: "Description cannot be empty." }).max(100, { message: "Description is too long." }),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  category: z.enum(['work', 'personal', 'study', 'habits']).optional(),
  dueDate: z.string().optional().refine(val => {
    if (!val) return true; // optional
    return /^\d{4}-\d{2}-\d{2}$/.test(val);
  }, {
    message: "Date must be in YYYY-MM-DD format",
  }),
});

export type TaskFormData = z.infer<typeof taskSchema>;

export type Task = {
  id: string;
  description: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: 'work' | 'personal' | 'study' | 'habits';
  createdAt?: import('firebase/firestore').Timestamp | Date;
  dueDate?: import('firebase/firestore').Timestamp | Date | string;
};
