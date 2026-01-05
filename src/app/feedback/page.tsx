'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { MessageSquare } from 'lucide-react';

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFeedbackSubmit = () => {
    if (!feedback.trim()) {
      toast({
        variant: 'destructive',
        title: 'Empty Feedback',
        description: 'Please enter your feedback before submitting.',
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      console.log('Feedback submitted:', feedback);
      toast({
        title: 'Feedback Received!',
        description: 'Thank you for helping us improve TaskFlow.',
      });
      setFeedback('');
      setIsLoading(false);
    }, 1000);
  };

  return (
    <main className="flex-grow container mx-auto p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">Submit Feedback</h1>
          <p className="text-muted-foreground">
            We value your opinion. Let us know how we can improve TaskFlow.
          </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6" />
              Your Feedback
            </CardTitle>
            <CardDescription>
              Please provide as much detail as possible.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Tell us what you think..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={6}
              disabled={isLoading}
            />
            <Button onClick={handleFeedbackSubmit} disabled={isLoading} className="w-full">
              {isLoading ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
