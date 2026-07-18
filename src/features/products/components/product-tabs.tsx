import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReviewSummary, ReviewList } from "@/features/reviews/components/review-list";
import { ReviewForm } from "@/features/reviews/components/review-form";
import { getProductReviews, getReviewDistribution } from "@/features/reviews/actions/queries";
import { hasUserPurchasedProduct, hasUserReviewedProduct } from "@/features/reviews/actions/review-mutations";
import { getCurrentUser } from "@/lib/auth";
import type { ProductDetail } from "@/features/products/actions/queries";

interface ProductTabsProps {
  product: ProductDetail;
}

export async function ProductTabs({ product }: ProductTabsProps) {
  const user = await getCurrentUser();

  const [reviews, distribution, hasPurchased, hasReviewed] = await Promise.all([
    getProductReviews(product.id),
    getReviewDistribution(product.id),
    user ? hasUserPurchasedProduct(user.id, product.id) : Promise.resolve(false),
    user ? hasUserReviewedProduct(user.id, product.id) : Promise.resolve(false),
  ]);

  const specs = product.specs ?? {};
  const hasSpecs = Object.keys(specs).length > 0;

  return (
    <Tabs defaultValue="description" className="mt-12">
      <TabsList>
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="specifications">Specifications</TabsTrigger>
        <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
      </TabsList>

      <TabsContent value="description">
        <p className="max-w-3xl leading-relaxed text-muted-foreground">{product.description}</p>
      </TabsContent>

      <TabsContent value="specifications">
        {hasSpecs ? (
          <dl className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.entries(specs).map(([key, value]) => (
              <div key={key} className="flex justify-between rounded-lg border border-border px-4 py-3 text-sm">
                <dt className="font-medium text-muted-foreground">{key}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No specifications available for this product.</p>
        )}
      </TabsContent>

      <TabsContent value="reviews">
        <div className="flex flex-col gap-8">
          <ReviewSummary rating={product.rating} reviewCount={product.reviewCount} distribution={distribution} />

          {user && hasPurchased && !hasReviewed && <ReviewForm productId={product.id} />}
          {user && hasReviewed && (
            <p className="text-sm text-muted-foreground">You&apos;ve already reviewed this product. Thanks!</p>
          )}
          {user && !hasPurchased && (
            <p className="text-sm text-muted-foreground">
              Purchase this product to leave a verified review.
            </p>
          )}

          <ReviewList reviews={reviews} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
