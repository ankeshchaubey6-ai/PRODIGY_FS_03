"use client";

import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SpecEntry {
  key: string;
  value: string;
}

interface SpecsEditorProps {
  specs: SpecEntry[];
  onChange: (specs: SpecEntry[]) => void;
}

export function SpecsEditor({ specs, onChange }: SpecsEditorProps) {
  function updateRow(index: number, field: "key" | "value", value: string) {
    const next = specs.map((spec, i) => (i === index ? { ...spec, [field]: value } : spec));
    onChange(next);
  }

  function removeRow(index: number) {
    onChange(specs.filter((_, i) => i !== index));
  }

  function addRow() {
    onChange([...specs, { key: "", value: "" }]);
  }

  return (
    <div className="flex flex-col gap-2">
      {specs.map((spec, index) => (
        <div key={index} className="flex gap-2">
          <Input
            placeholder="Key (e.g. Battery)"
            value={spec.key}
            onChange={(e) => updateRow(index, "key", e.target.value)}
          />
          <Input
            placeholder="Value (e.g. 30 hrs)"
            value={spec.value}
            onChange={(e) => updateRow(index, "value", e.target.value)}
          />
          <Button type="button" variant="ghost" size="icon" onClick={() => removeRow(index)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <Button type="button" variant="outline" size="sm" onClick={addRow} className="self-start">
        <Plus className="h-4 w-4" />
        Add Specification
      </Button>
    </div>
  );
}
