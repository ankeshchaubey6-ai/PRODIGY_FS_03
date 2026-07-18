"use client";

import { CreditCard, Smartphone, Banknote } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/constants";

interface PaymentMethodSelectorProps {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

const OPTIONS = [
  { value: PAYMENT_METHODS.CARD, label: "Credit / Debit Card", icon: CreditCard },
  { value: PAYMENT_METHODS.UPI, label: "UPI", icon: Smartphone },
  { value: PAYMENT_METHODS.COD, label: "Cash on Delivery", icon: Banknote },
] as const;

export function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
  return (
    <div className="rounded-2xl border border-border p-6">
      <h3 className="mb-4 font-display text-lg font-semibold">Payment Method</h3>
      <RadioGroup value={value} onValueChange={(v) => onChange(v as PaymentMethod)} className="gap-3">
        {OPTIONS.map((option) => (
          <Label
            key={option.value}
            htmlFor={option.value}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-accent/40"
          >
            <RadioGroupItem value={option.value} id={option.value} />
            <option.icon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{option.label}</span>
          </Label>
        ))}
      </RadioGroup>

      {value !== "COD" && (
        <p className="mt-4 text-xs text-muted-foreground">
          You&apos;ll be redirected to a secure payment screen after placing the order. (Demo mode —
          full Stripe integration can be added by wiring your publishable key.)
        </p>
      )}
    </div>
  );
}
