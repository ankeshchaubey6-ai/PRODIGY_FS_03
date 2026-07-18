"use client";

import Link from "next/link";
import {
  PackageCheck,
  Truck,
  Home,
  XCircle,
  Tag,
  Info,
  type LucideIcon,
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { markNotificationAsRead } from "@/features/notifications/actions/notification-actions";
import type { Notification } from "@prisma/client";

const TYPE_ICON: Record<string, LucideIcon> = {
  ORDER_PLACED: PackageCheck,
  ORDER_SHIPPED: Truck,
  ORDER_DELIVERED: Home,
  ORDER_CANCELLED: XCircle,
  PROMO: Tag,
  SYSTEM: Info,
};

interface NotificationItemProps {
  notification: Notification;
  onClick?: () => void;
}

export function NotificationItem({ notification, onClick }: NotificationItemProps) {
  const Icon = TYPE_ICON[notification.type] ?? Info;

  function handleClick() {
    if (!notification.isRead) {
      void markNotificationAsRead(notification.id);
    }
    onClick?.();
  }

  const content = (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-accent",
        !notification.isRead && "bg-accent/40"
      )}
    >
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">{notification.title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{notification.message}</p>
        <p className="mt-1 text-[11px] text-muted-foreground">{formatDate(notification.createdAt)}</p>
      </div>
      {!notification.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
    </div>
  );

  if (notification.link) {
    return (
      <Link href={notification.link} onClick={handleClick}>
        {content}
      </Link>
    );
  }

  return <button onClick={handleClick} className="w-full text-left">{content}</button>;
}
