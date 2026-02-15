import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createAlipayOrder, createAlipayWAPOrder } from '@/lib/payment/alipay';
import { trackPaymentInitiated } from '@/lib/analytics';
import { z } from 'zod';
import crypto from 'crypto';

const alipaySchema = z.object({
  planType: z.enum(['PREMIUM', 'PRO']),
  isMobile: z.boolean().optional(),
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
    const { planType, isMobile = false } = alipaySchema.parse(body);

    // Generate order ID
    const outTradeNo = `AP${Date.now()}${crypto.randomBytes(4).toString('hex')}`;

    const amount = planType === 'PREMIUM' ? 4.99 : 9.99;
    const subject = planType === 'PREMIUM' ? 'AiSleepy Premium' : 'AiSleepy Pro';

    const paymentUrl = isMobile
      ? createAlipayWAPOrder({
          outTradeNo,
          totalAmount: amount,
          subject,
          body: `AiSleepy ${planType} Subscription`,
        })
      : createAlipayOrder({
          outTradeNo,
          totalAmount: amount,
          subject,
          body: `AiSleepy ${planType} Subscription`,
        });

    // Track payment initiated
    trackPaymentInitiated(planType, 'alipay', amount, 'usd');

    return NextResponse.json({
      url: paymentUrl,
      orderId: outTradeNo,
    });
  } catch (error) {
    console.error('Alipay create error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create Alipay order' },
      { status: 500 }
    );
  }
}
