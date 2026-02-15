import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createCheckoutSession, type PlanType } from '@/lib/payment/stripe';
import { trackPaymentInitiated } from '@/lib/analytics';
import { z } from 'zod';

const checkoutSchema = z.object({
  planType: z.enum(['PREMIUM', 'PRO']),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { planType } = checkoutSchema.parse(body);

    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    const checkoutSession = await createCheckoutSession({
      planType: planType as PlanType,
      userId: session.user.id,
      email: session.user.email || '',
      successUrl: `${origin}/profile?payment=success`,
      cancelUrl: `${origin}/profile?payment=canceled`,
    });

    // Track payment initiated
    const amount = planType === 'PREMIUM' ? 4.99 : 9.99;
    trackPaymentInitiated(planType, 'stripe', amount, 'usd');

    return NextResponse.json({
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (error) {
    console.error('Checkout error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
