'use client';

import { useState, FormEvent, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { ListTodo } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);
  
  // Store recaptchaVerifier in a ref to persist across re-renders
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (auth && !recaptchaVerifierRef.current) {
        // Use a div that is always present for the verifier
        const recaptchaContainer = document.createElement('div');
        recaptchaContainer.id = 'recaptcha-container-login';
        document.body.appendChild(recaptchaContainer);

        const verifier = new RecaptchaVerifier(auth, recaptchaContainer, {
            'size': 'invisible',
            'callback': () => {
              // reCAPTCHA solved
            }
        });
        recaptchaVerifierRef.current = verifier;
    }
    
    // Cleanup function to remove the verifier and container
    return () => {
        if (recaptchaVerifierRef.current) {
            recaptchaVerifierRef.current.clear(); // Clears the widget
            const container = document.getElementById('recaptcha-container-login');
            if (container) {
                document.body.removeChild(container);
            }
            recaptchaVerifierRef.current = null;
        }
    };
  }, [auth]);


  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: error.message || 'An unexpected error occurred.',
      });
      setIsLoading(false);
    }
  };
  
  const handlePhoneSignIn = async (e: FormEvent) => {
     e.preventDefault();
    if (!recaptchaVerifierRef.current) {
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: 'reCAPTCHA not initialized. Please refresh.',
      });
      return;
    }
    setIsLoading(true);
    try {
      const result = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifierRef.current);
      setConfirmationResult(result);
      setIsOtpSent(true);
      toast({
        title: 'OTP Sent',
        description: `An OTP has been sent to ${phoneNumber}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: error.message || 'Could not send OTP.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) {
        toast({
            variant: 'destructive',
            title: 'Sign In Failed',
            description: 'Something went wrong. Please try sending OTP again.',
        });
        return;
    }
    setIsLoading(true);
    try {
      await confirmationResult.confirm(otp);
      router.push('/');
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: error.message || 'Could not verify OTP.',
      });
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div ref={recaptchaContainerRef}></div>
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <ListTodo className="h-7 w-7 text-primary" />
            <CardTitle className="text-3xl font-bold">TaskFlow</CardTitle>
          </div>
          <CardDescription>Sign in to your account to continue</CardDescription>
        </CardHeader>
        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="phone">Phone</TabsTrigger>
          </TabsList>
          <TabsContent value="email">
            <form onSubmit={handleEmailSignIn}>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>
              </CardFooter>
            </form>
          </TabsContent>
          <TabsContent value="phone">
            {!isOtpSent ? (
              <form onSubmit={handlePhoneSignIn}>
                <CardContent className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 123 456 7890"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Sending OTP...' : 'Send OTP'}
                  </Button>
                </CardFooter>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp}>
                <CardContent className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="otp">Enter OTP</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="123456"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Verifying...' : 'Verify & Sign In'}
                  </Button>
                  <Button variant="link" onClick={() => setIsOtpSent(false)} disabled={isLoading}>
                    Back
                  </Button>
                </CardFooter>
              </form>
            )}
          </TabsContent>
        </Tabs>
        <CardFooter className="flex flex-col gap-4 !pt-0">
            <div className="text-center text-sm">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="underline text-primary">
                Sign up
              </Link>
            </div>
        </CardFooter>
      </Card>
    </div>
  );
}

// Add RecaptchaVerifier to window interface
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}
