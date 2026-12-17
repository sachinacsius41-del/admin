
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Image as ImageIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { formatDate } from '../../utils/formatDate';

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const [productResponse, categoryResponse] = await Promise.all([
        api.get(API_ENDPOINTS.PRODUCTS.LIST),
        api.get(API_ENDPOINTS.CATEGORIES.LIST),
      ]);

      setProducts(productResponse.data.products || []);
      setCategories(categoryResponse.data.categories || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load products.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.sku?.toLowerCase().includes(search.toLowerCase());

      const productCategory =
        typeof product.category === 'object'
          ? product.category?._id
          : product.category;

      const matchesCategory =
        categoryFilter === 'all' ||
        productCategory === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, categoryFilter]);

  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      setDeleting(true);

      await api.delete(
        API_ENDPOINTS.PRODUCTS.DELETE(selectedProduct._id)
      );

      setProducts((current) =>
        current.filter((product) => product._id !== selectedProduct._id)
      );

      toast.success('Product deleted successfully.');
      setSelectedProduct(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to delete product.'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading products..." />;
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your memorial products and catalogue."
        action={
          <Link
            to="/products/new"
            style={{ color: '#FFFFFF' }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#471d2c] px-5 py-3 text-sm font-semibold transition hover:bg-[#60283c]"
          >
            <Plus size={18} color="#FFFFFF" />
            Add Product
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total Products"
          value={products.length}
        />
        <SummaryCard
          label="Active Products"
          value={products.filter((item) => item.isActive).length}
        />
        <SummaryCard
          label="Featured Products"
          value={products.filter((item) => item.isFeatured).length}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products or SKU..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#a37547]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#a37547]"
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#faf8f5] text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Product</th>
                <th className="px-6 py-4 font-semibold">SKU</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Added</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50/70">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f5eee5] text-[#a37547]">
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.images[0].alt || product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon size={21} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {product.priceLabel || 'Request pricing'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {product.sku || '—'}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {product.category?.name || 'Uncategorised'}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            product.isActive
                              ? 'bg-green-50 text-green-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>

                        {product.isFeatured && (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-500">
                      {formatDate(product.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={`/products/${product._id}/edit`}
                          className="rounded-lg p-2 text-[#a37547] hover:bg-[#f5eee5]"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit size={17} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Package
                      size={35}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      No products found.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400">
          Showing {filteredProducts.length} of {products.length} products
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(selectedProduct)}
        title="Delete product?"
        message={`Are you sure you want to delete "${selectedProduct?.name || ''}"?`}
        confirmText="Delete Product"
        onConfirm={handleDelete}
        onCancel={() => !deleting && setSelectedProduct(null)}
        isLoading={deleting}
      />
    </div>
  );
};

const SummaryCard = ({ label, value }) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-[#471d2c]">{value}</p>
  </div>
);

export default ProductsPage;
