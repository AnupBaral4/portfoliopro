import React, { useState, useEffect } from 'react'
import { ProductGrid } from '../components/products/ProductGrid'
import { getAllProducts } from '../services/supabase'

export const ProductsPage = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    const { data } = await getAllProducts()
    setProducts(data || [])
    setLoading(false)
  }

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-4">
            My <span className="text-gradient">Products</span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Premium templates and solutions built with modern technologies
          </p>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  )
}