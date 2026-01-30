import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/supabase/auth-actions";
import { LogOut, Settings } from "lucide-react";
import { NavTabs } from "@/components/dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { AdSetsPageContent } from "./adsets-content";

interface PageProps {
  searchParams: Promise<{ campaignId?: string; campaignName?: string }>;
}

export default async function AdSetsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Get user's ad accounts
  const { data: adAccounts } = await supabase
    .from("ad_accounts")
    .select("id, meta_account_id, nickname, account_name, status, currency, last_synced_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 sm:px-6 py-3">
          {/* Top row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5 text-white"
                  fill="currentColor"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="text-xl font-heading font-bold">MetaMind</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground hidden sm:block mr-2">
                {user.email}
              </span>
              <ThemeToggle />
              <Link href="/settings">
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
              <form action={signOut}>
                <Button variant="ghost" size="sm" type="submit" className="rounded-xl">
                  <LogOut className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </form>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <NavTabs />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <AdSetsPageContent
          adAccounts={adAccounts || []}
          campaignId={params.campaignId}
          campaignName={params.campaignName}
        />
      </main>
    </div>
  );
}
