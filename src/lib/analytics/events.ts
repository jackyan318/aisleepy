// GA4 Event Names
export const GA_EVENTS = {
  // Story events
  STORY_GENERATE_START: 'story_generate_start',
  STORY_GENERATE_SUCCESS: 'story_generate_success',
  STORY_GENERATE_ERROR: 'story_generate_error',

  // Playback events
  STORY_PLAY: 'story_play',
  STORY_PAUSE: 'story_pause',
  STORY_COMPLETE: 'story_complete',
  STORY_SEEK: 'story_seek',

  // Subscription events
  SUBSCRIPTION_VIEW: 'subscription_view',
  SUBSCRIPTION_START: 'subscription_start',
  SUBSCRIPTION_SUCCESS: 'subscription_success',
  SUBSCRIPTION_CANCEL: 'subscription_cancel',

  // Payment events
  PAYMENT_METHOD_SELECTED: 'payment_method_selected',
  PAYMENT_INITIATED: 'payment_initiated',
  PAYMENT_SUCCESS: 'payment_success',
  PAYMENT_FAILED: 'payment_failed',

  // Auth events
  SIGN_IN: 'sign_in',
  SIGN_UP: 'sign_up',
  SIGN_OUT: 'sign_out',

  // Engagement events
  SLEEP_TIMER_SET: 'sleep_timer_set',
  BACKGROUND_MUSIC_TOGGLE: 'background_music_toggle',
  LANGUAGE_CHANGE: 'language_change',

  // Page views
  PAGE_VIEW: 'page_view',
} as const;

// Event parameter names
export const GA_PARAMS = {
  MOOD: 'mood',
  DURATION: 'duration',
  STORY_ID: 'story_id',
  PLAN_TYPE: 'plan_type',
  PAYMENT_METHOD: 'payment_method',
  AMOUNT: 'amount',
  CURRENCY: 'currency',
  ERROR_MESSAGE: 'error_message',
  TIMER_MINUTES: 'timer_minutes',
  LANGUAGE: 'language',
  PAGE_NAME: 'page_name',
} as const;

// Event types for type safety
export interface StoryEventParams {
  mood: string;
  duration: number;
  storyId?: string;
}

export interface PaymentEventParams {
  planType: string;
  paymentMethod: string;
  amount: number;
  currency: string;
}

export interface TimerEventParams {
  minutes: number;
}

export interface LanguageEventParams {
  language: string;
}
