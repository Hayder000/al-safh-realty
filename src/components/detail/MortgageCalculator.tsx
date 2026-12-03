'use client';

import { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { AppLocale } from '@/i18n/routing';
import { formatJod } from '@/lib/format';
import type { PropertyPurpose } from '@/lib/listings/types';
import { cn } from '@/lib/utils';

interface MortgageCalculatorProps {
  priceJod: number;
  purpose: PropertyPurpose;
}

const TERM_OPTIONS = [5, 10, 15, 20, 25];
const DOWN_PAYMENT_PRESETS = [15, 20, 30];

export function MortgageCalculator({ priceJod, purpose }: MortgageCalculatorProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations('calculator');

  const initialSalePrice = purpose === 'sale' ? priceJod : 250000;
  const [mode, setMode] = useState<'mortgage' | 'lease'>(purpose === 'rent' ? 'lease' : 'mortgage');
  const [propertyValue, setPropertyValue] = useState(initialSalePrice);
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(6.25);
  const [termYears, setTermYears] = useState(20);

  const math = useMemo(() => {
    const safePrice = Math.max(0, propertyValue);
    const downPaymentJod = safePrice * (downPaymentPct / 100);
    const principal = Math.max(0, safePrice - downPaymentJod);
    const months = termYears * 12;
    const monthlyRate = interestRate / 100 / 12;

    if (principal === 0 || months === 0) {
      return {
        downPaymentJod,
        principal: 0,
        monthlyPayment: 0,
        totalInterest: 0,
        totalRepayment: 0,
      };
    }

    const monthlyPayment =
      monthlyRate === 0
        ? principal / months
        : (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
          (Math.pow(1 + monthlyRate, months) - 1);

    const totalRepayment = monthlyPayment * months;
    const totalInterest = Math.max(0, totalRepayment - principal);

    return {
      downPaymentJod,
      principal,
      monthlyPayment,
      totalInterest,
      totalRepayment,
    };
  }, [downPaymentPct, interestRate, propertyValue, termYears]);

  const principalSharePct =
    math.totalRepayment > 0 ? Math.round((math.principal / math.totalRepayment) * 100) : 100;

  return (
    <section
      aria-labelledby="calculator-heading"
      data-testid="mortgage-calculator"
      className="rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-surface)] p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--border-rule)] pb-4 sm:flex-row sm:items-center">
        <h2 id="calculator-heading" className="text-lg font-bold text-[var(--text-primary)]">
          {mode === 'lease' ? t('rentSummaryTitle') : t('title')}
        </h2>

        {purpose === 'rent' ? (
          <div
            role="tablist"
            className="inline-flex rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'lease'}
              onClick={() => setMode('lease')}
              className={cn(
                'smooth-interactive min-h-[44px] rounded-[4px] px-3 text-xs font-semibold',
                mode === 'lease'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              {t('monthlyRent')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'mortgage'}
              onClick={() => setMode('mortgage')}
              className={cn(
                'smooth-interactive min-h-[44px] rounded-[4px] px-3 text-xs font-semibold',
                mode === 'mortgage'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-secondary)]',
              )}
            >
              {t('rentTabMortgage')}
            </button>
          </div>
        ) : null}
      </div>

      {mode === 'lease' ? (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">{t('monthlyRent')}</p>
            <p className="mt-1.5 text-xl font-bold text-[var(--accent-primary)] tabular-nums">
              {formatJod(priceJod, locale)}
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">{t('annualRent')}</p>
            <p className="mt-1.5 text-xl font-bold text-[var(--text-primary)] tabular-nums">
              {formatJod(priceJod * 12, locale)}
            </p>
          </div>
          <div className="rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-secondary)]">{t('securityDeposit')}</p>
            <p className="mt-1.5 text-xl font-bold text-[var(--text-primary)] tabular-nums">
              {formatJod(priceJod, locale)}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div>
              <label
                htmlFor="calc-price"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t('propertyPrice')} (JOD)
              </label>
              <input
                id="calc-price"
                type="number"
                inputMode="numeric"
                min={10000}
                step={5000}
                value={propertyValue}
                onChange={(e) => {
                  const parsed = Number.parseFloat(e.target.value);
                  setPropertyValue(Number.isFinite(parsed) ? Math.max(0, parsed) : 0);
                }}
                className="min-h-[46px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3.5 text-base font-semibold text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-primary)]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <label htmlFor="calc-down" className="font-medium text-[var(--text-secondary)]">
                  {t('downPayment')} ({downPaymentPct}%)
                </label>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {formatJod(math.downPaymentJod, locale)}
                </span>
              </div>
              <input
                id="calc-down"
                type="range"
                min={10}
                max={60}
                step={1}
                value={downPaymentPct}
                onChange={(e) => setDownPaymentPct(Number.parseInt(e.target.value, 10))}
                className="h-2 w-full cursor-pointer accent-[var(--accent-primary)]"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {DOWN_PAYMENT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDownPaymentPct(preset)}
                    className={cn(
                      'smooth-interactive min-h-[44px] rounded-[5px] border px-3 text-xs font-semibold tabular-nums',
                      downPaymentPct === preset
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-rule)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                    )}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="calc-rate"
                  className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  {t('interestRate')}
                </label>
                <input
                  id="calc-rate"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={18}
                  step={0.25}
                  value={interestRate}
                  onChange={(e) => {
                    const parsed = Number.parseFloat(e.target.value);
                    setInterestRate(
                      Number.isFinite(parsed) ? Math.min(25, Math.max(0, parsed)) : 0,
                    );
                  }}
                  className="min-h-[46px] w-full rounded-[6px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] px-3.5 text-base font-semibold text-[var(--text-primary)] tabular-nums focus:border-[var(--accent-primary)]"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
                  {t('loanTerm')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TERM_OPTIONS.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTermYears(yr)}
                      className={cn(
                        'smooth-interactive min-h-[44px] min-w-[44px] flex-1 rounded-[5px] border px-2 text-xs font-semibold tabular-nums',
                        termYears === yr
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                          : 'border-[var(--border-rule)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]',
                      )}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[8px] border border-[var(--border-rule)] bg-[var(--bg-canvas)] p-4 sm:p-5 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                {t('estimatedMonthly')}
              </p>
              <p
                data-testid="calculator-monthly-output"
                className="mt-1 text-2xl font-bold tracking-tight text-[var(--accent-primary)] tabular-nums sm:text-3xl"
              >
                {formatJod(math.monthlyPayment, locale, { decimals: 3 })}
              </p>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[var(--border-rule)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${principalSharePct}%` }}
                />
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-secondary)]">{t('loanAmount')}</dt>
                  <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatJod(math.principal, locale)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-secondary)]">{t('totalInterest')}</dt>
                  <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatJod(math.totalInterest, locale)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[var(--border-rule)] pt-2.5">
                  <dt className="font-medium text-[var(--text-primary)]">{t('totalRepayment')}</dt>
                  <dd className="font-bold text-[var(--text-primary)] tabular-nums">
                    {formatJod(math.totalRepayment, locale)}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      <div
        role="note"
        className="mt-5 flex items-start gap-2.5 rounded-[6px] border border-[var(--demo-border)] bg-[var(--demo-bg)] px-3.5 py-2.5 text-xs text-[var(--demo-ink)]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed">{t('estimateNotice')}</p>
      </div>
    </section>
  );
}
