"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Paywall, useSubscription } from "@/components/subscription/Paywall";
import { Moon, LogOut, User, Crown, History, Settings } from "lucide-react";
import prisma from "@/lib/prisma";

export default function ProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { subscription, isLoading } = useSubscription();
  const [showPaywall, setShowPaywall] = useState(false);
  const [stories, setStories] = useState<any[]>([]);

  useEffect(() => {
    if (!session) {
      router.push("/login");
    }
  }, [session, router]);

  useEffect(() => {
    async function fetchStories() {
      try {
        const response = await fetch("/api/stories/history");
        if (response.ok) {
          const data = await response.json();
          setStories(data.stories || []);
        }
      } catch (error) {
        console.error("Failed to fetch stories:", error);
      }
    }

    if (session) {
      fetchStories();
    }
  }, [session]);

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Moon className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">AiSleepy</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/home")}
          >
            <Moon className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="space-y-6">
          {/* Profile Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={session.user?.email || ""} disabled />
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={session.user?.name || ""}
                  placeholder="Not set"
                  disabled
                />
              </div>
            </CardContent>
          </Card>

          {/* Subscription */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Subscription
              </CardTitle>
              <CardDescription>
                Your current plan and benefits
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-muted-foreground">Loading...</p>
              ) : subscription?.isPremium ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {subscription.subscription?.planType} Plan
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Active until{" "}
                        {new Date(
                          subscription.subscription?.endDate
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                      Active
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Free Plan</p>
                      <p className="text-sm text-muted-foreground">
                        1 story per day, up to 10 minutes
                      </p>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => setShowPaywall(true)}
                  >
                    <Crown className="h-4 w-4 mr-2" />
                    Upgrade to Premium
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Stories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Recent Stories
              </CardTitle>
              <CardDescription>
                Your previously generated stories
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stories.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  No stories yet. Generate your first one!
                </p>
              ) : (
                <div className="space-y-2">
                  {stories.slice(0, 5).map((story) => (
                    <div
                      key={story.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div>
                        <p className="font-medium capitalize">{story.mood}</p>
                        <p className="text-xs text-muted-foreground">
                          {story.duration} min ·{" "}
                          {new Date(story.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push("/player")}
                      >
                        Play
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      <Paywall
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
      />
    </div>
  );
}
