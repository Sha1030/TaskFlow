'use client';

import { Button } from "@/components/ui/button";
import { ListTodo, CheckCircle, Users, Zap, BarChart } from "lucide-react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function PublicHeader() {
  return (
    <header className="bg-background/80 backdrop-blur-sm border-b sticky top-0 z-20">
      <div className="container mx-auto flex items-center justify-between h-14 px-4 md:px-6">
        <div className="flex items-center gap-3">
          <ListTodo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-foreground">TaskFlow</h1>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
                <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild>
                <Link href="/signup">Sign Up Free</Link>
            </Button>
        </div>
      </div>
    </header>
  );
}

export default function LandingPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && user) {
            router.push('/dashboard');
        }
    }, [user, isUserLoading, router]);

    if (isUserLoading || user) {
        return (
            <div className="flex-grow flex items-center justify-center h-screen">
                <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12"></div>
            </div>
        );
    }
  
  const features = [
    {
      icon: CheckCircle,
      title: "Simple Task Management",
      description: "Easily create, organize, and complete tasks with an intuitive interface.",
    },
    {
      icon: BarChart,
      title: "Priority Levels",
      description: "Set high, medium, or low priorities to focus on what matters most.",
    },
    {
      icon: Zap,
      title: "Real-time Sync",
      description: "Your tasks are instantly synced across all devices using Firestore.",
    },
    {
      icon: Users,
      title: "Built for You",
      description: "A clean, responsive design that works perfectly on desktop and mobile.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <PublicHeader />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">
                Organize Your Life, Effortlessly
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8">
                TaskFlow is the modern to-do list app that helps you stay on track, prioritize your work, and achieve your goals with clarity.
              </p>
              <Button size="lg" asChild>
                <Link href="/signup">Get Started for Free</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 md:py-24 bg-muted/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold">Why You'll Love TaskFlow</h2>
              <p className="text-muted-foreground mt-2">Everything you need to be more productive.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="bg-card p-6 rounded-lg shadow-sm text-center">
                  <div className="inline-block bg-primary/10 text-primary p-3 rounded-full mb-4">
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 md:py-28">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to Get Started?</h2>
              <p className="text-muted-foreground mt-3 mb-6">
                Take control of your tasks and boost your productivity today. It's free to sign up.
              </p>
              <Button size="lg" asChild>
                <Link href="/signup">Create Your Account</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
