"use client";

import { useCurrency } from "@/components/providers/currency-provider";
import { CurrencyCode } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Check, Coins } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CURRENCIES: { code: CurrencyCode; label: string; symbol: string; flag: string }[] = [
  { code: "INR", label: "Indian Rupee", symbol: "₹", flag: "🇮🇳" },
  { code: "USD", label: "US Dollar", symbol: "$", flag: "🇺🇸" },
  { code: "EUR", label: "Euro", symbol: "€", flag: "🇪🇺" },
  { code: "GBP", label: "British Pound", symbol: "£", flag: "🇬🇧" },
];

export function CurrencySwitcher({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  const active = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[0];

  const handleSelect = (code: CurrencyCode) => {
    setCurrency(code);
    toast.success(`Currency switched to ${code} (${CURRENCIES.find((c) => c.code === code)?.symbol})`);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-border/80 bg-surface hover:bg-surface-elevated text-xs font-semibold text-foreground transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-ring",
            className
          )}
          title="Switch display currency"
          aria-label="Switch display currency"
        >
          <span className="text-sm leading-none">{active.flag}</span>
          <span className="num font-bold text-xs">{active.symbol}</span>
          <span className="text-[11px] text-muted-foreground uppercase">{active.code}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-xl p-1 bg-surface border-border/80 shadow-xl">
        <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
          Select Currency
        </div>
        {CURRENCIES.map((item) => (
          <DropdownMenuItem
            key={item.code}
            onClick={() => handleSelect(item.code)}
            className="flex items-center justify-between text-xs px-2.5 py-2 rounded-lg cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span>{item.flag}</span>
              <span className="font-semibold text-foreground">{item.code}</span>
              <span className="text-muted-foreground num">({item.symbol})</span>
            </div>
            {currency === item.code && (
              <Check className="h-3.5 w-3.5 text-emerald-400 stroke-[2.5]" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
