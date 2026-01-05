'use client';

import { useUser } from "@/firebase";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
} from "./ui/sidebar";
import { LayoutDashboard, ListTodo, Info, LogOut, User as UserIcon, MessageSquare } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function SidebarLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/tasks', label: 'Tasks', icon: ListTodo },
    { path: '/about', label: 'About Us', icon: Info },
    { path: '/feedback', label: 'Feedback', icon: MessageSquare },
  ];

  if (isUserLoading) {
    return (
       <div className="flex-grow flex items-center justify-center h-screen">
        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
      </div>
    );
  }

  // For non-authenticated routes like landing, login, signup, don't show the sidebar.
  const nonSidebarRoutes = ['/', '/login', '/signup'];
  if (!user && nonSidebarRoutes.includes(pathname)) {
    return <>{children}</>;
  }

  // If user is not logged in and trying to access a protected route,
  // this will be handled by the page logic itself (redirecting to /login).
  // We only render the sidebar layout if a user is present.
  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center h-screen">
        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
             <Avatar className="h-8 w-8">
                <AvatarImage src={user.photoURL ?? undefined} />
                <AvatarFallback>
                  <UserIcon />
                </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
                <span className="text-sm font-semibold text-sidebar-foreground truncate">
                    {user.displayName || user.email}
                </span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.path}>
                <SidebarMenuButton
                  href={item.path}
                  isActive={pathname === item.path}
                  onClick={(e) => { e.preventDefault(); router.push(item.path); }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleSignOut}>
            <LogOut />
            <span>Sign Out</span>
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="flex flex-col">
        <Header />
        <div className="flex-grow">
          {children}
        </div>
        <Footer />
      </SidebarInset>
    </SidebarProvider>
  );
}
