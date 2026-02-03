import React, { useState } from 'react'
import { Input, Textarea } from '../ui/Input'
import { Button } from '../ui/Button'
import { ImageUpload } from '../ui/ImageUpload'
import { createProduct, updateProduct, deleteProduct } from '../../services/supabase'

export const ProductForm = ({ product, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    title: product?.title || '',
    slug: product?.slug || '',
    description: product?.description || '',
    short_description: product?.short_description || '',
    price: product?.price || '',
    original_price: product?.original_price || '',
    demo_url: product?.demo_url || '',
    purchase_url: product?.purchase_url || '', // ADDED
    image_url: product?.image_url || '',
    is_featured: product?.is_featured || false,
    is_published: product?.is_published ?? true,
    features: product?.features ? JSON.stringify(product.features, null, 2) : '[]',
    tech_stack: product?.tech_stack ? JSON.stringify(product.tech_stack, null, 2) : '[]'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setFormData({ ...formData, [e.target.name]: value })
  }

  const generateSlug = (title) => {
    return title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const productData = {
        ...formData,
        slug: formData.slug || generateSlug(formData.title),
        price: parseFloat(formData.price),
        original_price: formData.original_price ? parseFloat(formData.original_price) : null,
        features: JSON.parse(formData.features),
        tech_stack: JSON.parse(formData.tech_stack)
      }

      if (product) {
        await updateProduct(product.id, productData)
      } else {
        await createProduct(productData)
      }

      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this product?')) return
    
    setLoading(true)
    await deleteProduct(product.id)
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="text-xl font-bold text-slate-900 mb-4">
        {product ? 'Edit Product' : 'Add New Product'}
      </h3>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <Input
          label="Product Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <Input
          label="Slug (URL-friendly)"
          name="slug"
          value={formData.slug}
          onChange={handleChange}
          placeholder="auto-generated from title"
        />
      </div>

      <Textarea
        label="Short Description"
        name="short_description"
        value={formData.short_description}
        onChange={handleChange}
        rows={2}
      />

      <Textarea
        label="Full Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        rows={4}
        required
      />

      <div className="grid md:grid-cols-2 gap-4">
        <Input
          label="Price ($)"
          name="price"
          type="number"
          step="0.01"
          value={formData.price}
          onChange={handleChange}
          required
        />

        <Input
          label="Original Price ($) - Optional"
          name="original_price"
          type="number"
          step="0.01"
          value={formData.original_price}
          onChange={handleChange}
        />
      </div>

      <Input
        label="Demo URL"
        name="demo_url"
        value={formData.demo_url}
        onChange={handleChange}
        placeholder="https://demo.example.com"
      />

      <Input
        label="Purchase URL (Where users buy this product)"
        name="purchase_url"
        value={formData.purchase_url}
        onChange={handleChange}
        placeholder="https://your-store.com/checkout/product-id"
      />

      <ImageUpload
        label="Product Image"
        bucket="products"
        currentImage={formData.image_url}
        onUploadComplete={(url) => setFormData({ ...formData, image_url: url })}
      />

      <Textarea
        label="Features (JSON Array)"
        name="features"
        value={formData.features}
        onChange={handleChange}
        rows={4}
        placeholder='["Feature 1", "Feature 2", "Feature 3"]'
      />

      <Textarea
        label="Tech Stack (JSON Array)"
        name="tech_stack"
        value={formData.tech_stack}
        onChange={handleChange}
        rows={3}
        placeholder='["React", "Tailwind CSS", "Vite"]'
      />

      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="is_featured"
            checked={formData.is_featured}
            onChange={handleChange}
            className="w-4 h-4 text-cyan-600 rounded"
          />
          <span className="text-sm font-semibold text-slate-700">Featured Product</span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="is_published"
            checked={formData.is_published}
            onChange={handleChange}
            className="w-4 h-4 text-cyan-600 rounded"
          />
          <span className="text-sm font-semibold text-slate-700">Published</span>
        </label>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading ? 'Saving...' : (product ? 'Update Product' : 'Add Product')}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        {product && (
          <Button type="button" variant="danger" onClick={handleDelete} disabled={loading}>
            Delete
          </Button>
        )}
      </div>
    </form>
  )
}