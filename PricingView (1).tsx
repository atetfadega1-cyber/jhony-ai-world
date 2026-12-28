import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { CREDIT_PACKS, PLANS, getAnnualSavingsPercent } from '../shared/domain';
import { getCopy } from '../shared/i18n';
import type {
  CreditTransaction,
  PaymentProvider,
  PlanId,
  SupportedLanguage,
} from '../shared/types';

interface PricingViewProps {
  language: SupportedLanguage;
  activePlanId: PlanId;
  transactions: CreditTransaction[];
}

const PROVIDERS: Array<{ id: PaymentProvider; label: string; region: string }> = [
  { id: 'stripe', label: 'Stripe', region: 'Global cards' },
  { id: 'chapa', label: 'Chapa', region: 'Ethiopia & Diaspora' },
  { id: 'telebirr', label: 'Telebirr', region: 'Mobile money' },
  { id: 'cbe_birr', label: 'CBE Birr', region: 'Local bank transfer' },
];

export function PricingView({ language, activePlanId, transactions }: PricingViewProps) {
  const copy = getCopy(language);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [checkoutTarget, setCheckoutTarget] = useState<{
    itemType: 'plan' | 'credit_pack';
    itemId: string;
    label: string;
    amountUsd: number;
  } | null>(null);
  const [provider, setProvider] = useState<PaymentProvider>('stripe');
  const [checkoutResult, setCheckoutResult] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  async function handleCheckout() {
    if (!checkoutTarget) return;
    setSubmitting(true);
    setCheckoutResult('');
    try {
      const res = await fetch('/api/v1/payments/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: checkoutTarget.itemType,
          itemId: checkoutTarget.itemId,
          billingCycle,
          provider,
        }),
      });
      const data = await res.json();
      setCheckoutResult(data.message || 'Checkout session prepared.');
    } catch (err) {
      setCheckoutResult(err instanceof Error ? err.message : 'Unable to start checkout.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F4F2ED]">
            {copy.pricing.title}
          </h1>
          <p className="text-sm text-[#9AA3B2] mt-1.5">{copy.pricing.subtitle}</p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-[#11161E] border border-[#F4F2ED]/10 self-start">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              billingCycle === 'monthly'
                ? 'bg-[#E2A83B] text-[#090C10]'
                : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
            }`}
          >
            {copy.landing.monthly}
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              billingCycle === 'annual'
                ? 'bg-[#E2A83B] text-[#090C10]'
                : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
            }`}
          >
            {copy.landing.annual}
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
        {PLANS.map((plan) => {
          const price = billingCycle === 'annual' ? plan.annualPriceUsd : plan.monthlyPriceUsd;
          const savings = getAnnualSavingsPercent(plan);
          const isCurrent = plan.id === activePlanId;
          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between p-6 rounded-xl border ${
                plan.highlighted
                  ? 'bg-[#161D27] border-[#E2A83B]/60'
                  : 'bg-[#11161E] border-[#F4F2ED]/8'
              }`}
            >
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#F4F2ED]">{plan.name}</h2>
                  <p className="text-xs text-[#9AA3B2] mt-1">{plan.audience}</p>
                </div>
                <div>
                  <span className="text-3xl font-semibold font-mono tabular-nums text-[#F4F2ED]">
                    ${price}
                  </span>
                  <span className="text-xs text-[#9AA3B2] ml-1">{copy.pricing.perMonth}</span>
                  <div className="text-xs text-[#E2A83B] mt-1 font-mono tabular-nums">
                    {plan.creditsPerMonth.toLocaleString()} {copy.pricing.creditsPerMonth}
                    {billingCycle === 'annual' && savings > 0 ? ` · -${savings}%` : ''}
                  </div>
                </div>
                <ul className="space-y-2.5 pt-3 border-t border-[#F4F2ED]/8 text-xs text-[#D0D5DD]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#E2A83B] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                aria-label={isCurrent ? `${plan.name} current plan` : `Upgrade to ${plan.name}`}
                onClick={() => {
                  setCheckoutResult('');
                  setCheckoutTarget({
                    itemType: 'plan',
                    itemId: plan.id,
                    label: `${plan.name} (${billingCycle})`,
                    amountUsd: billingCycle === 'annual' ? plan.annualPriceUsd * 12 : plan.monthlyPriceUsd,
                  });
                }}
                className={`mt-6 w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                  isCurrent
                    ? 'bg-[#1C2532] text-[#9AA3B2] cursor-default'
                    : plan.highlighted
                    ? 'bg-[#E2A83B] text-[#090C10] hover:bg-[#ECC060]'
                    : 'border border-[#F4F2ED]/16 text-[#F4F2ED] hover:border-[#E2A83B]/60'
                }`}
              >
                {isCurrent ? copy.pricing.currentPlan : copy.actions.upgrade}
              </button>
            </div>
          );
        })}
      </div>

      {/* Credit Packs */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[#F4F2ED]">{copy.pricing.creditPacksTitle}</h2>
          <p className="text-sm text-[#9AA3B2] mt-1">{copy.pricing.creditPacksSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CREDIT_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-sm font-semibold text-[#F4F2ED]">{pack.label}</div>
                <div className="text-xs text-[#9AA3B2] mt-1 font-mono tabular-nums">
                  {pack.credits.toLocaleString()} credits
                  {pack.bonusCredits > 0 ? ` + ${pack.bonusCredits} bonus` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCheckoutResult('');
                  setCheckoutTarget({
                    itemType: 'credit_pack',
                    itemId: pack.id,
                    label: `${pack.label} (${pack.credits + pack.bonusCredits} credits)`,
                    amountUsd: pack.priceUsd,
                  });
                }}
                className="px-4 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold font-mono tabular-nums hover:bg-[#ECC060] transition-colors shrink-0"
              >
                ${pack.priceUsd}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Credit Ledger */}
      {transactions.length > 0 && (
        <div className="rounded-xl bg-[#11161E] border border-[#F4F2ED]/8 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#F4F2ED]/8 text-sm font-semibold text-[#F4F2ED]">
            Credit Ledger
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[#9AA3B2] border-b border-[#F4F2ED]/8">
                <tr>
                  <th className="py-3 px-5 font-medium">Description</th>
                  <th className="py-3 px-4 font-medium">Provider</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-5 font-medium text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F2ED]/6">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#161D27]/60">
                    <td className="py-3 px-5 text-[#F4F2ED]">{tx.description}</td>
                    <td className="py-3 px-4 text-[#9AA3B2] uppercase">{tx.provider}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums ${
                        tx.amount >= 0 ? 'text-[#22C55E]' : 'text-[#F4F2ED]'
                      }`}
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-[#9AA3B2]">
                      {tx.balanceAfter}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
        >
          <div className="relative w-full max-w-md rounded-xl bg-[#11161E] border border-[#F4F2ED]/12 p-6 space-y-5">
            <button
              type="button"
              onClick={() => setCheckoutTarget(null)}
              aria-label={copy.actions.close}
              className="absolute right-4 top-4 p-2 rounded-lg text-[#9AA3B2] hover:text-[#F4F2ED]"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 id="checkout-title" className="text-xl font-semibold text-[#F4F2ED]">
                {copy.pricing.paymentTitle}
              </h3>
              <p className="text-xs text-[#9AA3B2] mt-1">{copy.pricing.paymentSubtitle}</p>
            </div>

            <div className="p-4 rounded-lg bg-[#090C10] border border-[#F4F2ED]/8 flex items-center justify-between text-sm">
              <span className="text-[#D0D5DD]">{checkoutTarget.label}</span>
              <span className="font-mono tabular-nums font-semibold text-[#F4F2ED]">
                ${checkoutTarget.amountUsd}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProvider(p.id)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    provider === p.id
                      ? 'bg-[#E2A83B]/14 border-[#E2A83B] text-[#F4F2ED]'
                      : 'bg-[#090C10] border-[#F4F2ED]/10 text-[#9AA3B2] hover:text-[#F4F2ED]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#F4F2ED]">{p.label}</div>
                  <div className="text-[11px] text-[#9AA3B2] mt-0.5">{p.region}</div>
                </button>
              ))}
            </div>

            {checkoutResult && (
              <p className="text-xs text-[#E2A83B] bg-[#E2A83B]/10 border border-[#E2A83B]/25 rounded-lg px-3 py-2.5">
                {checkoutResult}
              </p>
            )}

            <button
              type="button"
              onClick={handleCheckout}
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-lg bg-[#E2A83B] text-[#090C10] text-sm font-semibold hover:bg-[#ECC060] transition-colors disabled:opacity-60"
            >
              {submitting ? copy.actions.generating : copy.pricing.proceedCheckout}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
