"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addressSchema, type AddressFormValues } from "@/features/checkout/schemas/checkout-schema";
import { createAddress } from "@/features/checkout/actions/address-actions";
import type { Address } from "@prisma/client";

interface AddressFormProps {
  onSuccess: (address: Address) => void;
  onCancel?: () => void;
}

export function AddressForm({ onSuccess, onCancel }: AddressFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { isDefault: false },
  });

  async function onSubmit(values: AddressFormValues) {
    const result = await createAddress(values);
    if (!result.success || !result.address) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message);
    onSuccess(result.address);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full Name" error={errors.fullName?.message}>
          <Input {...register("fullName")} placeholder="John Doe" />
        </Field>
        <Field label="Phone Number" error={errors.phone?.message}>
          <Input {...register("phone")} placeholder="9876543210" />
        </Field>
      </div>

      <Field label="Address Line 1" error={errors.line1?.message}>
        <Input {...register("line1")} placeholder="House no, street, area" />
      </Field>

      <Field label="Address Line 2 (optional)" error={errors.line2?.message}>
        <Input {...register("line2")} placeholder="Landmark, apartment" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="City" error={errors.city?.message}>
          <Input {...register("city")} placeholder="City" />
        </Field>
        <Field label="State" error={errors.state?.message}>
          <Input {...register("state")} placeholder="State" />
        </Field>
        <Field label="Pincode" error={errors.pincode?.message}>
          <Input {...register("pincode")} placeholder="000000" />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" {...register("isDefault")} className="h-4 w-4 rounded border-input" />
        Set as default address
      </label>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save Address"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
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
