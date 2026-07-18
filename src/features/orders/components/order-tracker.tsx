import { Check, Package, Truck, Home, X, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/constants";

const STEPS: { status: OrderStatus; label: string; icon: typeof Package }[] = [
  { status: "PENDING", label: "Order Placed", icon: Package },
  { status: "PROCESSING", label: "Processing", icon: Package },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: Home },
];

const STEP_ORDER: OrderStatus[] = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED"];

export function OrderTracker({ status }: { status: OrderStatus }) {
  if (status === "CANCELLED" || status === "RETURNED") {
    const Icon = status === "CANCELLED" ? X : RotateCcw;
    return (
      <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <Icon className="h-5 w-5 text-destructive" />
        <p className="text-sm font-medium text-destructive">
          {status === "CANCELLED" ? "This order was cancelled." : "A return was requested for this order."}
        </p>
      </div>
    );
  }

  const currentIndex = STEP_ORDER.indexOf(status);

  return (
    <div className="flex items-start">
      {STEPS.map((step, index) => {
        const isComplete = index <= currentIndex;
        const isLast = index === STEPS.length - 1;
        const StepIcon = step.icon;

        return (
          <div key={step.status} className={cn("flex items-center", !isLast && "flex-1")}>
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border-2",
                  isComplete
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground"
                )}
              >
                {isComplete && index < currentIndex ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <StepIcon className="h-4 w-4" />
                )}
              </div>
              <span
                className={cn(
                  "max-w-[80px] text-center text-xs font-medium",
                  isComplete ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </div>

            {!isLast && (
              <div
                className={cn(
                  "mx-2 mt-[-1.25rem] h-0.5 flex-1",
                  index < currentIndex ? "bg-primary" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
