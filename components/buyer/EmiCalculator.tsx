"use client";

import React, { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { calculateEmi, formatINR } from "@/lib/utils";
import { Card } from "@/components/ui";

interface EmiCalculatorProps {
  propertyPrice: number;
}

export function EmiCalculator({ propertyPrice }: EmiCalculatorProps) {
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [tenureYears, setTenureYears] = useState(20);

  const downPayment = Math.round((propertyPrice * downPaymentPct) / 100);
  const loanPrincipal = Math.max(0, propertyPrice - downPayment);

  const { emi, totalInterest, totalPayment } = useMemo(
    () => calculateEmi(loanPrincipal, interestRate, tenureYears),
    [loanPrincipal, interestRate, tenureYears]
  );

  const principalSharePct =
    totalPayment > 0 ? Math.round((loanPrincipal / totalPayment) * 100) : 100;

  return (
    <Card className="p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-primary-soft text-primary flex items-center justify-center">
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-bold text-ink">EMI & Affordability</h3>
            <p className="text-xs text-ink-muted">Estimate monthly home loan payment</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-muted">Estimated EMI</p>
          <p className="text-xl font-extrabold text-primary">
            ₹{emi.toLocaleString("en-IN")}/mo
          </p>
        </div>
      </div>

      {/* Visual breakdown bar */}
      <div className="space-y-1.5">
        <div className="h-3 w-full rounded-full overflow-hidden bg-accent-soft flex">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${principalSharePct}%` }}
          />
          <div
            className="h-full bg-accent transition-all duration-300"
            style={{ width: `${100 - principalSharePct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-ink-secondary">
          <span>
            <strong className="text-primary">Loan:</strong> {formatINR(loanPrincipal)}
          </span>
          <span>
            <strong className="text-accent">Interest:</strong> {formatINR(totalInterest)}
          </span>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        <label className="space-y-1 text-xs font-medium text-ink-secondary">
          <div className="flex justify-between">
            <span>Down Payment</span>
            <strong className="text-ink">{downPaymentPct}%</strong>
          </div>
          <input
            type="range"
            min={10}
            max={60}
            step={5}
            value={downPaymentPct}
            onChange={(e) => setDownPaymentPct(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <span className="block text-[11px] text-ink-muted">{formatINR(downPayment)}</span>
        </label>

        <label className="space-y-1 text-xs font-medium text-ink-secondary">
          <div className="flex justify-between">
            <span>Interest Rate</span>
            <strong className="text-ink">{interestRate.toFixed(1)}%</strong>
          </div>
          <input
            type="range"
            min={7.0}
            max={12.0}
            step={0.1}
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <span className="block text-[11px] text-ink-muted">p.a. floating</span>
        </label>

        <label className="space-y-1 text-xs font-medium text-ink-secondary">
          <div className="flex justify-between">
            <span>Tenure</span>
            <strong className="text-ink">{tenureYears} yrs</strong>
          </div>
          <input
            type="range"
            min={5}
            max={30}
            step={1}
            value={tenureYears}
            onChange={(e) => setTenureYears(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <span className="block text-[11px] text-ink-muted">{tenureYears * 12} months</span>
        </label>
      </div>
    </Card>
  );
}

