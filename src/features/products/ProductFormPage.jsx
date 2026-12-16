
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ImagePlus,
  Upload,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios';
import API_ENDPOINTS from '../../api/endpoints';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MAX_IMAGES = 10;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

const initialForm = {
  name: '',
  slug: '',
  sku: '',
  category: '',
  description: '',
  priceLabel: 'Request pricing',
  graniteColours: '',
  features: '',
  isFeatured: false,
  isActive: true,
  sortOrder: 0,
};

const generateSlug = (value = '') =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const ProductFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [formData, setFormData] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  // Create temporary preview URLs for newly selected images.
  const imagePreviews = useMemo(
    () =>
      newImages.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      })),
    [newImages]
  );

  // Release temporary URLs when images change or the component unmounts.
  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => {
        URL.revokeObjectURL(preview.url);
      });
    };
  }, [imagePreviews]);

  // Load categories and product details.
  useEffect(() => {
    let isMounted = true;

    const loadFormData = async () => {
      try {
        const categoryResponse = await api.get(
          API_ENDPOINTS.CATEGORIES.LIST
        );

        if (!isMounted) return;

        setCategories(categoryResponse.data.categories || []);

        if (isEditing) {
          const productResponse = await api.get(
            API_ENDPOINTS.PRODUCTS.DETAIL(id)
          );

          if (!isMounted) return;

          const product = productResponse.data.product;

          if (!product) {
            throw new Error('Product not found.');
          }

          setFormData({
            name: product.name || '',
            slug: product.slug || '',
            sku: product.sku || '',
            category:
              typeof product.category === 'object'
                ? product.category?._id || ''
                : product.category || '',
            description: product.description || '',
            priceLabel: product.priceLabel || 'Request pricing',
            graniteColours: (
              product.graniteColours || []
            ).join(', '),
            features: (product.features || []).join('\n'),
            isFeatured: Boolean(product.isFeatured),
            isActive: product.isActive !== false,
            sortOrder: product.sortOrder ?? 0,
          });

          setExistingImages(product.images || []);
        }
      } catch (error) {
        if (!isMounted) return;

        toast.error(
          error.response?.data?.message ||
          error.message ||
          'Unable to load product form.'
        );

        if (isEditing) {
          navigate('/products');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadFormData();

    return () => {
      isMounted = false;
    };
  }, [id, isEditing, navigate]);

  // Handle form fields.
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((current) => {
      const updated = {
        ...current,
        [name]: type === 'checkbox' ? checked : value,
      };

      if (name === 'name') {
        updated.slug = generateSlug(value);
      }

      if (name === 'slug') {
        updated.slug = generateSlug(value);
      }

      return updated;
    });
  };

  // Select and validate product images.
  const handleImageSelect = (event) => {
    const selectedFiles = Array.from(
      event.target.files || []
    );

    if (selectedFiles.length === 0) return;

    const remainingSlots =
      MAX_IMAGES - existingImages.length - newImages.length;

    if (remainingSlots <= 0) {
      toast.error('You can select a maximum of 10 images.');
      event.target.value = '';
      return;
    }

    const validFiles = selectedFiles.filter((file) => {
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        toast.error(`${file.name} is not a supported image.`);
        return false;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        toast.error(`${file.name} exceeds the 5 MB limit.`);
        return false;
      }

      return true;
    });

    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.error(
        `Only ${remainingSlots} more image(s) can be added.`
      );
    }

    setNewImages((current) => [
      ...current,
      ...filesToAdd,
    ]);

    event.target.value = '';
  };

  // Remove an existing Cloudinary image from the product.
  const removeExistingImage = (index) => {
    setExistingImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  // Remove a newly selected image.
  const removeNewImage = (index) => {
    setNewImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  // Upload new images to the backend.
  const uploadNewImages = async () => {
    if (newImages.length === 0) {
      return [];
    }

    const uploadData = new FormData();

    newImages.forEach((file) => {
      uploadData.append('images', file, file.name);
    });

    const response = await api.post(
      API_ENDPOINTS.UPLOADS.IMAGES,
      uploadData
    );

    if (!response.data.success || !Array.isArray(response.data.images)) {
      throw new Error('Image upload failed. Please try again.');
    }

    if (response.data.images.length !== newImages.length) {
      throw new Error('Not all selected images were uploaded.');
    }

    return response.data.images;
  };

  // Submit product.
  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const slug = generateSlug(formData.slug || name);
    const sku = formData.sku.trim().toUpperCase();
    const description = formData.description.trim();

    if (!name || !slug || !sku || !formData.category || !description) {
      toast.error(
        'Name, slug, SKU, category and description are required.'
      );
      return;
    }

    if (existingImages.length + newImages.length === 0) {
      toast.error('Please select at least one image.');
      return;
    }

    if (existingImages.length + newImages.length > MAX_IMAGES) {
      toast.error('A maximum of 10 images is allowed.');
      return;
    }

    try {
      setSaving(true);

      const uploadedImages = await uploadNewImages();

      const productData = {
        name,
        slug,
        sku,
        category: formData.category,
        description,
        priceLabel:
          formData.priceLabel.trim() || 'Request pricing',

        images: [
          ...existingImages,
          ...uploadedImages.map((image) => ({
            url: image.url,
            publicId: image.publicId,
            alt: name,
          })),
        ],

        graniteColours: formData.graniteColours
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),

        features: formData.features
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),

        isFeatured: formData.isFeatured,
        isActive: formData.isActive,
        sortOrder: Number(formData.sortOrder) || 0,
      };

      if (isEditing) {
        await api.put(
          API_ENDPOINTS.PRODUCTS.UPDATE(id),
          productData
        );

        toast.success('Product updated successfully.');
      } else {
        await api.post(
          API_ENDPOINTS.PRODUCTS.CREATE,
          productData
        );

        toast.success('Product created successfully.');
      }

      navigate('/products');
    } catch (error) {
      console.error('Product save error:', error);

      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Unable to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading product..." />;
  }

  return (
    <div>
      <PageHeader
        title={isEditing ? 'Edit Product' : 'Add Product'}
        description={
          isEditing
            ? 'Update memorial product information.'
            : 'Add a new memorial product to your catalogue.'
        }
        action={
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>
        }
      />

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* BASIC INFORMATION */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Basic Information"
            description="Enter the main details of the memorial product."
          />

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField label="Product Name" required>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. Classic Granite Headstone"
                className="form-input"
              />
            </FormField>

            <FormField label="Product Slug" required>
              <input
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                required
                placeholder="classic-granite-headstone"
                className="form-input"
              />
              <p className="mt-2 text-xs text-gray-400">
                Automatically generated from the product name.
              </p>
            </FormField>

            <FormField label="SKU" required>
              <input
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                required
                placeholder="e.g. JER-SLANT-001"
                className="form-input"
              />
            </FormField>

            <FormField label="Category" required>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="form-input"
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Price Display">
              <input
                name="priceLabel"
                value={formData.priceLabel}
                onChange={handleChange}
                placeholder="Request pricing"
                className="form-input"
              />
            </FormField>

            <div className="md:col-span-2">
              <FormField label="Description" required>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  required
                  placeholder="Describe the memorial product..."
                  className="form-input resize-y"
                />
              </FormField>
            </div>
          </div>
        </section>

        {/* PRODUCT IMAGES */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Product Images"
            description="Upload up to 10 JPEG, PNG, WEBP or AVIF images. Maximum 5 MB each."
          />

          <div className="mt-6">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d8c6b2] bg-[#faf8f5] px-6 py-10 text-center transition hover:bg-[#f5eee5]">
              <ImagePlus
                size={32}
                className="text-[#a37547]"
              />

              <p className="mt-3 font-semibold text-[#471d2c]">
                Select product images
              </p>

              <p className="mt-1 text-xs text-gray-400">
                JPEG, PNG, WEBP or AVIF
              </p>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={handleImageSelect}
                className="hidden"
              />
            </label>
          </div>

          {(existingImages.length > 0 || newImages.length > 0) && (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {existingImages.map((image, index) => (
                <div
                  key={image.publicId || image.url || index}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200"
                >
                  <img
                    src={image.url}
                    alt={image.alt || 'Product'}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute right-2 top-2 rounded-lg bg-white/90 p-2 text-red-600 shadow hover:bg-white"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>

                  <span className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1 text-center text-xs text-white">
                    Uploaded image
                  </span>
                </div>
              ))}

              {imagePreviews.map((preview, index) => (
                <div
                  key={`${preview.file.name}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200"
                >
                  <img
                    src={preview.url}
                    alt={preview.file.name}
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute right-2 top-2 rounded-lg bg-white/90 p-2 text-red-600 shadow hover:bg-white"
                    aria-label="Remove selected image"
                  >
                    <X size={16} />
                  </button>

                  <span className="absolute bottom-0 left-0 right-0 truncate bg-black/50 px-2 py-1 text-center text-xs text-white">
                    {preview.file.name}
                  </span>
                </div>
              ))}
            </div>
          )}

          <p className="mt-4 text-xs text-gray-400">
            {existingImages.length + newImages.length} of {MAX_IMAGES} images selected.
            New images are uploaded when you save the product.
          </p>
        </section>

        {/* PRODUCT SPECIFICATIONS */}
        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <SectionTitle
            title="Product Specifications"
            description="Add granite colours and product features."
          />

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField label="Granite Colours">
              <textarea
                name="graniteColours"
                value={formData.graniteColours}
                onChange={handleChange}
                rows={4}
                placeholder="Imperial Gray, Jet Black, Blue Pearl"
                className="form-input resize-y"
              />

              <p className="mt-2 text-xs text-gray-400">
                Separate colours with commas.
              </p>
            </FormField>

            <FormField label="Product Features">
              <textarea
                name="features"
                value={formData.features}
                onChange={handleChange}
                rows={4}
                placeholder={'Premium granite\nCustom inscription\nPolished finish'}
                className="form-input resize-y"
              />

              <p className="mt-2 text-xs text-gray-400">
                Enter one feature per line.
              </p>
            </FormField>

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
          </div>

          <div className="mt-7 flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:gap-8">
            <ToggleField
              label="Active Product"
              description="Show this product in the public catalogue."
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
            />

            <ToggleField
              label="Featured Product"
              description="Highlight this product in featured sections."
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
            />
          </div>
        </section>

        {/* ACTION BUTTONS */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/products"
            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#471d2c] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#60283c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={17} />

            {saving
              ? 'Saving product...'
              : isEditing
                ? 'Update Product'
                : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

const SectionTitle = ({ title, description }) => (
  <div>
    <h2 className="font-serif text-xl font-semibold text-[#471d2c]">
      {title}
    </h2>

    <p className="mt-1 text-sm text-gray-400">
      {description}
    </p>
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

const ToggleField = ({
  label,
  description,
  name,
  checked,
  onChange,
}) => (
  <label className="flex cursor-pointer items-start gap-3">
    <input
      type="checkbox"
      name={name}
      checked={checked}
      onChange={onChange}
      className="mt-1 h-4 w-4 accent-[#471d2c]"
    />

    <span>
      <span className="block text-sm font-semibold text-gray-700">
        {label}
      </span>

      <span className="mt-1 block text-xs text-gray-400">
        {description}
      </span>
    </span>
  </label>
);

export default ProductFormPage;
