export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  price: number;
  discountPrice: number | null;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  category: {
    slug: string;
    name: string;
  };
}
