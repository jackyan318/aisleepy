'use client';

import { GA_EVENTS, GA_PARAMS } from './events';

// Type declarations for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

// Check if GA is available
const isGAAvailable = (): boolean => {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
};

// Get measurement ID from environment
const getMeasurementId = (): string | undefined => {
  return process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
};

// Initialize GA (called once when the app loads)
export const initGA = (): void => {
  if (typeof window === 'undefined') return;

  const measurementId = getMeasurementId();
  if (!measurementId) {
    console.warn('GA Measurement ID not found');
    return;
  }

  // Load gtag.js script
  const script = document.createElement('script');
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  script.async = true;
  document.head.appendChild(script);

  // Initialize dataLayer
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    page_path: window.location.pathname,
  });
};

// Track page view
export const trackPageView = (pageName: string, path: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.PAGE_VIEW, {
    [GA_PARAMS.PAGE_NAME]: pageName,
    page_path: path,
  });
};

// Track story generation
export const trackStoryGenerateStart = (mood: string, duration: number): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.STORY_GENERATE_START, {
    [GA_PARAMS.MOOD]: mood,
    [GA_PARAMS.DURATION]: duration,
  });
};

export const trackStoryGenerateSuccess = (mood: string, duration: number, storyId: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.STORY_GENERATE_SUCCESS, {
    [GA_PARAMS.MOOD]: mood,
    [GA_PARAMS.DURATION]: duration,
    [GA_PARAMS.STORY_ID]: storyId,
  });
};

export const trackStoryGenerateError = (mood: string, errorMessage: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.STORY_GENERATE_ERROR, {
    [GA_PARAMS.MOOD]: mood,
    [GA_PARAMS.ERROR_MESSAGE]: errorMessage,
  });
};

// Track playback
export const trackStoryPlay = (storyId: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.STORY_PLAY, {
    [GA_PARAMS.STORY_ID]: storyId,
  });
};

export const trackStoryPause = (storyId: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.STORY_PAUSE, {
    [GA_PARAMS.STORY_ID]: storyId,
  });
};

export const trackStoryComplete = (storyId: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.STORY_COMPLETE, {
    [GA_PARAMS.STORY_ID]: storyId,
  });
};

// Track subscription
export const trackSubscriptionView = (): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SUBSCRIPTION_VIEW);
};

export const trackSubscriptionStart = (planType: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SUBSCRIPTION_START, {
    [GA_PARAMS.PLAN_TYPE]: planType,
  });
};

export const trackSubscriptionSuccess = (planType: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SUBSCRIPTION_SUCCESS, {
    [GA_PARAMS.PLAN_TYPE]: planType,
  });
};

// Track payment
export const trackPaymentMethodSelected = (method: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.PAYMENT_METHOD_SELECTED, {
    [GA_PARAMS.PAYMENT_METHOD]: method,
  });
};

export const trackPaymentInitiated = (planType: string, method: string, amount: number, currency: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.PAYMENT_INITIATED, {
    [GA_PARAMS.PLAN_TYPE]: planType,
    [GA_PARAMS.PAYMENT_METHOD]: method,
    [GA_PARAMS.AMOUNT]: amount,
    [GA_PARAMS.CURRENCY]: currency,
  });
};

export const trackPaymentSuccess = (planType: string, method: string, amount: number, currency: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.PAYMENT_SUCCESS, {
    [GA_PARAMS.PLAN_TYPE]: planType,
    [GA_PARAMS.PAYMENT_METHOD]: method,
    [GA_PARAMS.AMOUNT]: amount,
    [GA_PARAMS.CURRENCY]: currency,
  });
};

export const trackPaymentFailed = (method: string, errorMessage: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.PAYMENT_FAILED, {
    [GA_PARAMS.PAYMENT_METHOD]: method,
    [GA_PARAMS.ERROR_MESSAGE]: errorMessage,
  });
};

// Track auth events
export const trackSignIn = (method: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SIGN_IN, { method });
};

export const trackSignUp = (method: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SIGN_UP, { method });
};

export const trackSignOut = (): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SIGN_OUT);
};

// Track engagement
export const trackSleepTimerSet = (minutes: number): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.SLEEP_TIMER_SET, {
    [GA_PARAMS.TIMER_MINUTES]: minutes,
  });
};

export const trackLanguageChange = (language: string): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', GA_EVENTS.LANGUAGE_CHANGE, {
    [GA_PARAMS.LANGUAGE]: language,
  });
};

// Generic event tracking
export const trackEvent = (eventName: string, params?: Record<string, any>): void => {
  if (!isGAAvailable()) return;

  window.gtag!('event', eventName, params);
};
