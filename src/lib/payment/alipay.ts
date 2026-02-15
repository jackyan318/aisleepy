import crypto from 'crypto';

const ALIPAY_CONFIG = {
  appId: process.env.ALIPAY_APP_ID || '',
  privateKey: process.env.ALIPAY_PRIVATE_KEY || '',
  alipayPublicKey: process.env.ALIPAY_PUBLIC_KEY || '',
  notifyUrl: process.env.ALIPAY_NOTIFY_URL || '',
  gateway: 'https://openapi.alipay.com/gateway.do',
};

export interface AlipayOrderParams {
  outTradeNo: string;
  totalAmount: number;
  subject: string;
  body?: string;
}

export interface AlipayNotifyData {
  out_trade_no: string;
  trade_no: string;
  trade_status: string;
  total_amount: string;
  buyer_id?: string;
  gmt_payment?: string;
}

// Sign parameters with RSA2
function signWithRSA2(params: Record<string, string>, privateKey: string): string {
  const sortedParams = Object.keys(params)
    .filter(key => params[key] !== '' && params[key] !== undefined)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  const sign = crypto.createSign('RSA-SHA256');
  sign.update(sortedParams);
  return sign.sign(privateKey, 'base64');
}

// Verify Alipay signature
export function verifyAlipaySign(params: Record<string, string>, publicKey: string): boolean {
  const sign = params.sign;
  const signType = params.sign_type;

  if (!sign) return false;

  const sortedParams = Object.keys(params)
    .filter(key => key !== 'sign' && key !== 'sign_type' && params[key] !== '')
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  const verify = crypto.createVerify('RSA-SHA256');
  verify.update(sortedParams);

  // Format public key
  const formattedKey = publicKey.includes('-----BEGIN')
    ? publicKey
    : `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`;

  return verify.verify(formattedKey, sign, 'base64');
}

// Create Alipay payment order
export function createAlipayOrder(params: AlipayOrderParams): string {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const bizContent = JSON.stringify({
    out_trade_no: params.outTradeNo,
    total_amount: params.totalAmount.toFixed(2),
    subject: params.subject,
    product_code: 'FAST_INSTANT_TRADE_PAY',
    body: params.body,
  });

  const requestParams: Record<string, string> = {
    app_id: ALIPAY_CONFIG.appId,
    method: 'alipay.trade.page.pay',
    format: 'JSON',
    return_url: '',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: timestamp,
    version: '1.0',
    notify_url: ALIPAY_CONFIG.notifyUrl,
    biz_content: bizContent,
  };

  const sign = signWithRSA2(requestParams, formatPrivateKey(ALIPAY_CONFIG.privateKey));
  requestParams.sign = sign;

  // Build URL
  const urlParams = Object.keys(requestParams)
    .map(key => `${key}=${encodeURIComponent(requestParams[key])}`)
    .join('&');

  return `${ALIPAY_CONFIG.gateway}?${urlParams}`;
}

// Format private key
function formatPrivateKey(key: string): string {
  if (key.includes('-----BEGIN')) return key;
  return `-----BEGIN PRIVATE KEY-----\n${key}\n-----END PRIVATE KEY-----`;
}

// Create WAP payment order (for mobile)
export function createAlipayWAPOrder(params: AlipayOrderParams): string {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const bizContent = JSON.stringify({
    out_trade_no: params.outTradeNo,
    total_amount: params.totalAmount.toFixed(2),
    subject: params.subject,
    product_code: 'QUICK_WAP_WAY',
    body: params.body,
  });

  const requestParams: Record<string, string> = {
    app_id: ALIPAY_CONFIG.appId,
    method: 'alipay.trade.wap.pay',
    format: 'JSON',
    return_url: '',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: timestamp,
    version: '1.0',
    notify_url: ALIPAY_CONFIG.notifyUrl,
    biz_content: bizContent,
  };

  const sign = signWithRSA2(requestParams, formatPrivateKey(ALIPAY_CONFIG.privateKey));
  requestParams.sign = sign;

  const urlParams = Object.keys(requestParams)
    .map(key => `${key}=${encodeURIComponent(requestParams[key])}`)
    .join('&');

  return `${ALIPAY_CONFIG.gateway}?${urlParams}`;
}

// Query order status
export async function queryAlipayOrder(outTradeNo: string): Promise<any> {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const bizContent = JSON.stringify({
    out_trade_no: outTradeNo,
  });

  const requestParams: Record<string, string> = {
    app_id: ALIPAY_CONFIG.appId,
    method: 'alipay.trade.query',
    format: 'JSON',
    charset: 'utf-8',
    sign_type: 'RSA2',
    timestamp: timestamp,
    version: '1.0',
    biz_content: bizContent,
  };

  const sign = signWithRSA2(requestParams, formatPrivateKey(ALIPAY_CONFIG.privateKey));
  requestParams.sign = sign;

  const urlParams = Object.keys(requestParams)
    .map(key => `${key}=${encodeURIComponent(requestParams[key])}`)
    .join('&');

  const response = await fetch(ALIPAY_CONFIG.gateway, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: urlParams,
  });

  return response.json();
}
