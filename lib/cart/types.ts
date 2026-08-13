export type CartItem = {
  variantId: string;
  productId: string;
  productSlug?: string;
  productName: string;
  variantName: string | null;
  sku: string;
  size: string | null;
  color: string | null;
  pricePaise: number;
  quantity: number;
  imageUrl: string | null;
};

export type Cart = {
  items: CartItem[];
};