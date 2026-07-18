import { prisma } from "@/lib/prisma";
import { ProductStatus } from "@prisma/client";

export interface CategoryListItem {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  productCount: number;
  children: {
    id: string;
    slug: string;
    name: string;
    productCount: number;
  }[];
}

export async function getAllCategories(): Promise<CategoryListItem[]> {
  const categories = await prisma.category.findMany({
    where: { parentId: null },
    select: {
      id: true,
      slug: true,
      name: true,
      image: true,
      _count: { select: { products: true } },
      children: {
        select: {
          id: true,
          slug: true,
          name: true,
          _count: { select: { products: true } },
        },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  return categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    image: category.image,
    productCount: category._count.products,
    children: category.children.map((child) => ({
      id: child.id,
      slug: child.slug,
      name: child.name,
      productCount: child._count.products,
    })),
  }));
}

export interface CategoryDetail {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  parent: { slug: string; name: string } | null;
  children: { slug: string; name: string }[];
  productCount: number;
}

export async function getCategoryBySlug(slug: string): Promise<CategoryDetail | null> {
  const category = await prisma.category.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      image: true,
      parent: { select: { slug: true, name: true } },
      children: { select: { slug: true, name: true }, orderBy: { name: "asc" } },
      _count: {
        select: {
          products: { where: { status: ProductStatus.ACTIVE } },
        },
      },
    },
  });

  if (!category) return null;

  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description,
    image: category.image,
    parent: category.parent,
    children: category.children,
    productCount: category._count.products,
  };
}

export async function getAllCategorySlugs(): Promise<string[]> {
  const categories = await prisma.category.findMany({ select: { slug: true } });
  return categories.map((c) => c.slug);
}
