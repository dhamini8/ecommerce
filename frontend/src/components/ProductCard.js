import { useRouter } from 'next/navigation';

export default function ProductCard({ product, onAddToCart }) {
  const router = useRouter();

  return (
    <div className="border rounded-lg p-4 shadow hover:shadow-lg transition">
      <div className="bg-gray-100 h-48 rounded-lg mb-4 flex items-center justify-center">
        <span className="text-6xl">📦</span>
      </div>
      
      <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
      <p className="text-gray-600 mb-4 line-clamp-2">{product.description}</p>
      
      <div className="mb-4">
        <span className="text-2xl font-bold text-blue-600">
          ${product.price ? product.price.toFixed(2) : '0.00'}
        </span>
      </div>
      
      {product.stock !== undefined && (
        <p className="text-sm text-gray-500 mb-4">
          Stock: {product.stock}
        </p>
      )}
      
      <div className="flex gap-2">
        <button
          onClick={() => router.push(`/products/${product.id}`)}
          className="flex-1 bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
          View Details
        </button>
        <button
          onClick={() => onAddToCart && onAddToCart(product.id)}
          className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
