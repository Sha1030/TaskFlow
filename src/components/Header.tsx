'use client';

import { ListTodo } from 'lucide-react';
import { SidebarTrigger } from './ui/sidebar';


export function Header() {
  return (
    <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-10">
      <div className="container mx-auto flex items-center h-14 px-4 md:px-6">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="md:hidden" />
          <ListTodo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold font-headline tracking-tight text-foreground">TaskFlow</h1>
        </div>
      </div>
    </header>
  );
}
