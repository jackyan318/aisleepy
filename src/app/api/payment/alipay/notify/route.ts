import { NextRequest, NextResponse } from 'next/server';
import { verifyAlipaySign, type AlipayNotifyData } from '@/lib/payment/alipay';
import prisma from '@/lib/prisma';
import { trackPaymentSuccess, trackSubscriptionSuccess } from '@/lib/analytics';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const params: Record<string, string> = {};

    formData.forEach((value, key) => {
      params[key] = value.toString();
    });

    // Verify signature
    const isValid = verifyAlipaySign(params, process.env.ALIPAY_PUBLIC_KEY || '');

    if (!isValid) {
      console.error('Alipay signature verification failed');
      return new NextResponse('fail', { status: 400 });
    }

    const notifyData = params as unknown as AlipayNotifyData;

    // Only process successful payments
    if (notifyData.trade_status !== 'TRADE_SUCCESS' && notifyData.trade_status !== 'TRADE_FINISHED') {
      return new NextResponse('success', { status: 200 });
    }

    // Extract order info from out_trade_no
    // Format: AP{timestamp}{random} or include userId
    const outTradeNo = notifyData.out_trade_no;
    const amount = parseFloat(notifyData.total_amount);

    // For now, we'll need to look up the order from our database
    // In production, you'd store the order with userId before creating the payment

    // Create payment record
    // Note: In production, you should store order info before payment creation
    // and retrieve userId from there

    // Track successful payment
    const planType = amount >= 9.99 ? 'PRO' : 'PREMIUM';
    trackPaymentSuccess(planType, 'alipay', amount, 'usd');
    trackSubscriptionSuccess(planType);

    return new NextResponse('success', { status: 200 });
  } catch (error) {
    console.error('Alipay notify error:', error);
    return new NextResponse('fail', { status: 500 });
  }
}
