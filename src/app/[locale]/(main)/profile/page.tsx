"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";
import { useTranslations } from 'next-intl';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Paywall, useSubscription } from "@/components/subscription/Paywall";
import { Moon, LogOut, User, Crown, History, Settings, Globe } from "lucide-react";
import { useRouter as useLocaleRouter } from '@/i18n/routing';
import { locales, type Locale } from '@/i18n/config';

export default function ProfilePage() {
  const router = useRouter();
  const localeRouter = useLocaleRouter();
  const { data: session } = useSession();
  const t = useTranslations();
  const { subscription, isLoading } = useSubscription();
  const [showPaywall, setShowPaywall] = useState(false);
  const [stories, setStories] = useState<any[]>([]);
  const [currentLocale, setCurrentLocale] = useState<Locale>('en');

  useEffect(() => {
    if (!session) {
      localeRouter.push("/login");
    }
  }, [session, localeRouter]);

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

  const switchLocale = (locale: Locale) => {
    setCurrentLocale(locale);
    router.push(`/${locale}/profile`);
  };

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
            <span className="text-xl font-bold">{t('common.appName')}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center gap-1">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <select
                value={currentLocale}
                onChange={(e) => switchLocale(e.target.value as Locale)}
                className="bg-transparent text-sm text-muted-foreground border-none outline-none cursor-pointer"
              >
                {locales.map((locale) => (
                  <option key={locale} value={locale}>
                    {locale === 'en' ? 'English' : '中文'}
                  </option>
                ))}
              </select>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => localeRouter.push("/home")}
            >
              <Moon className="h-5 w-5" />
            </Button>
          </div>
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
                {t('profile.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{t('auth.email')}</Label>
                <Input value={session.user?.email || ""} disabled />
              </div>
              <div className="space-y-2">
                <Label>{t('auth.name')}</Label>
                <Input
                  value={session.user?.name || ""}
                  placeholder={t('profile.notSet')}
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
                {t('profile.subscription')}
              </CardTitle>
              <CardDescription>
                {t('profile.subscriptionDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-muted-foreground">{t('common.loading')}</p>
              ) : subscription?.isPremium ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {subscription.subscription?.planType} {t('subscription.plan')}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {t('profile.activeUntil', {
                          date: new Date(
                            subscription.subscription?.endDate
                          ).toLocaleDateString()
                        })}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                      {t('profile.active')}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{t('profile.freePlan')}</p>
                      <p className="text-sm text-muted-foreground">
                        {t('profile.freePlanDescription')}
                      </p>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => setShowPaywall(true)}
                  >
                    <Crown className="h-4 w-4 mr-2" />
                    {t('profile.upgradeToPremium')}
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
                {t('profile.recentStories')}
              </CardTitle>
              <CardDescription>
                {t('profile.recentStoriesDescription')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stories.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  {t('profile.noStories')}
                </p>
              ) : (
                <div className="space-y-2">
                  {stories.slice(0, 5).map((story) => (
                    <div
                      key={story.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      <div>
                        <p className="font-medium capitalize">{t(`mood.${story.mood}`)}</p>
                        <p className="text-xs text-muted-foreground">
                          {story.duration} min ·{" "}
                          {new Date(story.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => localeRouter.push("/player")}
                      >
                        {t('profile.play')}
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
                {t('profile.settings')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => signOut({ callbackUrl: "/login" })}
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t('auth.signOut')}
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
