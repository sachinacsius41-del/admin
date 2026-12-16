
import { useEffect, useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Tags,
  X,
  ImagePlus,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const initialForm = {
  name: '',
  description: '',
  image: '',
  isActive: true,
  sortOrder: 0,
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await api.get(API_ENDPOINTS.CATEGORIES.LIST);
      setCategories(response.data.categories || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load categories.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || '',
      description: category.description || '',
      image: category.image || '',
      isActive: category.isActive !== false,
      sortOrder: category.sortOrder ?? 0,
    });

    setModalOpen(true);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter a category name.');
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        isActive: formData.isActive,
        sortOrder: Number(formData.sortOrder) || 0,
      };

      if (editingCategory) {
        await api.put(
          API_ENDPOINTS.CATEGORIES.UPDATE(editingCategory._id),
          payload
        );

        toast.success('Category updated successfully.');
      } else {
        await api.post(API_ENDPOINTS.CATEGORIES.CREATE, payload);
        toast.success('Category created successfully.');
      }

      setModalOpen(false);
      setEditingCategory(null);
      setFormData(initialForm);

      await fetchCategories();
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to save category.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;

    try {
      setDeleting(true);

      await api.delete(
        API_ENDPOINTS.CATEGORIES.DELETE(deletingCategory._id)
      );

      setCategories((current) =>
        current.filter((category) => category._id !== deletingCategory._id)
      );

      toast.success('Category deleted successfully.');
      setDeletingCategory(null);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Unable to delete category. Check whether products are assigned to it.'
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading categories..." />;
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organise your memorial products into collections."
        action={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#471d2c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#60283c]"
          >
            <Plus size={18} />
            Add Category
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard label="Total Categories" value={categories.length} />
        <SummaryCard
          label="Active Categories"
          value={categories.filter((item) => item.isActive).length}
        />
        <SummaryCard
          label="Inactive Categories"
          value={categories.filter((item) => !item.isActive).length}
        />
      </div>

      {categories.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article
              key={category._id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#f5eee5]">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Tags size={48} className="text-[#a37547]" />
                )}

                <span
                  className={`absolute right-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${
                    category.isActive
                      ? 'bg-green-50 text-green-700'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {category.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#471d2c]">
                      {category.name}
                    </h3>

                    <p className="mt-2 line-clamp-3 min-h-12 text-sm leading-6 text-gray-500">
                      {category.description || 'No description added.'}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg bg-[#f5eee5] px-2.5 py-1.5 text-xs text-[#a37547]">
                    #{category.sortOrder ?? 0}
                  </span>
                </div>

                <div className="mt-5 flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openEditModal(category)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#a37547] hover:bg-[#f5eee5]"
                  >
                    <Edit size={16} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingCategory(category)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center">
          <Tags size={40} className="mx-auto text-gray-300" />
          <h3 className="mt-4 font-semibold text-[#471d2c]">
            No categories yet
          </h3>
          <p className="mt-2 text-sm text-gray-400">
            Create your first memorial category to organise products.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 rounded-xl bg-[#471d2c] px-5 py-3 text-sm font-semibold text-white"
          >
            Add Category
          </button>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#471d2c]">
                  {editingCategory ? 'Edit Category' : 'Add Category'}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Enter the category information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <FormField label="Category Name" required>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Granite Headstones"
                  required
                  className="form-input"
                />
              </FormField>

              <FormField label="Description">
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Describe this category..."
                  className="form-input resize-y"
                />
              </FormField>

              <FormField label="Image URL">
                <div className="relative">
                  <ImagePlus
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    name="image"
                    type="url"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/category.jpg"
                    className="form-input pl-11"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-400">
                  Paste a hosted image URL.
                </p>
              </FormField>

              {formData.image && (
                <div className="h-36 overflow-hidden rounded-xl bg-gray-100">
                  <img
                    src={formData.image}
                    alt="Category preview"
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}

              <FormField label="Display Order">
                <input
                  type="number"
                  name="sortOrder"
                  min="0"
                  value={formData.sortOrder}
                  onChange={handleChange}
                  className="form-input"
                />
              </FormField>

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#471d2c]"
                />
                <span className="text-sm font-medium text-gray-700">
                  Active category
                </span>
              </label>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#471d2c] px-6 py-3 text-sm font-semibold text-white hover:bg-[#60283c] disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : editingCategory
                      ? 'Update Category'
                      : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingCategory)}
        title="Delete category?"
        message={`Are you sure you want to delete "${deletingCategory?.name || ''}"? Categories assigned to products cannot be deleted.`}
        confirmText="Delete Category"
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeletingCategory(null)}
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

const FormField = ({ label, required = false, children }) => (
  <div>
    <label className="mb-2 block text-sm font-medium text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

export default CategoriesPage;
