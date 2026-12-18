import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Database,
  X,
  Package,
} from 'lucide-react';
import {
  deleteProduct,
  saveProduct,
  seedCatalogToFirestore,
  updateProductStock,
} from '../services/dataService';
import { PRODUCT_CATEGORIES, type Product, type ProductCategory } from '../types';

interface ProductsPageProps {
  products: Product[];
}

const EMPTY_FORM = {
  sku: '',
  name: '',
  slug: '',
  category: PRODUCT_CATEGORIES[0] as ProductCategory,
  description: '',
  price: 0,
  dealerPrice: 0,
  mrp: 0,
  minDealerQty: 2,
  stock: 20,
  imageUrl: '/products/prod-wp-001.png',
  specsText: 'Purification: RO + UV\nWarranty: 1 Year',
  featured: false,
  active: true,
};

export function ProductsPage({ products }: ProductsPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'All' || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, search, category]);

  const openAdd = () => {
    setEditingId(undefined);
    setForm({
      ...EMPTY_FORM,
      sku: `AQP-NW-${String(products.length + 1).padStart(3, '0')}`,
    });
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      category: p.category,
      description: p.description,
      price: p.price,
      dealerPrice: p.dealerPrice,
      mrp: p.mrp,
      minDealerQty: p.minDealerQty,
      stock: p.stock,
      imageUrl: p.imageUrl,
      specsText: Object.entries(p.specs ?? {})
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n'),
      featured: Boolean(p.featured),
      active: p.active !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const specs: Record<string, string> = {};
      form.specsText.split('\n').forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          specs[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      });

      const slug =
        form.slug.trim() ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      await saveProduct(
        {
          sku: form.sku.trim(),
          name: form.name.trim(),
          slug,
          category: form.category,
          description: form.description.trim(),
          price: Number(form.price),
          dealerPrice: Number(form.dealerPrice),
          mrp: Number(form.mrp),
          minDealerQty: Number(form.minDealerQty),
          stock: Number(form.stock),
          imageUrl: form.imageUrl.trim(),
          specs,
          featured: form.featured,
          active: form.active,
        },
        editingId
      );
      setModalOpen(false);
      setFeedback(editingId ? 'Product updated successfully.' : 'New product added.');
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const count = await seedCatalogToFirestore();
      setFeedback(`Seeded ${count} AquaPure products to catalog.`);
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" (${p.sku})?`)) return;
    await deleteProduct(p.id);
    setFeedback(`Deleted ${p.sku}.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Products & Inventory</h2>
          <p className="text-xs text-slate-500">
            Showing {filtered.length} of {products.length} products across 8 categories
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex items-center gap-2 rounded-xl border border-aqua-200 bg-aqua-50 px-3.5 py-2 text-xs font-semibold text-aqua-800 transition hover:bg-aqua-100 disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            {seeding ? 'Seeding...' : 'Seed 56 Products'}
          </button>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-xl bg-aqua-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-aqua-800"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name, SKU, or category..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-aqua-600"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-aqua-600"
        >
          <option value="All">All Categories ({products.length})</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat} ({products.filter((p) => p.category === cat).length})
            </option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Package className="mb-2 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No matching products found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your filter or click &ldquo;Seed 56 Products&rdquo;.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Customer Price</th>
                  <th className="px-4 py-3">Dealer Wholesale</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="h-11 w-11 rounded-xl border border-slate-200 bg-aqua-50 object-contain p-1"
                        />
                        <div>
                          <div className="font-semibold text-slate-900">{p.name}</div>
                          <div className="font-mono text-xs text-slate-500">{p.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">{p.category}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        ₹{p.price.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-slate-400 line-through">
                        ₹{p.mrp.toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-aqua-800">
                        ₹{p.dealerPrice.toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-slate-500">Min {p.minDealerQty} qty</div>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        value={p.stock}
                        onChange={(e) => updateProductStock(p.id, Number(e.target.value))}
                        className={`w-20 rounded-lg border px-2 py-1 text-xs font-semibold outline-none ${
                          p.stock <= 10
                            ? 'border-rose-300 bg-rose-50 text-rose-700'
                            : 'border-slate-200 bg-white text-slate-800'
                        }`}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-aqua-50 hover:text-aqua-700"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">SKU</label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as ProductCategory })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Product Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Image URL (Cloudinary / ImgBB / Local asset)
                </label>
                <input
                  required
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Customer Price (₹)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dealer Wholesale Price (₹)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.dealerPrice}
                  onChange={(e) => setForm({ ...form, dealerPrice: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">MRP (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Stock</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Dealer MOQ
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.minDealerQty}
                    onChange={(e) => setForm({ ...form, minDealerQty: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Specifications (Key: Value per line)
                </label>
                <textarea
                  rows={3}
                  value={form.specsText}
                  onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="flex items-center gap-5 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured on Home
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  Active in Catalog
                </label>
              </div>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-aqua-700 px-5 py-2 text-sm font-semibold text-white hover:bg-aqua-800 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
