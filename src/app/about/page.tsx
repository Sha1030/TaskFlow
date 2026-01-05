'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info, Users, Lightbulb } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="flex-grow container mx-auto p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-bold tracking-tight">About TaskFlow</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Organize your life, one task at a time.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-6 w-6" />
              Our Mission
            </CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground space-y-4">
            <p>
              At TaskFlow, we believe that productivity software should be simple, intuitive, and beautiful. Our mission is to provide a seamless and enjoyable task management experience that helps you focus on what truly matters. We want to cut through the clutter and give you the tools to organize your work and life with clarity and confidence.
            </p>
            <p>
              We're dedicated to building a product that not only works flawlessly but also inspires you to achieve your goals.
            </p>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-6 w-6" />
                Who We Are
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>
                TaskFlow was created by a passionate team of developers and designers who were tired of overly complicated to-do list apps. We are a small, dedicated group focused on user-centered design and powerful, clean technology to solve everyday productivity challenges.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-6 w-6" />
                Our Philosophy
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              <p>
                We follow a philosophy of "less, but better." By focusing on the core features of task management and perfecting them, we provide a more powerful and less distracting tool. We use modern technologies like Next.js and Firebase to deliver a fast, real-time, and reliable experience.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
