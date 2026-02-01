import React, { useState, useEffect } from 'react'
import { ChatInbox } from '../components/admin/ChatInbox'
import { Package, MessageSquare, Settings, BarChart3, Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { ProductForm } from '../components/admin/ProductForm'
import { SettingsForm } from '../components/admin/SettingsForm'
import { MessagesList } from '../components/admin/MessagesList'
import { getAllProducts, getAllMessages, getPortfolioSettings } from '../services/supabase'

export const AdminDashboard = () => {
  const { isAdmin } = useAuth()
  const [activeTab, setActiveTab] = useState('overview')
  const [products, setProducts] = useState([])
  const [messages, setMessages] = useState([])
  const [settings, setSettings] = useState(null)
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    if (isAdmin) {
      fetchData()
    }
  }, [isAdmin])

  const fetchData = async () => {
    const [productsRes, messagesRes, settingsRes] = await Promise.all([
      getAllProducts(),
      getAllMessages(),
      getPortfolioSettings()
    ])
    
    setProducts(productsRes.data || [])
    setMessages(messagesRes.data || [])
    setSettings(settingsRes.data)
  }

  if (!isAdmin) {
    return <Navigate to="/" />
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'chat', label: 'Live Chat', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings }
  ]

  const unreadMessages = messages.filter(m => !m.is_read).length

  return (
    <div className="min-h-screen py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-slate-900 mb-2">
            Admin <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-slate-600">Manage your portfolio content</p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-4">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
              {tab.id === 'messages' && unreadMessages > 0 && (
                <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                  {unreadMessages}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-black text-gradient">{products.length}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Total Products</h3>
                <p className="text-sm text-slate-600">Active in portfolio</p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-black text-gradient">{messages.length}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Total Messages</h3>
                <p className="text-sm text-slate-600">{unreadMessages} unread</p>
              </Card>

              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-3xl font-black text-gradient">
                    {products.filter(p => p.is_featured).length}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">Featured</h3>
                <p className="text-sm text-slate-600">Highlighted products</p>
              </Card>
            </div>
          )}

          

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Manage Products</h2>
                <Button onClick={() => { setEditingProduct(null); setShowProductForm(true); }}>
                  <Plus className="w-5 h-5" />
                  Add Product
                </Button>
              </div>

              {showProductForm ? (
                <Card className="p-6">
                  <ProductForm
                    product={editingProduct}
                    onSuccess={() => {
                      setShowProductForm(false)
                      setEditingProduct(null)
                      fetchData()
                    }}
                    onCancel={() => {
                      setShowProductForm(false)
                      setEditingProduct(null)
                    }}
                  />
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {products.map(product => (
                    <Card key={product.id} className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-slate-900 text-lg mb-1">{product.title}</h3>
                          <p className="text-sm text-slate-600">${product.price}</p>
                        </div>
                        {product.is_featured && (
                          <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded">
                            Featured
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                        {product.short_description || product.description}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { setEditingProduct(product); setShowProductForm(true); }}
                        className="w-full"
                      >
                        Edit Product
                      </Button>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === 'messages' && (
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Messages</h2>
              <MessagesList messages={messages} onUpdate={fetchData} />
            </div>
          )}
          {/* Chat Tab - ADD THIS */}
{activeTab === 'chat' && (
  <div>
    <h2 className="text-2xl font-bold text-slate-900 mb-6">Live Chat</h2>
    <ChatInbox />
  </div>
)}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Portfolio Settings</h2>
              <Card className="p-6">
                <SettingsForm settings={settings} onSuccess={fetchData} />
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}