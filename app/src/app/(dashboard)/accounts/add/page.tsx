"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  HelpCircle,
  ExternalLink,
  Copy,
  Check,
  Building2,
  Key,
  Tag,
  RefreshCw,
  ChevronRight,
  Info,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { PasswordInput } from "@/components/ui/password-input";

// Types
interface AccountInfo {
  id: string;
  name: string;
  currency: string;
  timezone: string;
  status: string;
  spend_cap?: string;
  amount_spent?: string;
}

type ConnectionState = "idle" | "testing" | "success" | "error";

interface FormErrors {
  accountId?: string;
  accessToken?: string;
}

// Validation helpers
function validateAccountId(value: string): string | undefined {
  if (!value.trim()) {
    return "Ad Account ID is required";
  }
  // Accept either just numbers or with act_ prefix
  const trimmed = value.trim();
  const numericPattern = /^\d{1,20}$/;
  const fullPattern = /^act_\d{1,20}$/;

  if (!numericPattern.test(trimmed) && !fullPattern.test(trimmed)) {
    return "Invalid format. Enter your numeric account ID (e.g., 123456789)";
  }
  return undefined;
}

// Helper to ensure account ID has act_ prefix
function formatAccountId(value: string): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("act_")) {
    return trimmed;
  }
  return `act_${trimmed}`;
}

function validateAccessToken(value: string): string | undefined {
  if (!value.trim()) {
    return "Access Token is required";
  }
  if (value.trim().length < 50) {
    return "Access token appears too short. Please verify it's complete.";
  }
  return undefined;
}

// Test Meta API connection via backend route
async function testMetaConnection(
  accountId: string,
  accessToken: string
): Promise<{ success: boolean; data?: AccountInfo; error?: string }> {
  try {
    const response = await fetch("/api/ad-accounts/test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ accountId, accessToken }),
    });

    const result = await response.json();

    if (result.success && result.data) {
      return {
        success: true,
        data: {
          id: result.data.id,
          name: result.data.name,
          currency: result.data.currency,
          timezone: result.data.timezone,
          status: result.data.status,
          spend_cap: result.data.spend_cap,
          amount_spent: result.data.amount_spent,
        },
      };
    } else {
      return {
        success: false,
        error: result.error || "Failed to connect to Meta API",
      };
    }
  } catch (error) {
    return {
      success: false,
      error: "Network error. Please check your connection and try again.",
    };
  }
}

