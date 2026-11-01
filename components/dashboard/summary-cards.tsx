"use client";

import React, { useMemo } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Minus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  MonthlySummary,
  SixMonthTrendItem,
  DailySpendItem,
} from "@/hooks/use-dashboard";
import { Money } from "@/components/ui/money";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Sparkline } from "@/components/ui/sparkline";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface SummaryCardsProps {
  summary: MonthlySummary;
  trend?: SixMonthTrendItem[];
  dailySpend?: DailySpendItem[];
  isLoading?: boolean;
}

export function SummaryCards({
  summary,
  trend,
  dailySpend,
  isLoading,
}: SummaryCardsProps) {
  // Compute previous month deltas
  const {
    previousTrend,
    savingsDeltaPercent,
    incomeDeltaPercent,
    expenseDeltaPercent,
    incomeSparkData,
    expenseSparkData,
    heroSparkData,
  } = useMemo(() => {
    const prev = trend && trend.length > 1 ? trend[trend.length - 2] : null;

    let sDelta: number | null = null;
    let iDelta: number | null = null;
    let eDelta: number | null = null;

    if (prev) {
      const prevNet = prev.total_income - prev.total_expense;
      if (prevNet !== 0) {
        sDelta = Math.round(
          ((summary.net_savings - prevNet) / Math.abs(prevNet)) * 100
        );
      } else if (summary.net_savings === 0) {
        sDelta = 0;
      }

      if (prev.total_income > 0) {
        iDelta = Math.round(
          ((summary.total_income - prev.total_income) / prev.total_income) * 100
        );
      }

      if (prev.total_expense > 0) {
        eDelta = Math.round(
          ((summary.total_expense - prev.total_expense) / prev.total_expense) * 100
        );
      }
    }

    // Sparkline history arrays
    const iSpark =
      trend && trend.length > 0
        ? trend.map((t) => t.total_income)
        : [0, summary.total_income];

    const eSpark =
      trend && trend.length > 0
        ? trend.map((t) => t.total_expense)
        : [0, summary.total_expense];

    // Compute 30-day cumulative balance trajectory for Hero
    let hSpark: number[] = [];
    if (dailySpend && dailySpend.length > 1) {
      let runExpense = 0;
      const dailyIncomeShare = summary.total_income / dailySpend.length;
      hSpark = dailySpend.map((d, idx) => {
        runExpense += d.total_expense;
        const cumulativeIncome = dailyIncomeShare * (idx + 1);
        return Math.round(cumulativeIncome - runExpense);
      });
    } else if (trend && trend.length > 0) {
      hSpark = trend.map((t) => t.total_income - t.total_expense);
    } else {
      hSpark = [0, summary.net_savings];
    }

    return {
      previousTrend: prev,
      savingsDeltaPercent: sDelta,
      incomeDeltaPercent: iDelta,
      expenseDeltaPercent: eDelta,
      incomeSparkData: iSpark,
      expenseSparkData: eSpark,
      heroSparkData: hSpark,
    };
  }, [summary, trend, dailySpend]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 p-6 rounded-[24px] border border-border/80 bg-card space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-12 w-56" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-6 w-28" />
          </div>
        </div>
        <div className="lg:col-span-4 flex flex-col gap-3.5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-[20px] border border-border/80 bg-card space-y-2"
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isNetZero = summary.net_savings === 0;
  const isNetPositive = summary.net_savings > 0;
  const isNetNegative = summary.net_savings < 0;

  // Visual Cash Flow Ratio
  const spendRatio =
    summary.total_income > 0
      ? Math.min(100, Math.round((summary.total_expense / summary.total_income) * 100))
      : 0;
  const savedRatio = Math.max(0, 100 - spendRatio);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Hero Card: Net Balance This Month (Span 8 Cols) */}
      <Card
        className="lg:col-span-8 rounded-[24px] border-border/80 bg-surface p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between shadow-xs transition-all duration-300 hover:border-border"
        style={{
          boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), var(--inner-highlight)",
        }}
      >
        {/* Subtle radial glow background */}
        <div
          className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20 transition-opacity duration-700 ${
            isNetPositive
              ? "bg-emerald-500/15"
              : isNetNegative
              ? "bg-rose-500/15"
              : "bg-cyan-500/10"
          }`}
        />

        <div className="relative z-10 space-y-4">
          {/* Header Row: Label + Delta Chip */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-surface-elevated border border-border/80 flex items-center justify-center text-primary shadow-xs">
                <Wallet className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-eyebrow text-muted-foreground">
                  Net Balance
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" title="Live ledger" />
              </div>
            </div>

            {/* Delta Chip: green up / red down / neutral "No change" when 0 */}
            {isNetZero ? (
              <Badge
                variant="outline"
                className="text-xs font-semibold px-3 py-1 gap-1.5 rounded-full border-border/80 text-muted-foreground bg-surface-elevated/80"
              >
                <Minus className="h-3 w-3" />
                <span>No change (₹0)</span>
              </Badge>
            ) : isNetPositive ? (
              <Badge className="text-xs font-semibold px-3 py-1 gap-1.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-xs">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>
                  {savingsDeltaPercent !== null && savingsDeltaPercent !== 0
                    ? `${savingsDeltaPercent > 0 ? "+" : ""}${savingsDeltaPercent}% vs last mo`
                    : "Surplus (Inflow > Outflow)"}
                </span>
              </Badge>
            ) : (
              <Badge className="text-xs font-semibold px-3 py-1 gap-1.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/25 shadow-xs">
                <TrendingDown className="h-3.5 w-3.5" />
                <span>
                  {savingsDeltaPercent !== null && savingsDeltaPercent !== 0
                    ? `${savingsDeltaPercent}% vs last mo`
                    : "Deficit (Outflow > Inflow)"}
                </span>
              </Badge>
            )}
          </div>

          {/* Huge Animated Count-Up Number */}
          <div className="pt-1">
            <AnimatedNumber
              value={summary.net_savings}
              isCurrency
              prefix={isNetPositive ? "+" : ""}
              className={`text-4xl sm:text-5xl lg:text-[48px] font-bold tracking-tight num leading-none ${
                isNetPositive
                  ? "text-emerald-400"
                  : isNetNegative
                  ? "text-rose-400"
                  : "text-foreground"
              }`}
            />
            <p className="text-xs text-muted-foreground mt-2">
              {summary.total_income > 0 ? (
                <span>
                  Retained <strong className="text-foreground num">{savedRatio}%</strong> of total inflows this period.
                </span>
              ) : (
                "No income logged this month yet."
              )}
            </p>
          </div>

          {/* Cash Flow Distribution Progress Strip */}
          {summary.total_income > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span>Outflows ({spendRatio}%)</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Saved ({savedRatio}%)</span>
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-elevated overflow-hidden flex">
                <div
                  className="h-full bg-rose-400/80 transition-all duration-500"
                  style={{ width: `${spendRatio}%` }}
                />
                <div
                  className="h-full bg-emerald-400/90 transition-all duration-500"
                  style={{ width: `${savedRatio}%` }}
                />
              </div>
            </div>
          )}

          {/* 30-Day Area Sparkline with Gradient Fill */}
          <div className="py-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium mb-1">
              <span>Monthly cumulative trajectory</span>
              <span className="font-mono text-[10px]">{heroSparkData.length} checkpoints</span>
            </div>
            <Sparkline
              data={heroSparkData}
              height={56}
              color={isNetPositive ? "#34D399" : isNetNegative ? "#FB7185" : "#38BDF8"}
              showFill
            />
          </div>
        </div>

        {/* Bottom Strip: Two Mini Stats (Inflows & Outflows) */}
        <div className="relative z-10 mt-5 pt-4 border-t border-border/60 grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-surface-elevated/60 transition-colors">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block">
                Total Inflows
              </span>
              <Money
                amount={summary.total_income}
                size="md"
                className="text-emerald-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 border-l border-border/60 pl-4 p-2 rounded-xl hover:bg-surface-elevated/60 transition-colors">
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20">
              <ArrowDownLeft className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-muted-foreground block">
                Total Outflows
              </span>
              <Money
                amount={summary.total_expense}
                size="md"
                className="text-rose-400"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Right Column: 3 KPI Cards (Span 4 Cols) */}
      <div className="lg:col-span-4 flex flex-col gap-3.5">
        {/* KPI 1: Income */}
        <Card
          className="rounded-[22px] border-border/80 bg-surface p-4.5 sm:p-5 flex-1 flex flex-col justify-between shadow-xs hover:border-emerald-500/30 hover:shadow-md transition-all duration-200 overflow-hidden group"
          style={{
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), var(--inner-highlight)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
              </div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Inflow</span>
            </div>

            {incomeDeltaPercent !== null && (
              <span
                className={`text-[11px] font-bold num inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full ${
                  incomeDeltaPercent >= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                }`}
              >
                {incomeDeltaPercent >= 0 ? "+" : ""}
                {incomeDeltaPercent}%
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 mt-3">
            <div className="min-w-0">
              <Money
                amount={summary.total_income}
                size="xl"
                className="text-foreground group-hover:text-emerald-400 transition-colors"
              />
              <span className="text-[10px] text-muted-foreground block font-medium mt-0.5">
                Total monthly receipts
              </span>
            </div>
            <div className="w-16 sm:w-20 shrink-0 pb-1">
              <Sparkline data={incomeSparkData} height={28} color="#34D399" showFill={false} />
            </div>
          </div>
        </Card>

        {/* KPI 2: Expense */}
        <Card
          className="rounded-[22px] border-border/80 bg-surface p-4.5 sm:p-5 flex-1 flex flex-col justify-between shadow-xs hover:border-rose-500/30 hover:shadow-md transition-all duration-200 overflow-hidden group"
          style={{
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), var(--inner-highlight)",
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center border border-rose-500/20 group-hover:scale-105 transition-transform">
                <ArrowDownLeft className="h-4 w-4 stroke-[2.5]" />
              </div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Outflow</span>
            </div>

            {expenseDeltaPercent !== null && (
              <span
                className={`text-[11px] font-bold num inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full ${
                  expenseDeltaPercent <= 0 ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                }`}
              >
                {expenseDeltaPercent > 0 ? "+" : ""}
                {expenseDeltaPercent}%
              </span>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 mt-3">
            <div className="min-w-0">
              <Money
                amount={summary.total_expense}
                size="xl"
                className="text-foreground group-hover:text-rose-400 transition-colors"
              />
              <span className="text-[10px] text-muted-foreground block font-medium mt-0.5">
                Total expenditure logged
              </span>
            </div>
            <div className="w-16 sm:w-20 shrink-0 pb-1">
              <Sparkline data={expenseSparkData} height={28} color="#FB7185" showFill={false} />
            </div>
          </div>
        </Card>

        {/* KPI 3: Savings Rate with ProgressRing */}
        <Card
          className="rounded-[22px] border-border/80 bg-surface p-4.5 sm:p-5 flex-1 flex items-center justify-between gap-4 shadow-xs hover:border-emerald-500/30 hover:shadow-md transition-all duration-200 group"
          style={{
            boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), var(--inner-highlight)",
          }}
        >
          <div className="space-y-1 min-w-0">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
              Savings Rate
            </span>
            <div className="text-2xl sm:text-3xl font-bold num text-foreground tracking-tight group-hover:text-emerald-400 transition-colors">
              {summary.savings_rate.toFixed(1)}%
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground pt-0.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  summary.savings_rate >= 20 ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              <span>Target 20%</span>
              <span>•</span>
              <span
                className={
                  summary.savings_rate >= 20
                    ? "text-emerald-400 font-bold"
                    : "text-amber-400 font-bold"
                }
              >
                {summary.savings_rate >= 20 ? "Target Met" : "Under Target"}
              </span>
            </div>
          </div>

          <div className="shrink-0 group-hover:scale-105 transition-transform">
            <ProgressRing
              value={summary.savings_rate}
              target={20}
              size={64}
              strokeWidth={6}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
