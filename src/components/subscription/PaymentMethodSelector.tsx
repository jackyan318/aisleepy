'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, Wallet, Smartphone, Loader2 } from 'lucide-react';
import { trackPaymentMethodSelected } from '@/lib/analytics';

export type PaymentMethod = 'stripe' | 'alipay' | 'wechat';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod | null;
  onSelect: (method: PaymentMethod) => void;
  isLoading?: boolean;
}

const paymentMethods = [
  {
    id: 'stripe' as PaymentMethod,
    nameKey: 'payment.creditCard',
    icon: CreditCard,
    description: 'Visa, Mastercard, etc.',
  },
  {
    id: 'alipay' as PaymentMethod,
    nameKey: 'payment.alipay',
    icon: Wallet,
    description: '支付宝',
  },
  {
    id: 'wechat' as PaymentMethod,
    nameKey: 'payment.wechat',
    icon: Smartphone,
    description: '微信支付',
  },
];

export function PaymentMethodSelector({
  selectedMethod,
  onSelect,
  isLoading = false,
}: PaymentMethodSelectorProps) {
  const t = useTranslations();

  const handleSelect = (method: PaymentMethod) => {
    trackPaymentMethodSelected(method);
    onSelect(method);
  };

  return (
    <div className="space-y-3">
      {paymentMethods.map((method) => {
        const Icon = method.icon;
        const isSelected = selectedMethod === method.id;

        return (
          <button
            key={method.id}
            onClick={() => !isLoading && handleSelect(method.id)}
            disabled={isLoading}
            className={`
              w-full p-4 rounded-lg border-2 transition-all duration-200
              flex items-center gap-4 text-left
              ${isSelected
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary/50 hover:bg-primary/5'
              }
              ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            <div className={`
              p-3 rounded-full
              ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'}
            `}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="font-medium">{t(method.nameKey)}</p>
              <p className="text-sm text-muted-foreground">{method.description}</p>
            </div>
            {isLoading && isSelected && (
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            )}
          </button>
        );
      })}
    </div>
  );
}
