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
import { useAuth, useFirestore } from '@/firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { ListTodo } from 'lucide-react';
import { doc, setDoc } from 'firebase/firestore';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    if (auth && !recaptchaVerifierRef.current) {
        // Use a div that is always present for the verifier
        const recaptchaContainer = document.createElement('div');
        recaptchaContainer.id = 'recaptcha-container-signup';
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
            const container = document.getElementById('recaptcha-container-signup');
            if (container) {
                document.body.removeChild(container);
            }
            recaptchaVerifierRef.current = null;
        }
    };
  }, [auth]);


  const handleEmailSignUp = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: 'Passwords do not match.',
      });
      return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Create user profile in Firestore
      await setDoc(doc(firestore, "users", user.uid), {
        id: user.uid,
        email: user.email,
        name: user.email?.split('@')[0], // Default name from email
        phoneNumber: phoneNumber,
      });

      // Send OTP for phone verification
      if (phoneNumber && recaptchaVerifierRef.current) {
        const result = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifierRef.current);
        setConfirmationResult(result);
        setIsOtpSent(true);
        toast({
          title: 'OTP Sent',
          description: `An OTP has been sent to ${phoneNumber} for verification.`,
        });
      } else {
         router.push('/');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message || 'An unexpected error occurred.',
      });
    } finally {
      setIsLoading(false);
    }
  };


  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) {
        toast({
            variant: 'destructive',
            title: 'Verification Failed',
            description: 'Something went wrong. Please try sending OTP again.',
        });
        return;
    }
    setIsLoading(true);
    try {
      await confirmationResult.confirm(otp);
      // Phone number is verified and linked to the user account.
      toast({
        title: 'Phone Verified!',
        description: 'Your phone number has been successfully verified.',
      });
      router.push('/');
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description: error.message || 'Could not verify OTP.',
      });
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <ListTodo className="h-7 w-7 text-primary" />
            <CardTitle className="text-3xl font-bold">TaskFlow</CardTitle>
          </div>
          <CardDescription>
            {isOtpSent ? 'Verify your phone number' : 'Create an account to start organizing'}
          </CardDescription>
        </CardHeader>
        {!isOtpSent ? (
          <form onSubmit={handleEmailSignUp}>
            <CardContent className="space-y-4">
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
                <Label htmlFor="phone">Phone Number (Optional)</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 123 456 7890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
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
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create Account & Send OTP'}
              </Button>
              <div className="text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" className="underline text-primary">
                  Sign in
                </Link>
              </div>
            </CardFooter>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp}>
            <CardContent className="space-y-4">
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
             <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Verifying...' : 'Verify & Go to App'}
              </Button>
               <Button variant="link" onClick={() => router.push('/')} disabled={isLoading}>
                Skip for now
              </Button>
            </CardFooter>
          </form>
        )}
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
