import React, { useState, useEffect } from 'react';
import { Trash2, Edit2, Plus, X, Check } from 'lucide-react';

const API_BASE_URL = 'http://127.0.0.1:8000';

export default function ProductManagementApp() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStock, setFilterStock] = useState("all");
  const [sortBy, setSortBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const[limit] = useState(5);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    quantity: '',
    in_stock: true
  });

  useEffect(() => {
    fetchProducts();
  }, [page]);

  const authHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      if(!token){
        showMessage("Session Expired. Please login again.", "error");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/products?page=${page}&limit=${limit}`, {
        headers:{
          Authorization:`Bearer ${token}`
        }
      });
      if (response.status === 401) {
        showMessage("Session Expired. Please login again.", "error");
        localStorage.removeItem("token");
        return;
      }

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      showMessage('Failed to fetch products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 3000);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      quantity: '',
      in_stock: true
    });
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.description || !formData.price || !formData.quantity) {
      showMessage('Please fill all fields', 'error');
      return;
    }

    if(!editingId){
      const duplicate = products.some(
        p => p.name.toLowerCase() === formData.name.toLowerCase()
      );
      if (duplicate) {
        showMessage('Product with this name already exists', 'error');
        return;
      }
    }

    try {
      setLoading(true);
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        quantity: parseInt(formData.quantity)
      };

      if (editingId) {
        const response = await fetch(`${API_BASE_URL}/products/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json' 
            , ...authHeader()
          },
          body: JSON.stringify(productData)
        });
        
        if (response.ok) {
          showMessage('Product updated successfully!', 'success');
          await fetchProducts();
          resetForm();
        } else {
          showMessage('Failed to update product', 'error');
        }
      } else {
        const response = await fetch(`${API_BASE_URL}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' ,
          ...authHeader()
          },
          body: JSON.stringify(productData)
        });

        const data = await response.json();

        if (response.ok) {
          showMessage('Product added successfully!', 'success');
          fetchProducts();
          resetForm();
        } else {
          showMessage(data.detail || "Item already exists", 'error');
        }
      }
    } catch (error) {
      showMessage('Operation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!search.trim()) {
      fetchProducts();
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/products/search?q=${search}`,
        {
          headers: authHeader()
        }
      );

      if (response.status === 401) {
        showMessage("Session Expired. Please login again.", "error");
        localStorage.removeItem("token");
        return;
      }

      const data = await response.json();
      setProducts(data);

    } catch  {
      showMessage("Search failed", "error");
    }
  };


  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      in_stock: product.in_stock
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' ,
          ...authHeader()
          },
      });
      
      if (response.ok) {
        showMessage('Product deleted successfully!', 'success');
        await fetchProducts();
      } else {
        showMessage('Failed to delete product', 'error');
      }
    } catch (error) {
      showMessage('Delete operation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const getProcessedProducts = () => {
    let data = [...products];

    //filter
    if (filterStock === "in") {
      data = data.filter(p => p.in_stock === true);
    } else if (filterStock === "out") {
      data = data.filter(p => p.in_stock === false);
    }

    //sort
    if (sortBy === "priceLow") {
      data.sort((a, b) => a.price - b.price);
    }
    else if (sortBy === "priceHigh") {
      data.sort((a, b) => b.price - a.price);
    }
    else if (sortBy === "name") {
      data.sort((a, b) => a.name.localeCompare(b.name));
    }
    return data;
  };
  

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-50 py-8 px-4">
      {message.text && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-pulse ${
          message.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          {message.type === 'success' ? <Check size={20} /> : <X size={20} />}
          <span className="font-medium">{message.text}</span>
        </div>
      )}

      <div className='font-bold bg-gray-100/75 pt-6 pb-6 text-center text-slate-800 text-4xl mt-4 mb-3'>Product Management</div>

      {/* Search Button */}
      <div className="max-w-7xl mx-auto mt-12 mb-6 flex flex-col sm:flex-row gap-4 sm:gap-0">
        <div className=" gap-4 sm:gap-2 justify-end">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition w-full sm:w-64"
          />
          <button
            onClick={handleSearch}
            className="bg-indigo-600 ml-3  hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition transform hover:scale-105"
          >
            Search
          </button>
        </div>

      {/* Filter */}
      <select
        value={filterStock}
        onChange={(e) => setFilterStock(e.target.value)}
        className="px-6 py-3 ml-auto border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
      >
        <option value="all">All Products</option>
        <option value="in">In Stock</option>
        <option value="out">Out of Stock</option>
      </select>

      {/* Sort */}
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="px-4 py-3 border border-gray-300 ml-5 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
      >
        <option value="">Sort by</option>
        <option value="priceLow">Sort by Price (Low to High)</option>
        <option value="priceHigh">Sort by Price (High to Low)</option>
        <option value="name">Sort by Name (A-Z)</option>
      </select>
    </div>
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
            {editingId ? 'Edit Product' : 'Add Product'}
          </h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
             
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
              />
              <input
                type="text"
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
              />
              <input
                type="number"
                name="price"
                placeholder="Price"
                step="0.01"
                value={formData.price}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="number"
                name="quantity"
                placeholder="Quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
              />
              <label className="flex items-center gap-3 px-4 py-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition">
                <input
                  type="checkbox"
                  name="in_stock"
                  checked={formData.in_stock}
                  onChange={handleInputChange}
                  className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-gray-700 font-medium">In Stock</span>
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingId ? <Check size={20} /> : <Plus size={20} />}
                {editingId ? 'Update' : 'Add'}
              </button>
              
              {editingId && (
                <button
                  onClick={resetForm}
                  className="flex items-center gap-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition transform hover:scale-105"
                >
                  <X size={20} />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-6 md:p-8">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">Products</h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs md:text-sm font-bold text-gray-700 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs md:text-sm font-bold text-gray-700 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs md:text-sm font-bold text-gray-700 uppercase tracking-wider hidden md:table-cell">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs md:text-sm font-bold text-gray-700 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-xs md:text-sm font-bold text-gray-700 uppercase tracking-wider hidden sm:table-cell">
                    Quantity
                  </th>
                  <th className="px-6 py-4 text-right text-xs md:text-sm font-bold text-gray-700 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading && products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      Loading products...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                      No products found. Add your first product!
                    </td>
                  </tr>
                ) : (
                  getProcessedProducts().map((product,index) => (
                    <tr key={product.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm md:text-base text-gray-900 font-medium">
                        {index+1}
                      </td>
                      <td className="px-6 py-4 text-sm md:text-base text-gray-900 font-medium">
                        {product.name}
                      </td>
                      <td className="px-6 py-4 text-sm md:text-base text-gray-600 hidden md:table-cell">
                        {product.description}
                      </td>
                      <td className="px-6 py-4 text-sm md:text-base text-purple-600 font-bold">
                        ${Number(product.price).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center hidden sm:table-cell">
                        <span className="inline-block bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold">
                          {product.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold shadow transition transform hover:scale-105 flex items-center gap-1"
                          >
                            <Edit2 size={16} />
                            <span className="hidden sm:inline">Edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold shadow transition transform hover:scale-105 flex items-center gap-1"
                          >
                            <Trash2 size={16} />
                            <span className="hidden sm:inline">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div className="flex border border-y-2 py-4 justify-center items-center gap-4 mt-6 mb-1">
              {/* PREEVIOUS BUTTON */}
              <button
                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-lg bg.gray-300 disabled:opacity-50 border border-2-gray-400"
              >
                ◀ Previous
              </button>

              <span className="font-semibold">Page {page}</span>
              {/* NEXT BUTTON */}
              <button
                onClick={() => setPage(prev => prev + 1)}
                disabled={products.length < limit}
                className="px-4 py-2 rounded-lg bg.gray-300 disabled:opacity-50 border border-2-gray-400"
              >
                Next ▶
              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}