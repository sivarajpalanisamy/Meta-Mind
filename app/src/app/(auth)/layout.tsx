import type { Metadata } from "next";
import { AuthBanner } from "@/components/auth/auth-banner";

export const metadata: Metadata = {
  title: "Login - MetaMind",
  description: "Sign in to your MetaMind account",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Animated branding panel */}
      <div className="hidden lg:flex lg:w-1/2">
        <AuthBanner />
      </div>

      {/* Right side - Auth form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[440px]">
          {children}
        </div>
      </div>
    </div>
  );
}
