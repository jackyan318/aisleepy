import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createWechatNativeOrder, createWechatH5Order } from '@/lib/payment/wechat';
import { trackPaymentInitiated } from '@/lib/analytics';
import { z } from 'zod';
import crypto from 'crypto';

const wechatSchema = z.object({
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
    const { planType, isMobile = false } = wechatSchema.parse(body);

    // Generate order ID
    const outTradeNo = `WX${Date.now()}${crypto.randomBytes(4).toString('hex')}`;

    const amount = planType === 'PREMIUM' ? 4.99 : 9.99;
    const body_text = planType === 'PREMIUM' ? 'AiSleepy Premium' : 'AiSleepy Pro';

    let paymentUrl: string;

    if (isMobile) {
      paymentUrl = await createWechatH5Order({
        outTradeNo,
        totalFee: amount,
        body: body_text,
        attach: JSON.stringify({ userId: session.user.id, planType }),
      });
    } else {
      paymentUrl = await createWechatNativeOrder({
        outTradeNo,
        totalFee: amount,
        body: body_text,
        attach: JSON.stringify({ userId: session.user.id, planType }),
      });
    }

    // Track payment initiated
    trackPaymentInitiated(planType, 'wechat', amount, 'usd');

    return NextResponse.json({
      url: paymentUrl,
      orderId: outTradeNo,
      isQRCode: !isMobile,
    });
  } catch (error) {
    console.error('WeChat create error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create WeChat order' },
      { status: 500 }
    );
  }
}
