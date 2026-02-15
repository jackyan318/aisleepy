import { NextRequest, NextResponse } from 'next/server';
import { verifyWechatSign, type WechatNotifyData } from '@/lib/payment/wechat';
import prisma from '@/lib/prisma';
import { trackPaymentSuccess, trackSubscriptionSuccess } from '@/lib/analytics';

function parseXml(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /<(\w+)>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/\1>/g;
  let match;

  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }

  return result;
}

function buildXmlResponse(returnCode: string, returnMsg: string = 'OK'): string {
  return `<xml><return_code><![CDATA[${returnCode}]]></return_code><return_msg><![CDATA[${returnMsg}]]></return_msg></xml>`;
}

export async function POST(request: NextRequest) {
  try {
    const xmlData = await request.text();
    const params = parseXml(xmlData);

    // Verify signature
    const isValid = verifyWechatSign(params, process.env.WECHAT_API_KEY || '');

    if (!isValid) {
      console.error('WeChat signature verification failed');
      return new NextResponse(buildXmlResponse('FAIL', 'Signature verification failed'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    const notifyData = params as unknown as WechatNotifyData;

    // Only process successful payments
    if (notifyData.return_code !== 'SUCCESS' || notifyData.result_code !== 'SUCCESS') {
      return new NextResponse(buildXmlResponse('FAIL', 'Payment not successful'), {
        status: 200,
        headers: { 'Content-Type': 'application/xml' },
      });
    }

    const outTradeNo = notifyData.out_trade_no;
    const totalFee = parseInt(notifyData.total_fee) / 100; // Convert from cents

    // Parse attach data
    let userId: string | null = null;
    let planType: string = 'PREMIUM';

    try {
      if (params.attach) {
        const attachData = JSON.parse(params.attach);
        userId = attachData.userId;
        planType = attachData.planType || 'PREMIUM';
      }
    } catch (e) {
      console.error('Failed to parse attach data');
    }

    if (userId) {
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
          provider: 'WECHAT',
          providerId: notifyData.transaction_id,
          amount: totalFee,
          currency: 'cny',
          status: 'COMPLETED',
          metadata: params as any,
        },
      });
    }

    // Track successful payment
    trackPaymentSuccess(planType, 'wechat', totalFee, 'cny');
    trackSubscriptionSuccess(planType);

    return new NextResponse(buildXmlResponse('SUCCESS'), {
      status: 200,
      headers: { 'Content-Type': 'application/xml' },
    });
  } catch (error) {
    console.error('WeChat notify error:', error);
    return new NextResponse(buildXmlResponse('FAIL', 'Internal error'), {
      status: 200,
      headers: { 'Content-Type': 'application/xml' },
    });
  }
}
