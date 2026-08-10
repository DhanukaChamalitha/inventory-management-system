import { useState } from 'react';
import { 
  useGetProductsQuery, 
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation
} from '../features/products/productsApiSlice';
import { 
  useGetInventoryListQuery, 
  useAddStockMutation,
  useRemoveStockMutation
} from '../features/inventory/inventoryApiSlice';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';
import type { RootState } from '../app/store';
import { useNavigate } from 'react-router-dom';

function ProductTableRow({ product, stockInfo, isLowStock, onEdit, onDeleteClick }: any) {
  return (
    <tr className="bg-white hover:bg-slate-50 transition-colors duration-200">
      <td className="p-4 text-slate-500 font-mono text-sm">#{product.id}</td>
      <td className="p-4 font-medium text-slate-900">{product.name}</td>
      <td className="p-4 text-slate-500 text-sm hidden md:table-cell max-w-xs truncate" title={product.description}>
        {product.description}
      </td>
      <td className="p-4 text-emerald-600 font-semibold">${product.price}</td>
      <td className={`p-4 font-bold ${isLowStock ? 'text-red-600' : 'text-slate-700'}`}>
        {stockInfo ? stockInfo.quantity : '0'}
      </td>
      <td className="p-4 text-center">
        {isLowStock ? (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700 border border-red-200">
            Low Stock
          </span>
        ) : (
          <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
            In Stock
          </span>
        )}
      </td>
      <td className="p-4">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onEdit(product, stockInfo)}
            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition-colors"
            title="Edit Product & Manage Stock"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button
            onClick={() => onDeleteClick(product)}
            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
            title="Delete Product"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function Dashboard() {
  const { data: productsData, isLoading: loadingProducts } = useGetProductsQuery();
  const { data: inventoryData } = useGetInventoryListQuery();
  
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();
  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();
  const [addStock, { isLoading: isAddingStock }] = useAddStockMutation();
  const [removeStock, { isLoading: isRemovingStock }] = useRemoveStockMutation();
  
  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editModalProduct, setEditModalProduct] = useState<any>(null);
  const [editStockInfo, setEditStockInfo] = useState<any>(null);
  const [productToDelete, setProductToDelete] = useState<any>(null);

  // Notification state
  const [notification, setNotification] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Create form state
  const [newProductName, setNewProductName] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  const [newProductPrice, setNewProductPrice] = useState<number | ''>('');

  // Edit form state
  const [editProductName, setEditProductName] = useState('');
  const [editProductDesc, setEditProductDesc] = useState('');
  const [editProductPrice, setEditProductPrice] = useState<number | ''>('');
  
  // Stock action state (inside edit modal)
  const [stockAmount, setStockAmount] = useState<number | ''>('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { username, role } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleCreateProduct = async () => {
    if (newProductName && newProductPrice && Number(newProductPrice) > 0) {
      try {
        await createProduct({ 
          name: newProductName, 
          description: newProductDesc, 
          price: Number(newProductPrice) 
        }).unwrap();
        setNewProductName('');
        setNewProductDesc('');
        setNewProductPrice('');
        setShowCreateModal(false);
        showNotification('Product created successfully!');
      } catch (err) {
        showNotification('Failed to create product', 'error');
      }
    }
  };

  const openEditModal = (product: any, stock: any) => {
    setEditModalProduct(product);
    setEditStockInfo(stock);
    setEditProductName(product.name);
    setEditProductDesc(product.description || '');
    setEditProductPrice(product.price);
    setStockAmount('');
  };

  const handleUpdateProduct = async () => {
    if (editModalProduct && editProductName && editProductPrice && Number(editProductPrice) > 0) {
      try {
        await updateProduct({ 
          id: editModalProduct.id, 
          data: {
            name: editProductName, 
            description: editProductDesc, 
            price: Number(editProductPrice)
          }
        }).unwrap();
        setEditModalProduct(null);
        showNotification('Product updated successfully!');
      } catch (err) {
        showNotification('Failed to update product', 'error');
      }
    }
  };

  const handleAddStock = async () => {
    if (editModalProduct && stockAmount && Number(stockAmount) > 0) {
      try {
        await addStock({ productId: editModalProduct.id, amount: Number(stockAmount) }).unwrap();
        setStockAmount('');
        showNotification('Stock added successfully!');
      } catch (err) {
        showNotification('Failed to add stock', 'error');
      }
    }
  };

  const handleRemoveStock = async () => {
    if (editModalProduct && stockAmount && Number(stockAmount) > 0) {
      try {
        await removeStock({ productId: editModalProduct.id, amount: Number(stockAmount) }).unwrap();
        setStockAmount('');
        showNotification('Stock removed successfully!');
      } catch (err) {
        showNotification('Failed to remove stock', 'error');
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (productToDelete) {
      try {
        await deleteProduct(productToDelete.id).unwrap();
        setProductToDelete(null);
        showNotification('Product deleted successfully!');
      } catch (err) {
        showNotification('Failed to delete product', 'error');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans relative">
      
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-8 right-8 z-[100] px-6 py-4 rounded-xl shadow-2xl flex items-center transform transition-all duration-300 ${notification.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
          {notification.type === 'success' ? (
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          ) : (
            <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )}
          <span className="font-medium text-lg">{notification.message}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex justify-between items-center pb-8 border-b border-slate-200">
          <div>
            <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-cyan-500">
              Inventory Control Center
            </h1>
            <p className="text-slate-500 mt-2 text-lg">
              Welcome back, <span className="text-indigo-600 font-semibold">{username}</span> ({role === 'ROLE_ADMIN' ? 'Admin' : role === 'ROLE_STAFF' ? 'Staff' : role})
            </p>
          </div>
          <div className="flex space-x-4 items-center">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white transition-colors duration-200 shadow-lg shadow-cyan-500/20 font-medium text-sm flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
              New Product
            </button>
            <button 
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors duration-200 font-medium text-sm"
            >
              Logout
            </button>
          </div>
        </header>

        <main>
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Product Directory</h2>
            
            {loadingProducts ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-white rounded-xl border border-slate-200"></div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
                <table className="w-full text-left border-collapse min-w-[900px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-sm uppercase tracking-wider border-b border-slate-200">
                      <th className="p-4 font-semibold">ID</th>
                      <th className="p-4 font-semibold">Name</th>
                      <th className="p-4 font-semibold hidden md:table-cell">Description</th>
                      <th className="p-4 font-semibold">Price</th>
                      <th className="p-4 font-semibold">Stock</th>
                      <th className="p-4 font-semibold text-center">Status</th>
                      <th className="p-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productsData?.data?.content?.map(product => {
                      const stockInfo = inventoryData?.data?.find(inv => inv.productId === product.id);
                      const isLowStock = stockInfo ? stockInfo.quantity < 10 : false;
                      
                      return (
                        <ProductTableRow 
                          key={product.id} 
                          product={product} 
                          stockInfo={stockInfo} 
                          isLowStock={isLowStock} 
                          onEdit={openEditModal}
                          onDeleteClick={setProductToDelete}
                        />
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Product?</h3>
              <p className="text-slate-600 mb-6">
                Are you sure you want to delete <span className="font-semibold text-slate-900">"{productToDelete.name}"</span>? This action cannot be undone.
              </p>
              <div className="flex w-full space-x-3">
                <button 
                  onClick={() => setProductToDelete(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteConfirm}
                  disabled={isDeleting}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 rounded-xl transition-all shadow-lg shadow-red-500/25 disabled:opacity-50"
                >
                  {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Product Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-100 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
            
            <div className="flex justify-between items-center mb-6 relative z-10">
              <h3 className="text-xl font-bold text-slate-900 flex items-center">
                <svg className="w-5 h-5 mr-2 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create New Product
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-slate-700 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="space-y-4 relative z-10">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-cyan-500 outline-none"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-cyan-500 outline-none"
                  value={newProductDesc}
                  onChange={(e) => setNewProductDesc(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Price ($)</label>
                <input 
                  type="number" 
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-cyan-500 outline-none"
                  value={newProductPrice}
                  onChange={(e) => setNewProductPrice(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </div>
              <div className="pt-4 flex space-x-3">
                <button onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors">Cancel</button>
                <button 
                  onClick={handleCreateProduct}
                  disabled={!newProductName || !newProductPrice || Number(newProductPrice) <= 0 || isCreating}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white font-medium py-2.5 rounded-xl transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-50"
                >
                  {isCreating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product & Manage Stock Modal */}
      {editModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
            
            <div className="flex justify-between items-center mb-6 relative z-10">
              <h3 className="text-xl font-bold text-slate-900 flex items-center">
                <svg className="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Manage Product #{editModalProduct.id}
              </h3>
              <button onClick={() => setEditModalProduct(null)} className="text-slate-500 hover:text-slate-700 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="space-y-4 relative z-10">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                <h4 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Inventory Actions</h4>
                <div className="flex items-end space-x-2">
                  <div className="flex-1">
                    <label className="block text-xs text-slate-500 mb-1">Current Stock: <span className="font-bold text-slate-900">{editStockInfo ? editStockInfo.quantity : 0}</span></label>
                    <input 
                      type="number" 
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                      value={stockAmount}
                      onChange={(e) => setStockAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="Amount to adjust"
                    />
                  </div>
                  <button 
                    onClick={handleAddStock}
                    disabled={!stockAmount || Number(stockAmount) <= 0 || isAddingStock}
                    className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200 px-3 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                  >
                    + Add
                  </button>
                  <button 
                    onClick={handleRemoveStock}
                    disabled={!stockAmount || Number(stockAmount) <= 0 || isRemovingStock}
                    className="bg-red-100 text-red-700 hover:bg-red-200 px-3 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                  >
                    - Remove
                  </button>
                </div>
              </div>

              <h4 className="text-sm font-semibold text-slate-600 uppercase tracking-wider border-b border-slate-200 pb-2">Edit Details</h4>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={editProductName}
                  onChange={(e) => setEditProductName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={editProductDesc}
                  onChange={(e) => setEditProductDesc(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Price ($)</label>
                <input 
                  type="number" 
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={editProductPrice}
                  onChange={(e) => setEditProductPrice(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </div>
              <div className="pt-4 flex space-x-3">
                <button onClick={() => setEditModalProduct(null)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors">Close</button>
                <button 
                  onClick={handleUpdateProduct}
                  disabled={!editProductName || !editProductPrice || Number(editProductPrice) <= 0 || isUpdating}
                  className="flex-1 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-medium py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/25 disabled:opacity-50"
                >
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