export default function AddAdAccountPage() {
  const router = useRouter();

  // Form state
  const [accountId, setAccountId] = React.useState("");
  const [accessToken, setAccessToken] = React.useState("");
  const [nickname, setNickname] = React.useState("");

  // UI state
  const [connectionState, setConnectionState] =
    React.useState<ConnectionState>("idle");
  const [accountInfo, setAccountInfo] = React.useState<AccountInfo | null>(
    null
  );
  const [errorMessage, setErrorMessage] = React.useState<string>("");
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [isSaving, setIsSaving] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState(false);

  // Reset connection state when form values change
  React.useEffect(() => {
    if (connectionState === "success" || connectionState === "error") {
      setConnectionState("idle");
      setAccountInfo(null);
      setErrorMessage("");
    }
  }, [accountId, accessToken]);

  // Validate form on blur
  const handleAccountIdBlur = () => {
    const error = validateAccountId(accountId);
    setErrors((prev) => ({ ...prev, accountId: error }));
  };

  const handleAccessTokenBlur = () => {
    const error = validateAccessToken(accessToken);
    setErrors((prev) => ({ ...prev, accessToken: error }));
  };

  // Test connection handler
  async function handleTestConnection() {
    // Validate all fields first
    const accountIdError = validateAccountId(accountId);
    const accessTokenError = validateAccessToken(accessToken);

    setErrors({
      accountId: accountIdError,
      accessToken: accessTokenError,
    });

    if (accountIdError || accessTokenError) {
      return;
    }

    setConnectionState("testing");
    setErrorMessage("");
    setAccountInfo(null);

    try {
      const formattedAccountId = formatAccountId(accountId);
      const result = await testMetaConnection(formattedAccountId, accessToken.trim());

      if (result.success && result.data) {
        setConnectionState("success");
        setAccountInfo(result.data);
        toast.success("Connection successful!");
      } else {
        setConnectionState("error");
        setErrorMessage(result.error || "Failed to connect to Meta");
        toast.error("Connection failed");
      }
    } catch (error) {
      setConnectionState("error");
      setErrorMessage("An unexpected error occurred. Please try again.");
      toast.error("Connection failed");
    }
  }

  // Save account handler
  async function handleSaveAccount() {
    if (connectionState !== "success" || !accountInfo) {
      return;
    }

    setIsSaving(true);

    try {
      const formattedAccountId = formatAccountId(accountId);
      const response = await fetch("/api/ad-accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          accountId: formattedAccountId,
          accessToken: accessToken.trim(),
          nickname: nickname.trim() || null,
          accountInfo: accountInfo,
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(result.message || "Ad account connected successfully!");
        router.push("/dashboard");
      } else {
        toast.error(result.error || "Failed to save account. Please try again.");
      }
    } catch (error) {
      toast.error("Failed to save account. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  // Copy account ID handler
  function handleCopyId() {
    if (accountInfo?.id) {
      navigator.clipboard.writeText(accountInfo.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
      toast.success("Account ID copied!");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="container max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="shrink-0"
            >
              <Link href="/dashboard">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Back to Dashboard</span>
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-foreground">
                Add Ad Account
              </h1>
              <p className="text-sm text-muted-foreground">
                Connect your Meta ad account to start tracking
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-3xl mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Connection Form Card */}
          <Card className="border-0 shadow-card rounded-2xl overflow-hidden">
            <CardHeader className="border-b border-border bg-muted/30 pb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg font-semibold">
                    Account Credentials
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Enter your Meta Ad Account ID and Access Token to connect
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-6 space-y-6">
              {/* Step 1: Ad Account ID */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="accountId"
                    className="text-sm font-medium flex items-center gap-2"
                  >
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                      1
                    </span>
                    Ad Account ID
                  </Label>
                  <Link
                    href="https://www.facebook.com/business/help/1492627900875762"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                  >
                    Where to find this?
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="accountId"
                    type="text"
                    placeholder="123456789"
                    className={`h-11 pl-10 rounded-lg font-mono ${
                      errors.accountId
                        ? "border-destructive focus-visible:ring-destructive/20"
                        : ""
                    }`}
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    onBlur={handleAccountIdBlur}
                    disabled={connectionState === "testing"}
                    aria-invalid={!!errors.accountId}
                    aria-describedby={
                      errors.accountId ? "accountId-error" : "accountId-hint"
                    }
                  />
                </div>
                {errors.accountId ? (
                  <p
                    id="accountId-error"
                    className="text-xs text-destructive flex items-center gap-1"
                  >
                    <AlertCircle className="h-3 w-3" />
                    {errors.accountId}
                  </p>
                ) : (
                  <p
                    id="accountId-hint"
                    className="text-xs text-muted-foreground flex items-center gap-1"
                  >
                    <Info className="h-3 w-3" />
                    Enter your numeric account ID (e.g., 123456789) - we&apos;ll add the act_ prefix automatically
                  </p>
                )}
              </div>

              {/* Step 2: Access Token */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label
                    htmlFor="accessToken"
                    className="text-sm font-medium flex items-center gap-2"
                  >
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                      2
                    </span>
                    Access Token
                  </Label>
                  <Link
                    href="https://developers.facebook.com/tools/explorer/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                  >
                    Get token from Graph API Explorer
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
                <PasswordInput
                  id="accessToken"
                  placeholder="Paste your access token here"
                  className={`h-11 ${
                    errors.accessToken
                      ? "border-destructive focus-visible:ring-destructive/20"
                      : ""
                  }`}
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  onBlur={handleAccessTokenBlur}
                  disabled={connectionState === "testing"}
                  aria-invalid={!!errors.accessToken}
                  aria-describedby={
                    errors.accessToken ? "accessToken-error" : "accessToken-hint"
                  }
                />
                {errors.accessToken ? (
                  <p
                    id="accessToken-error"
                    className="text-xs text-destructive flex items-center gap-1"
                  >
                    <AlertCircle className="h-3 w-3" />
                    {errors.accessToken}
                  </p>
                ) : (
                  <p
                    id="accessToken-hint"
                    className="text-xs text-muted-foreground flex items-center gap-1"
                  >
                    <Info className="h-3 w-3" />
                    Your token is encrypted and stored securely
                  </p>
                )}
              </div>

              {/* Step 3: Nickname (Optional) */}
              <div className="space-y-3">
                <Label
                  htmlFor="nickname"
                  className="text-sm font-medium flex items-center gap-2"
                >
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-muted text-muted-foreground text-xs font-semibold">
                    3
                  </span>
                  Account Nickname
                  <span className="text-xs text-muted-foreground font-normal">
                    (Optional)
                  </span>
                </Label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="nickname"
                    type="text"
                    placeholder="e.g., Summer Campaign Account"
                    className="h-11 pl-10 rounded-lg"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    disabled={connectionState === "testing"}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  A friendly name to help you identify this account
                </p>
              </div>

              <Separator />

              {/* Test Connection Button */}
              <Button
                type="button"
                className="w-full h-11 rounded-lg font-medium bg-primary hover:bg-[#1D4ED8] transition-colors"
                onClick={handleTestConnection}
                disabled={connectionState === "testing" || connectionState === "success"}
              >
                {connectionState === "testing" ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Testing Connection...
                  </span>
                ) : connectionState === "success" ? (
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Connection Verified
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Test Connection
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Success State - Account Preview */}
          {connectionState === "success" && accountInfo && (
            <Card className="border-0 shadow-card rounded-2xl overflow-hidden border-l-4 border-l-success animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
              <CardHeader className="border-b border-border bg-success/5 pb-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-success/10">
                    <CheckCircle2 className="h-5 w-5 text-success" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-success">
                      Connection Successful
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Your Meta ad account has been verified. Review the details
                      below.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-6 space-y-4">
                {/* Account Details Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Account Name
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {nickname || accountInfo.name}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Account ID
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-mono text-foreground">
                        {accountInfo.id}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={handleCopyId}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {copiedId ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Currency
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {accountInfo.currency}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Timezone
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {accountInfo.timezone}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Status
                    </p>
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success">
                      <span className="w-1.5 h-1.5 rounded-full bg-success" />
                      {accountInfo.status}
                    </span>
                  </div>

                  {accountInfo.amount_spent && (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Amount Spent
                      </p>
                      <p className="text-sm font-medium text-foreground">
                        ${parseFloat(accountInfo.amount_spent).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Save Button */}
                <Button
                  type="button"
                  className="w-full h-11 rounded-lg font-medium bg-success hover:bg-success/90 text-white transition-colors"
                  onClick={handleSaveAccount}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Account...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Save & Continue
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Error State */}
          {connectionState === "error" && errorMessage && (
            <Card className="border-0 shadow-card rounded-2xl overflow-hidden border-l-4 border-l-destructive animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
              <CardHeader className="border-b border-border bg-destructive/5 pb-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-destructive/10">
                    <AlertCircle className="h-5 w-5 text-destructive" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold text-destructive">
                      Connection Failed
                    </CardTitle>
                    <CardDescription className="mt-1 text-destructive/80">
                      {errorMessage}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-6 space-y-4">
                <div className="space-y-3">
                  <p className="text-sm font-medium text-foreground">
                    Troubleshooting Tips:
                  </p>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <span>
                        Verify your Ad Account ID is correct - you can find it in your Meta Business Manager
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <span>
                        Make sure your access token has{" "}
                        <code className="px-1 py-0.5 bg-muted rounded text-xs font-mono">
                          ads_read
                        </code>{" "}
                        permission enabled
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <span>
                        Check if your access token has expired - tokens typically
                        last 60 days
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ChevronRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <span>
                        Ensure you have admin or analyst access to the ad account
                      </span>
                    </li>
                  </ul>
                </div>

                <Separator />

                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 h-10 rounded-lg"
                    onClick={() => {
                      setConnectionState("idle");
                      setErrorMessage("");
                    }}
                  >
                    Try Again
                  </Button>
                  <Button
                    variant="ghost"
                    className="flex-1 h-10 rounded-lg text-primary"
                    asChild
                  >
                    <Link
                      href="https://developers.facebook.com/tools/explorer/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Get New Token
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Help Section */}
          <Card className="border-0 shadow-card rounded-2xl overflow-hidden bg-muted/30">
            <CardHeader className="pb-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-info/10">
                  <HelpCircle className="h-5 w-5 text-info" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-base font-semibold">
                    Need Help?
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Learn how to find your credentials
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="pt-0 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <Link
                  href="https://www.facebook.com/business/help/1492627900875762"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Building2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      Find Ad Account ID
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      Meta Business Help Center
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </Link>

                <Link
                  href="https://developers.facebook.com/tools/explorer/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Key className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      Generate Access Token
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      Graph API Explorer Tool
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </Link>

                <Link
                  href="https://developers.facebook.com/docs/marketing-api/overview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <Info className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      Marketing API Docs
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      Meta Developer Documentation
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </Link>

                <Link
                  href="https://www.facebook.com/business/help"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 p-3 rounded-lg border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all"
                >
                  <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <HelpCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      Meta Business Support
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      Get help from Meta
                    </p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Back to Dashboard Link */}
          <div className="flex justify-center pt-4">
            <Link
              href="/dashboard"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
