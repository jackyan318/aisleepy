"use client";

import { useState, useEffect } from "react";
import { useTranslations } from 'next-intl';
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, Sparkles, Check, Loader2, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { PaymentMethodSelector, type PaymentMethod } from "./PaymentMethodSelector";
import { trackSubscriptionView, trackSubscriptionStart } from "@/lib/analytics";

interface PaywallProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
}

const plans = [
  {
    id: "PREMIUM" as const,
    nameKey: "subscription.premium",
    price: 4.99,
    period: "month",
    descriptionKey: "Perfect for better sleep",
    features: [
      "subscription.premiumFeatures.unlimitedStories",
      "subscription.premiumFeatures.longerDuration",
      "subscription.premiumFeatures.priority",
      "subscription.premiumFeatures.noAds",
    ],
    recommended: true,
  },
  {
    id: "PRO" as const,
    nameKey: "subscription.pro",
    price: 9.99,
    period: "month",
    descriptionKey: "For the ultimate sleep experience",
    features: [
      "subscription.proFeatures.unlimitedStories",
      "subscription.proFeatures.longerDuration",
      "subscription.proFeatures.priority",
      "subscription.proFeatures.noAds",
      "subscription.proFeatures.customVoices",
      "subscription.proFeatures.offlineMode",
    ],
    recommended: false,
  },
];

type Step = 'plans' | 'payment';

export function Paywall({ isOpen, onClose, feature }: PaywallProps) {
  const t = useTranslations();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [step, setStep] = useState<Step>('plans');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      trackSubscriptionView();
    }
  }, [isOpen]);

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
    trackSubscriptionStart(planId);
  };

  const handleContinueToPayment = () => {
    if (selectedPlan) {
      setStep('payment');
    }
  };

  const handleBack = () => {
    setStep('plans');
    setSelectedPaymentMethod(null);
  };

  const handlePayment = async () => {
    if (!selectedPlan || !selectedPaymentMethod) return;

    setIsLoading(true);

    try {
      let endpoint = '';
      let body: Record<string, any> = { planType: selectedPlan };

      switch (selectedPaymentMethod) {
        case 'stripe':
          endpoint = '/api/payment/stripe/checkout';
          break;
        case 'alipay':
          endpoint = '/api/payment/alipay/create';
          body.isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
          break;
        case 'wechat':
          endpoint = '/api/payment/wechat/create';
          body.isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
          break;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (response.ok && data.url) {
        // Redirect to payment page
        window.location.href = data.url;
      } else {
        console.error("Payment error:", data.error);
        alert(data.error || 'Payment failed. Please try again.');
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert('Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep('plans');
    setSelectedPlan(null);
    setSelectedPaymentMethod(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Crown className="h-6 w-6 text-primary" />
            {t('subscription.choosePlan')}
          </DialogTitle>
          <DialogDescription>
            {feature
              ? `Unlock ${feature} and more features with a premium subscription`
              : t('subscription.choosePlan')}
          </DialogDescription>
        </DialogHeader>

        {step === 'plans' && (
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {plans.map((plan) => (
              <Card
                key={plan.id}
                className={cn(
                  "relative cursor-pointer transition-all",
                  selectedPlan === plan.id
                    ? "border-primary ring-2 ring-primary/20"
                    : "hover:border-primary/50",
                  plan.recommended && !selectedPlan
                    ? "border-primary ring-2 ring-primary/20"
                    : ""
                )}
                onClick={() => handleSelectPlan(plan.id)}
              >
                {plan.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground text-xs px-3 py-1 rounded-full flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      Most Popular
                    </span>
                  </div>
                )}

                <CardHeader className="text-center pb-2">
                  <CardTitle>{t(plan.nameKey)}</CardTitle>
                  <CardDescription>{plan.descriptionKey}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="text-center">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground">/{plan.period}</span>
                  </div>

                  <ul className="space-y-2">
                    {plan.features.map((featureKey, index) => (
                      <li
                        key={index}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Check className="h-4 w-4 text-primary shrink-0" />
                        {t(featureKey)}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {step === 'payment' && (
          <div className="mt-4 space-y-4">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to plans
            </button>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('payment.selectMethod')}</CardTitle>
                <CardDescription>
                  Selected plan: <strong>{plans.find(p => p.id === selectedPlan)?.name}</strong> - ${plans.find(p => p.id === selectedPlan)?.price}/month
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PaymentMethodSelector
                  selectedMethod={selectedPaymentMethod}
                  onSelect={setSelectedPaymentMethod}
                  isLoading={isLoading}
                />
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex gap-3 mt-4">
          {step === 'plans' && (
            <Button
              className="flex-1"
              disabled={!selectedPlan}
              onClick={handleContinueToPayment}
            >
              {t('subscription.upgrade')}
            </Button>
          )}

          {step === 'payment' && (
            <Button
              className="flex-1"
              disabled={!selectedPaymentMethod || isLoading}
              onClick={handlePayment}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('payment.processing')}
                </>
              ) : (
                t('payment.securePayment')
              )}
            </Button>
          )}

          <Button variant="outline" onClick={handleClose}>
            {t('payment.cancel')}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground mt-4">
          Cancel anytime. Your subscription helps us improve and create more
          stories for better sleep.
        </p>
      </DialogContent>
    </Dialog>
  );
}

// Hook to check subscription status
export function useSubscription() {
  const [subscription, setSubscription] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchSubscription() {
      try {
        const response = await fetch("/api/subscription/status");
        const data = await response.json();
        setSubscription(data);
      } catch (error) {
        console.error("Failed to fetch subscription:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSubscription();
  }, []);

  return { subscription, isLoading };
}
