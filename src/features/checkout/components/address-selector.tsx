"use client";

import { useState } from "react";
import { Plus, MapPin } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AddressForm } from "@/features/checkout/components/address-form";
import type { Address } from "@prisma/client";

interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressId: string | null;
  onSelect: (addressId: string) => void;
  onAddressAdded: (address: Address) => void;
}

export function AddressSelector({
  addresses,
  selectedAddressId,
  onSelect,
  onAddressAdded,
}: AddressSelectorProps) {
  const [showForm, setShowForm] = useState(addresses.length === 0);

  if (showForm) {
    return (
      <div className="rounded-2xl border border-border p-6">
        <h3 className="mb-4 font-display text-lg font-semibold">
          {addresses.length === 0 ? "Add a Delivery Address" : "Add a New Address"}
        </h3>
        <AddressForm
          onSuccess={(address) => {
            setShowForm(false);
            onAddressAdded(address);
          }}
          onCancel={addresses.length > 0 ? () => setShowForm(false) : undefined}
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold">Delivery Address</h3>
        <Button variant="ghost" size="sm" onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4" />
          Add New
        </Button>
      </div>

      <RadioGroup value={selectedAddressId ?? undefined} onValueChange={onSelect} className="gap-3">
        {addresses.map((address) => (
          <Label
            key={address.id}
            htmlFor={address.id}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 [&:has([data-state=checked])]:border-primary [&:has([data-state=checked])]:bg-accent/40"
          >
            <RadioGroupItem value={address.id} id={address.id} className="mt-1" />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-semibold">{address.fullName}</span>
                {address.isDefault && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                    Default
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}, {address.city}, {address.state} —{" "}
                {address.pincode}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Phone: {address.phone}</p>
            </div>
          </Label>
        ))}
      </RadioGroup>
    </div>
  );
}
