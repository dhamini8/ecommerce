export default function CartItem({ item, onUpdateQuantity, onRemove }) {
  return (
    <div className="border rounded-lg p-4 flex justify-between items-center">
      <div className="flex items-center gap-4 flex-1">
        <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center">
          <span className="text-3xl">📦</span>
        </div>
        
        <div className="flex-1">
          <h3 className="text-xl font-semibold">
            {item.productName || `Product #${item.productId}`}
          </h3>
          <p className="text-gray-600">${item.price ? item.price.toFixed(2) : '0.00'} each</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, item.quantity - 1)}
            className="bg-gray-300 hover:bg-gray-400 w-8 h-8 rounded"
            disabled={item.quantity <= 1}
          >
            -
          </button>
          <span className="w-12 text-center font-semibold">{item.quantity}</span>
          <button
            onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, item.quantity + 1)}
            className="bg-gray-300 hover:bg-gray-400 w-8 h-8 rounded"
          >
            +
          </button>
        </div>
        
        <div className="text-xl font-bold w-24 text-right">
          ${item.price && item.quantity ? (item.price * item.quantity).toFixed(2) : '0.00'}
        </div>
        
        <button
          onClick={() => onRemove && onRemove(item.id)}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
