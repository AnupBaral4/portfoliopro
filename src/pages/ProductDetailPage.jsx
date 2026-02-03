import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, ShoppingCart, Check } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { getProductBySlug } from '../services/supabase'

export const ProductDetailPage = () => {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProduct()
  }, [slug])

  const fetchProduct = async () => {
    const { data } = await getProductBySlug(slug)
    setProduct(data)
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Product not found</h2>
          <Link to="/products">
            <Button>Back to Products</Button>
          </Link>
        </div>
      </div>
    )
  }

  const features = Array.isArray(product.features) ? product.features : []
  const techStack = Array.isArray(product.tech_stack) ? product.tech_stack : []

  return (
    <div className="min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link to="/products" className="inline-flex items-center gap-2 text-slate-600 hover:text-cyan-600 mb-8">
          <ArrowLeft className="w-5 h-5" />
          Back to Products
        </Link>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left - Image */}
          <div>
            <Card className="overflow-hidden">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.title}
                  className="w-full h-96 object-cover"
                />
              ) : (
                <div className="w-full h-96 bg-slate-100 flex items-center justify-center">
                  <span className="text-slate-400 text-6xl">📦</span>
                </div>
              )}
            </Card>
          </div>

          {/* Right - Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
                {product.title}
              </h1>
              <p className="text-xl text-slate-600">
                {product.description}
              </p>
            </div>

            {/* Price */}
            <div className="flex items-center gap-4">
              {product.original_price && (
                <span className="text-2xl text-slate-400 line-through">
                  ${product.original_price}
                </span>
              )}
              <span className="text-5xl font-black text-gradient">
                ${product.price}
              </span>
              {product.original_price && (
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                  Save ${(product.original_price - product.price).toFixed(0)}
                </span>
              )}
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Live Demo Button */}
              {product.demo_url && product.demo_url !== '#' && (
                <a 
                  href={product.demo_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex-1"
                >
                  <Button size="lg" className="w-full">
                    <ExternalLink className="w-5 h-5" />
                    Live Demo
                  </Button>
                </a>
              )}
              
              {/* Purchase Button (if purchase_url exists) */}
              {product.purchase_url && product.purchase_url !== '#' && product.purchase_url !== '' ? (
                <a 
                  href={product.purchase_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex-1"
                >
                  <Button size="lg" variant="secondary" className="w-full">
                    <ShoppingCart className="w-5 h-5" />
                    Purchase Now
                  </Button>
                </a>
              ) : (
                // Product Inquiry Button (if no purchase_url)
                <Link to="/contact" className="flex-1">
                  <Button size="lg" variant="secondary" className="w-full">
                    <ShoppingCart className="w-5 h-5" />
                    Product Inquiry
                  </Button>
                </Link>
              )}
            </div>

            {/* Features */}
            {features.length > 0 && (
              <Card className="p-6">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Features</h3>
                <ul className="space-y-3">
                  {features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Tech Stack */}
            {techStack.length > 0 && (
              <Card className="p-6">
                <h3 className="text-xl font-bold text-slate-900 mb-4">Tech Stack</h3>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg text-sm font-semibold"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}