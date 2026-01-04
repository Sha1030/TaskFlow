'use client';

import { useRouter } from 'next/navigation';
import { ListTodo, LogOut } from 'lucide-react';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from './ui/button';

export function Header() {
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="bg-primary text-primary-foreground shadow-lg sticky top-0 z-10">
      <div className="container mx-auto flex items-center justify-between h-16 px-4 md:px-6">
        <div className="flex items-center gap-3">
          <ListTodo className="h-7 w-7" />
          <h1 className="text-2xl font-bold font-headline tracking-tight">TaskFlow</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={handleSignOut} aria-label="Sign out">
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
