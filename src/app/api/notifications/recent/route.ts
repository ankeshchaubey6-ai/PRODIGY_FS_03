import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getRecentNotifications, getUnreadNotificationCount } from "@/features/notifications/actions/queries";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ notifications: [], unreadCount: 0 });
  }

  const [notifications, unreadCount] = await Promise.all([
    getRecentNotifications(user.id),
    getUnreadNotificationCount(user.id),
  ]);

  return NextResponse.json({ notifications, unreadCount });
}
