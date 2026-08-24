import FilterSidebar from '@/components/FilterSidebar';
import { getFilteredProducts } from '@/lib/products'; // or your fetching utility

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const products = await getFilteredProducts(params);

  return (
    <div className="flex gap-8 max-w-7xl mx-auto px-4 py-8">
      {/* Left Sidebar */}
      <FilterSidebar maxPriceLimit={649} />

      {/* Product Grid */}
      <main className="flex-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="border p-4 rounded">
              {/* Your existing product card layout */}
              <h3>{product.name}</h3>
              <p>₹{product.price}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
