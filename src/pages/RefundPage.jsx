import React from 'react'
import { Card } from '../components/ui/Card'

export const RefundPage = () => {
  return (
    <div className="min-h-screen py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-5xl font-black text-slate-900 mb-8">
          Refund <span className="text-gradient">Policy</span>
        </h1>

        <Card className="p-8 space-y-6">
          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">1. 30-Day Money Back Guarantee</h2>
            <p className="text-slate-600 leading-relaxed">
              We stand behind the quality of our products. If you're not completely satisfied with your purchase, 
              you can request a full refund within 30 days of purchase.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">2. Eligibility for Refunds</h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              To be eligible for a refund, you must meet the following criteria:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 ml-4">
              <li>Request must be made within 30 days of purchase</li>
              <li>Product must not have been significantly modified</li>
              <li>You must provide a valid reason for the refund request</li>
              <li>All downloaded files and documentation must be deleted</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">3. Non-Refundable Items</h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              The following items are not eligible for refunds:
            </p>
            <ul className="list-disc list-inside text-slate-600 space-y-2 ml-4">
              <li>Custom development work or modifications</li>
              <li>Products purchased more than 30 days ago</li>
              <li>Products that have been resold or redistributed</li>
              <li>Digital products that have been extensively used or deployed</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">4. Refund Process</h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              To request a refund, please follow these steps:
            </p>
            <ol className="list-decimal list-inside text-slate-600 space-y-2 ml-4">
              <li>Contact us at anupbaral.new@gmail.com with your order details</li>
              <li>Provide a brief explanation of why you're requesting a refund</li>
              <li>Wait for our team to review your request (usually within 24-48 hours)</li>
              <li>If approved, your refund will be processed within 5-7 business days</li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">5. Refund Method</h2>
            <p className="text-slate-600 leading-relaxed">
              Refunds will be issued to the original payment method used for the purchase. 
              Please allow 5-10 business days for the refund to appear in your account, 
              depending on your payment provider.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">6. Exchanges</h2>
            <p className="text-slate-600 leading-relaxed">
              We currently do not offer direct exchanges. If you would like a different product, 
              please request a refund for your current purchase and make a new purchase for the desired product.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">7. Questions</h2>
            <p className="text-slate-600 leading-relaxed">
              If you have any questions about our refund policy, please don't hesitate to contact us at anupbaral.new@gmail.com
            </p>
          </section>

          <div className="pt-6 border-t border-slate-200">
            <p className="text-sm text-slate-500">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </Card>
      </div>
    </div>
  )
}