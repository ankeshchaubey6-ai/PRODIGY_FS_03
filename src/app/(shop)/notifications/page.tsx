import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { getAllNotifications } from "@/features/notifications/actions/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Notifications",
};

interface NotificationsPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function NotificationsPage({ searchParams }: NotificationsPageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const user = await requireUser();
  const { notifications, totalPages } = await getAllNotifications(user.id, page);

  return (
    <div className="container max-w-2xl py-10">
      <Breadcrumbs items={[{ label: "Notifications" }]} />

      <h1 className="mt-4 mb-8 font-display text-2xl font-bold tracking-tight">Notifications</h1>

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Order updates and offers will show up here."
        />
      ) : (
        <>
          <div className="flex flex-col gap-2">
            {notifications.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            buildHref={(p) => (p > 1 ? `/notifications?page=${p}` : "/notifications")}
          />
        </>
      )}
    </div>
  );
}
