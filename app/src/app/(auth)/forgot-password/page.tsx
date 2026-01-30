"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPassword } from "@/lib/supabase/auth-actions";

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEmailSent, setIsEmailSent] = React.useState(false);
  const [email, setEmail] = React.useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);

    try {
      const result = await resetPassword(email);

      if (result.success) {
        setIsEmailSent(true);
        toast.success("Password reset email sent!");
      } else {
        toast.error(result.error || "Failed to send reset email");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  // Success State - Email Sent
  if (isEmailSent) {
    return (
      <div className="space-y-6">
        {/* Mobile logo - only shows on smaller screens */}
        <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 text-white"
              fill="currentColor"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="text-2xl font-heading font-bold text-foreground">MetaMind</span>
        </div>

        <Card className="border-0 shadow-card rounded-2xl">
          <CardHeader className="space-y-1 pb-4">
            {/* Success Icon */}
            <div className="flex justify-center mb-2">
              <div className="w-16 h-16 bg-[#DCFCE7] rounded-full flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-[#10B981]" />
              </div>
            </div>
            <CardTitle className="text-2xl font-heading font-semibold text-center">
              Check your email
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              We&apos;ve sent a password reset link to{" "}
              <span className="font-medium text-foreground">{email}</span>
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Instructions */}
            <div className="bg-[#F3F4F6] rounded-lg p-4 space-y-2">
              <p className="text-sm text-muted-foreground">
                Click the link in the email to reset your password. If you don&apos;t see the email, check your spam folder.
              </p>
            </div>

            {/* Resend Button */}
            <Button
              variant="outline"
              type="button"
              className="w-full h-11 rounded-lg font-medium"
              onClick={() => {
                setIsEmailSent(false);
                setEmail("");
              }}
            >
              Didn&apos;t receive the email? Try again
            </Button>

            {/* Back to Login */}
            <Link href="/login" className="block">
              <Button
                variant="ghost"
                type="button"
                className="w-full h-11 rounded-lg font-medium text-primary hover:text-primary/80 hover:bg-primary/5"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to login
              </Button>
            </Link>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4 pt-0">
            {/* Trust indicator */}
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3 w-3" />
              <span>Your data is encrypted and secure</span>
            </div>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // Form State - Initial View
  return (
    <div className="space-y-6">
      {/* Mobile logo - only shows on smaller screens */}
      <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6 text-white"
            fill="currentColor"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <span className="text-2xl font-heading font-bold text-foreground">MetaMind</span>
      </div>

      <Card className="border-0 shadow-card rounded-2xl">
        <CardHeader className="space-y-1 pb-4">
          {/* Lock Icon Header */}
          <div className="flex justify-center mb-2">
            <div className="w-16 h-16 bg-[#DBEAFE] rounded-full flex items-center justify-center">
              <Lock className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-heading font-semibold text-center">
            Forgot password?
          </CardTitle>
          <CardDescription className="text-center text-muted-foreground">
            No worries, we&apos;ll send you reset instructions
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Email Form */}
          <form onSubmit={onSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  className="h-11 pl-10 rounded-lg"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  disabled={isLoading}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-11 rounded-lg font-medium bg-primary hover:bg-[#1D4ED8] transition-colors"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Sending link...
                </span>
              ) : (
                "Send reset link"
              )}
            </Button>

            {/* Back to Login */}
            <Link href="/login" className="block">
              <Button
                variant="ghost"
                type="button"
                className="w-full h-11 rounded-lg font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to login
              </Button>
            </Link>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 pt-0">
          {/* Trust indicator */}
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3 w-3" />
            <span>Your data is encrypted and secure</span>
          </div>
        </CardFooter>
      </Card>

      {/* Help link */}
      <p className="text-center text-sm text-muted-foreground">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-medium text-primary hover:text-primary/80 transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
