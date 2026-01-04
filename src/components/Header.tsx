import { ListTodo } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-10">
      <div className="container mx-auto flex items-center gap-3 h-16 px-4 md:px-6">
        <ListTodo className="h-7 w-7" />
        <h1 className="text-2xl font-bold font-headline tracking-tight">TaskFlow</h1>
      </div>
    </header>
  );
}
