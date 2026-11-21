'use client'

import { Button } from '@/components/ui/button'
import RocketButton from '@/components/ui/RocketButton'
import StoreHours from '@/components/ui/StoreHours'
import { useContactForm } from './hooks/useContactForm'

export default function ContactForm() {
  const { formData, isSubmitting, product, clearProduct, handleFormChange, handleFormFocus, handleFormSubmit } = useContactForm()

  return (
    // scroll-mt: a link to #contact (the header's mail button, a card's "Request pricing")
    // leaves the heading clear of the fixed header
    <section id="contact" className="py-20 bg-slate-900 text-white md:scroll-mt-20">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl font-black text-center text-white mb-16 tracking-tight">
          CONTACT US
        </h2>

        <div className="grid md:grid-cols-2 gap-16 max-w-5xl mx-auto">
          <div>
            <StoreHours className="mt-12" />
          </div>

          <div>
            <form className="space-y-6" onSubmit={handleFormSubmit} onFocus={handleFormFocus}>
              {/* The product a card's "Request pricing" asked about */}
              {product && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-zinc-200">
                  <p className="flex-1">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-red-300">Pricing request</span>
                    {product}
                  </p>
                  <button
                    type="button"
                    onClick={clearProduct}
                    className="shrink-0 rounded px-2 py-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                    aria-label="Not this product: send a plain message"
                  >
                    &times;
                  </button>
                </div>
              )}
              <div>
                <input
                  type="text"
                  name="name"
                  placeholder="NAME"
                  value={formData.name}
                  onChange={handleFormChange}
                  className="w-full px-6 py-4 bg-slate-800 border-4 border-slate-700 text-white placeholder-zinc-400 font-bold focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <input
                  type="text"
                  name="email"
                  placeholder="EMAIL / PHONE *"
                  required
                  autoComplete="off"
                  value={formData.email}
                  onChange={handleFormChange}
                  className="w-full px-6 py-4 bg-slate-800 border-4 border-slate-700 text-white placeholder-zinc-400 font-bold focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <textarea
                  name="message"
                  placeholder="TELL US WHAT YOU NEED"
                  rows={product ? 3 : 1}
                  value={formData.message}
                  onChange={handleFormChange}
                  className="w-full px-6 py-4 bg-slate-800 border-4 border-slate-700 text-white placeholder-zinc-400 font-bold focus:outline-none focus:border-red-500 resize-none"
                />
              </div>
              <div className="flex gap-4">
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="flex-1 bg-red-600 hover:bg-red-700 py-4 font-black text-lg tracking-widest border-4 border-red-600 disabled:opacity-50"
                >
                  {isSubmitting ? "SENDING..." : "SEND A MESSAGE"}
                </Button>
                <RocketButton />
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}