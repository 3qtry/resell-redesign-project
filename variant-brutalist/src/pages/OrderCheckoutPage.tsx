import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, Copy, KeyRound } from 'lucide-react';
import { CrtMascot } from '../components/mascot/CrtMascot';
import { useDeck } from '../context/DeckContext';

export const OrderCheckoutPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const { loginDemoUser, user } = useDeck();

  const [stage, setStage] = useState<'processing' | 'issued'>('processing');
  const [copied, setCopied] = useState<boolean>(false);

  const productTitle = searchParams.get('product') ?? 'Цифровая лицензия';
  const tariffLabel = searchParams.get('tariff') ?? '30 Дней';
  const amount = searchParams.get('amount') ?? '700';
  const gateway = searchParams.get('gateway') ?? 'СБП QR';
  const licenseKey = searchParams.get('key') ?? 'STRL-SPINE-KEY-2026';

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStage('issued');
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCopy = () => {
    void navigator.clipboard.writeText(licenseKey);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="border border-line bg-surface-cell">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line bg-surface-void font-tech-mono text-xs uppercase">
          <span className="text-accent-text font-bold">// DISPATCH_ORDER :: #{orderId}</span>
          <span className="text-[#26A669]">[{gateway}]</span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <CrtMascot
            size="compact"
            moodOverride={stage === 'processing' ? 'search' : 'happy'}
            statusLine={stage === 'processing' ? 'WEBHOOK_SYNC...' : 'ISSUED_OK :: <2S'}
          />

          {stage === 'processing' ? (
            <div className="border border-line bg-surface-void p-6 text-center font-tech-mono text-xs text-[#26A669] animate-pulse">
              ПРОВЕРКА ТРАНЗАКЦИИ И РЕЗЕРВИРОВАНИЕ КЛЮЧА...
            </div>
          ) : (
            <div className="space-y-5">
              <div className="border border-[#26A669]/50 bg-surface-void p-5 space-y-3">
                <div className="flex justify-between font-tech-mono text-xs text-gray-400">
                  <span>
                    {productTitle} · {tariffLabel}
                  </span>
                  <span className="text-white font-bold">{amount} RUB</span>
                </div>

                <div className="border border-line bg-surface-inset p-3.5 flex items-center justify-between gap-3">
                  <code className="font-tech-mono text-xs sm:text-sm text-[#26A669] break-all">
                    {licenseKey}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="chamfer-dark px-3 py-1.5 font-tech-mono text-xs uppercase shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#26A669]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'OK' : 'COPY'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to="/profile"
                  onClick={() => {
                    if (!user) loginDemoUser();
                  }}
                  className="chamfer-orange flex-1 py-3.5 font-tech-mono text-xs uppercase tracking-widest whitespace-nowrap"
                >
                  <KeyRound className="h-4 w-4 shrink-0" />
                  <span>ХРАНИЛИЩЕ КЛЮЧЕЙ</span>
                </Link>
                <Link
                  to="/catalog"
                  className="chamfer-dark px-5 py-3.5 font-tech-mono text-xs uppercase whitespace-nowrap shrink-0"
                >
                  В КАТАЛОГ
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
