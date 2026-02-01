import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

export const ProductCard = ({ product }) => {
  return (
    <Card className="overflow-hidden group hover:shadow-xl transition-all duration-300">
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-slate-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-slate-400 text-4xl">📦</span>
          </div>
        )}
        {product.is_featured && (
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full">
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-cyan-600 transition-colors">
          {product.title}
        </h3>
        
        <p className="text-slate-600 text-sm mb-4 line-clamp-2">
          {product.short_description || product.description}
        </p>

        {/* Price */}
        <div className="flex items-center gap-3 mb-4">
          {product.original_price && (
            <span className="text-slate-400 line-through text-sm">
              ${product.original_price}
            </span>
          )}
          <span className="text-2xl font-black text-gradient">
            ${product.price}
          </span>
        </div>

        {/* Button */}
        <Link to={`/products/${product.slug}`}>
          <Button variant="outline" className="w-full group">
            View Details
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </div>
    </Card>
  )
}