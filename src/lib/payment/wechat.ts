import crypto from 'crypto';

const WECHAT_CONFIG = {
  appId: process.env.WECHAT_APP_ID || '',
  mchId: process.env.WECHAT_MCH_ID || '',
  apiKey: process.env.WECHAT_API_KEY || '',
  notifyUrl: process.env.WECHAT_NOTIFY_URL || '',
  unifiedOrderUrl: 'https://api.mch.weixin.qq.com/pay/unifiedorder',
  orderQueryUrl: 'https://api.mch.weixin.qq.com/pay/orderquery',
};

export interface WechatOrderParams {
  outTradeNo: string;
  totalFee: number; // in cents
  body: string;
  attach?: string; // additional data
  tradeType?: 'JSAPI' | 'NATIVE' | 'APP' | 'H5';
  openid?: string; // required for JSAPI
}

export interface WechatNotifyData {
  return_code: string;
  result_code: string;
  out_trade_no: string;
  transaction_id: string;
  total_fee: string;
  time_end?: string;
  openid?: string;
}

// Generate random string
function generateNonceStr(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Generate signature
function generateSign(params: Record<string, string | number>, apiKey: string): string {
  const sortedParams = Object.keys(params)
    .filter(key => params[key] !== '' && params[key] !== undefined)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  const stringSignTemp = `${sortedParams}&key=${apiKey}`;
  return crypto.createHash('md5').update(stringSignTemp).digest('hex').toUpperCase();
}

// Verify WeChat signature
export function verifyWechatSign(params: Record<string, string>, apiKey: string): boolean {
  const sign = params.sign;
  if (!sign) return false;

  const calculatedSign = generateSign(
    Object.fromEntries(
      Object.entries(params).filter(([key]) => key !== 'sign')
    ) as Record<string, string>,
    apiKey
  );

  return sign === calculatedSign;
}

// Build XML
function buildXml(params: Record<string, string | number>): string {
  const xml = Object.entries(params)
    .map(([key, value]) => `<${key}><![CDATA[${value}]]></${key}>`)
    .join('');
  return `<xml>${xml}</xml>`;
}

// Parse XML response
function parseXml(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /<(\w+)>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/\1>/g;
  let match;

  while ((match = regex.exec(xml)) !== null) {
    result[match[1]] = match[2];
  }

  return result;
}

// Create unified order
export async function createWechatOrder(params: WechatOrderParams): Promise<Record<string, string>> {
  const nonceStr = generateNonceStr();
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const orderParams: Record<string, string | number> = {
    appid: WECHAT_CONFIG.appId,
    mch_id: WECHAT_CONFIG.mchId,
    nonce_str: nonceStr,
    body: params.body,
    out_trade_no: params.outTradeNo,
    total_fee: Math.round(params.totalFee * 100), // Convert to cents
    spbill_create_ip: '127.0.0.1', // Server IP
    notify_url: WECHAT_CONFIG.notifyUrl,
    trade_type: params.tradeType || 'NATIVE',
    attach: params.attach || '',
  };

  if (params.openid) {
    orderParams.openid = params.openid;
  }

  orderParams.sign = generateSign(orderParams, WECHAT_CONFIG.apiKey);

  const xmlData = buildXml(orderParams);

  const response = await fetch(WECHAT_CONFIG.unifiedOrderUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/xml' },
    body: xmlData,
  });

  const responseText = await response.text();
  return parseXml(responseText);
}

// Create Native payment (QR code)
export async function createWechatNativeOrder(params: WechatOrderParams): Promise<string> {
  const result = await createWechatOrder({
    ...params,
    tradeType: 'NATIVE',
  });

  if (result.return_code !== 'SUCCESS' || result.result_code !== 'SUCCESS') {
    throw new Error(result.return_msg || 'Failed to create order');
  }

  return result.code_url; // QR code URL
}

// Create H5 payment (for mobile browsers)
export async function createWechatH5Order(params: WechatOrderParams): Promise<string> {
  const result = await createWechatOrder({
    ...params,
    tradeType: 'H5',
  });

  if (result.return_code !== 'SUCCESS' || result.result_code !== 'SUCCESS') {
    throw new Error(result.return_msg || 'Failed to create order');
  }

  return result.mweb_url; // Redirect URL for H5 payment
}

// Query order status
export async function queryWechatOrder(outTradeNo: string): Promise<Record<string, string>> {
  const nonceStr = generateNonceStr();

  const queryParams: Record<string, string | number> = {
    appid: WECHAT_CONFIG.appId,
    mch_id: WECHAT_CONFIG.mchId,
    out_trade_no: outTradeNo,
    nonce_str: nonceStr,
  };

  queryParams.sign = generateSign(queryParams, WECHAT_CONFIG.apiKey);

  const xmlData = buildXml(queryParams);

  const response = await fetch(WECHAT_CONFIG.orderQueryUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/xml' },
    body: xmlData,
  });

  const responseText = await response.text();
  return parseXml(responseText);
}

// Generate JSAPI payment parameters (for WeChat browser)
export function generateJSAPIParams(prepayId: string): Record<string, string> {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonceStr = generateNonceStr();
  const packageName = `prepay_id=${prepayId}`;

  const params: Record<string, string | number> = {
    appId: WECHAT_CONFIG.appId,
    timeStamp: timestamp,
    nonceStr: nonceStr,
    package: packageName,
    signType: 'MD5',
  };

  params.paySign = generateSign(params, WECHAT_CONFIG.apiKey);

  return {
    appId: params.appId as string,
    timeStamp: params.timeStamp as string,
    nonceStr: params.nonceStr as string,
    package: params.package as string,
    signType: params.signType as string,
    paySign: params.paySign as string,
  };
}
