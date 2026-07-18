"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { couponFormSchema, type CouponFormValues } from "@/features/admin-coupons/schemas/coupon-schema";
import { createCoupon, updateCoupon } from "@/features/admin-coupons/actions/coupon-actions";

interface CouponFormProps {
  couponId?: string;
  defaultValues?: Partial<CouponFormValues>;
}

const EMPTY_DEFAULTS: CouponFormValues = {
  code: "",
  type: "PERCENT",
  value: 0,
  minOrderValue: 0,
  usageLimit: "",
  isActive: true,
  expiresAt: "",
};

export function CouponForm({ couponId, defaultValues }: CouponFormProps) {
  const router = useRouter();
  const isEditMode = !!couponId;
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  async function onSubmit(values: CouponFormValues) {
    setSubmitting(true);
    const result = isEditMode ? await updateCoupon(couponId!, values) : await createCoupon(values);
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);
    router.push("/admin/coupons");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5 rounded-2xl border border-border p-6">
      <Field label="Coupon Code" error={errors.code?.message}>
        <Input {...register("code")} placeholder="WELCOME10" className="uppercase" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Discount Type" error={errors.type?.message}>
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENT">Percentage (%)</SelectItem>
                  <SelectItem value="FLAT">Flat Amount (₹)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field label="Value" error={errors.value?.message}>
          <Input type="number" step="0.01" {...register("value")} placeholder="10" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Minimum Order Value (₹)" error={errors.minOrderValue?.message}>
          <Input type="number" step="0.01" {...register("minOrderValue")} />
        </Field>
        <Field label="Usage Limit (optional)" error={errors.usageLimit?.message}>
          <Input type="number" {...register("usageLimit")} placeholder="Leave blank for unlimited" />
        </Field>
      </div>

      <Field label="Expires On (optional)" error={errors.expiresAt?.message}>
        <Input type="date" {...register("expiresAt")} />
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("isActive")} className="h-4 w-4 rounded border-input" />
        Active
      </label>

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : isEditMode ? "Save Changes" : "Create Coupon"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin/coupons")}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
