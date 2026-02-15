import { NextRequest, NextResponse } from 'next/server';
import { constructWebhookEvent } from '@/lib/payment/stripe';
import prisma from '@/lib/prisma';
import { trackPaymentSuccess, trackPaymentFailed, trackSubscriptionSuccess } from '@/lib/analytics';
import Stripe from 'stripe';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'No signature provided' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = constructWebhookEvent(body, signature);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const { userId, planType } = session.metadata || {};

        if (!userId || !planType) {
          console.error('Missing metadata in checkout session');
          break;
        }

        // Create or update subscription
        const endDate = new Date();
        endDate.setMonth(endDate.getMonth() + 1);

        await prisma.subscription.upsert({
          where: { userId },
          create: {
            userId,
            planType: planType as 'PREMIUM' | 'PRO',
            status: 'ACTIVE',
            startDate: new Date(),
            endDate,
          },
          update: {
            planType: planType as 'PREMIUM' | 'PRO',
            status: 'ACTIVE',
            startDate: new Date(),
            endDate,
          },
        });

        // Create payment record
        await prisma.payment.create({
          data: {
            userId,
            provider: 'STRIPE',
            providerId: session.payment_intent as string || session.id,
            amount: (session.amount_total || 0) / 100,
            currency: session.currency || 'usd',
            status: 'COMPLETED',
            metadata: session as any,
          },
        });

        // Track successful payment
        const amount = (session.amount_total || 0) / 100;
        trackPaymentSuccess(planType, 'stripe', amount, session.currency || 'usd');
        trackSubscriptionSuccess(planType);

        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const { userId, planType } = subscription.metadata || {};

        if (!userId) break;

        await prisma.subscription.update({
          where: { userId },
          data: {
            status: subscription.status === 'active' ? 'ACTIVE' :
                    subscription.status === 'canceled' ? 'CANCELED' :
                    subscription.status === 'past_due' ? 'EXPIRED' : 'PENDING',
            endDate: subscription.cancel_at ? new Date(subscription.cancel_at * 1000) : null,
          },
        });

        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const { userId } = subscription.metadata || {};

        if (!userId) break;

        await prisma.subscription.update({
          where: { userId },
          data: {
            status: 'EXPIRED',
            planType: 'FREE',
          },
        });

        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Find user by stripe customer ID if stored
        // For now, just log the failure
        console.error('Payment failed for customer:', customerId);
        trackPaymentFailed('stripe', 'Invoice payment failed');

        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
