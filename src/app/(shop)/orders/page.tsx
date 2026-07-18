import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { OrderListCard } from "@/features/orders/components/order-list-card";
import { getUserOrders } from "@/features/orders/actions/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "My Orders",
};

interface OrdersPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const user = await requireUser();
  const { orders, totalPages } = await getUserOrders(user.id, page);

  return (
    <div className="container max-w-3xl py-10">
      <Breadcrumbs items={[{ label: "Orders" }]} />

      <h1 className="mt-4 mb-8 font-display text-2xl font-bold tracking-tight">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Your order history will show up here once you place your first order."
          actionLabel="Start Shopping"
          actionHref="/products"
        />
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <OrderListCard key={order.id} order={order} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            buildHref={(p) => (p > 1 ? `/orders?page=${p}` : "/orders")}
          />
        </>
      )}
    </div>
  );
}
