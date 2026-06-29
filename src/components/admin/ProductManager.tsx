'use client'

import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Image from 'next/image'
import { ShoppingBag, Edit, Trash2, Upload, Loader2, RefreshCw, X } from 'lucide-react'
import type { Product } from '@/types'
import { createProduct, updateProduct, deleteProduct } from '@/actions/products'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const productFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  price: z.number({ message: 'Price is required' })
    .refine((val) => !isNaN(val), { message: 'Price is required' })
    .pipe(z.number().min(0.01, 'Price must be greater than 0')),
  stock: z.number({ message: 'Stock is required' })
    .refine((val) => !isNaN(val), { message: 'Stock is required' })
    .pipe(z.number().int().min(0, 'Stock cannot be negative')),
  image_url: z.string().min(1, 'Please upload a product image'),
})

type ProductFormValues = z.infer<typeof productFormSchema>

interface ProductManagerProps {
  initialProducts: Product[]
}

export default function ProductManager({ initialProducts }: ProductManagerProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      stock: 0,
      image_url: '',
    },
  })

  // Handle local file selection and trigger local object url preview
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
      // Temporarily write placeholder to bypass validation until upload
      setValue('image_url', 'pending-upload')
    }
  }

  const cancelEdit = () => {
    setEditingProduct(null)
    setImageFile(null)
    setImagePreview(null)
    reset({
      name: '',
      description: '',
      price: 0,
      stock: 0,
      image_url: '',
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const startEdit = (product: Product) => {
    setEditingProduct(product)
    setImagePreview(product.image_url)
    setImageFile(null)
    reset({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      image_url: product.image_url,
    })
  }

  const onSubmit = async (values: ProductFormValues) => {
    setIsSubmitting(true)
    let imageUrl = values.image_url

    try {
      // 1. Upload new image if file exists
      if (imageFile) {
        setIsUploading(true)
        const supabase = createClient()
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
        
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile, {
            cacheControl: '3600',
            upsert: false
          })
          
        if (uploadError) {
          throw new Error(`Upload error: ${uploadError.message}`)
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName)
          
        imageUrl = publicUrl
        setIsUploading(false)
      }

      const payload = {
        name: values.name,
        description: values.description,
        price: values.price,
        stock: values.stock,
        image_url: imageUrl,
      }

      if (editingProduct) {
        // 2. Perform Update Action
        const updated = await updateProduct(editingProduct.id, payload)
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        toast.success(`Successfully updated product: ${updated.name}`)
      } else {
        // 3. Perform Create Action
        const created = await createProduct(payload)
        setProducts((prev) => [created, ...prev])
        toast.success(`Successfully added product: ${created.name}`)
      }

      cancelEdit()
    } catch (err: any) {
      toast.error(err.message || 'Operation failed')
      console.error(err)
    } finally {
      setIsSubmitting(false)
      setIsUploading(false)
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return

    try {
      await deleteProduct(id)
      setProducts((prev) => prev.filter((p) => p.id !== id))
      toast.success(`Product deleted: ${name}`)
      if (editingProduct?.id === id) cancelEdit()
    } catch (err: any) {
      toast.error(err.message || 'Deletion failed')
      console.error(err)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Product Form Panel (Takes 5 columns) */}
      <div className="lg:col-span-5 bg-zinc-900 border border-white/5 p-6 rounded-3xl shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
          <h3 className="text-white font-bold text-sm flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#25F4EE]" />
            <span>{editingProduct ? 'Edit Retail Product' : 'Add New Product'}</span>
          </h3>
          {editingProduct && (
            <button
              onClick={cancelEdit}
              className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
              aria-label="Cancel editing product"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Product Name</Label>
            <Input
              id="name"
              placeholder="e.g. Vintage Denim Jacket"
              {...register('name')}
              className="bg-zinc-950 border-white/5 text-white rounded-xl focus:border-[#25F4EE] transition-all text-xs py-2"
            />
            {errors.name && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Description</Label>
            <Textarea
              id="description"
              placeholder="Provide retail specifications..."
              {...register('description')}
              rows={3}
              className="bg-zinc-950 border-white/5 text-white rounded-xl focus:border-[#25F4EE] transition-all text-xs py-2"
            />
            {errors.description && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.description.message}</p>}
          </div>

          {/* Price & Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="price" className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Price ($)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="49.99"
                {...register('price', { valueAsNumber: true })}
                className="bg-zinc-950 border-white/5 text-white rounded-xl focus:border-[#25F4EE] transition-all text-xs py-2 font-mono"
              />
              {errors.price && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.price.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="stock" className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Stock Count</Label>
              <Input
                id="stock"
                type="number"
                placeholder="25"
                {...register('stock', { valueAsNumber: true })}
                className="bg-zinc-950 border-white/5 text-white rounded-xl focus:border-[#25F4EE] transition-all text-xs py-2 font-mono"
              />
              {errors.stock && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.stock.message}</p>}
            </div>
          </div>

          {/* Image Upload Area with Preview */}
          <div className="space-y-2">
            <Label className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Product Image File</Label>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            {imagePreview ? (
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 group flex items-center justify-center">
                {/* Standard img is correct for local Object URLs */}
                <img src={imagePreview} alt="Local Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null)
                    setImageFile(null)
                    setValue('image_url', '')
                    if (fileInputRef.current) fileInputRef.current.value = ''
                  }}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 border border-white/10 text-white hover:bg-black/95 active:scale-95 transition-all cursor-pointer"
                  aria-label="Remove uploaded image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-video border border-dashed border-white/10 rounded-2xl bg-zinc-950 hover:bg-zinc-900/50 hover:border-[#25F4EE]/40 transition-all flex flex-col items-center justify-center text-zinc-500 hover:text-zinc-300 gap-2 cursor-pointer"
                aria-label="Select product image file"
              >
                <div className="p-3 rounded-full bg-zinc-900 border border-white/5">
                  <Upload className="w-5 h-5 text-zinc-400" />
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider">Upload JPEG/PNG Image</span>
              </button>
            )}
            {errors.image_url && <p className="text-[#FE2C55] text-[10px] font-semibold">{errors.image_url.message}</p>}
          </div>

          {/* Submit Actions */}
          <div className="flex gap-2 mt-4">
            {editingProduct && (
              <button
                type="button"
                onClick={cancelEdit}
                className="px-4 py-2.5 rounded-xl border border-white/5 bg-zinc-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#25F4EE] hover:bg-[#1fd3cd] active:scale-95 text-black font-black text-xs transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-[#25F4EE]/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isUploading ? 'Uploading Image...' : 'Saving...'}</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>{editingProduct ? 'Update Product' : 'Create Product'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Products Table (Takes 7 columns) */}
      <div className="lg:col-span-7 bg-zinc-900 border border-white/5 rounded-3xl p-6 shadow-lg overflow-hidden">
        <h3 className="text-white font-bold text-sm pb-4 border-b border-white/5 mb-4">
          Existing Catalog ({products.length})
        </h3>

        {products.length > 0 ? (
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto scrollbar-thin">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-zinc-500 font-mono uppercase text-[9px]">
                  <th className="py-3 px-2">Info</th>
                  <th className="py-3 px-2">Stock</th>
                  <th className="py-3 px-2 text-right">Price</th>
                  <th className="py-3 px-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-white/2 transition-colors">
                    <td className="py-3 px-2 flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded overflow-hidden bg-zinc-950 border border-white/10 flex-shrink-0">
                        <Image
                          src={product.image_url}
                          alt={product.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-white font-bold truncate max-w-[150px]">{product.name}</p>
                        <p className="text-zinc-500 text-[10px] truncate max-w-[150px]">{product.description || 'No description.'}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`font-mono font-bold ${product.stock < 5 ? 'text-[#FE2C55] font-black animate-pulse' : 'text-white'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-mono font-bold text-[#25F4EE]">
                      ${product.price}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => startEdit(product)}
                          className="p-1.5 rounded-lg border border-white/5 text-zinc-400 hover:text-[#25F4EE] hover:bg-[#25F4EE]/10 active:scale-95 transition-all cursor-pointer"
                          title="Edit product info"
                          aria-label={`Edit ${product.name} specifications`}
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          className="p-1.5 rounded-lg border border-white/5 text-zinc-400 hover:text-[#FE2C55] hover:bg-[#FE2C55]/10 active:scale-95 transition-all cursor-pointer"
                          title="Delete product"
                          aria-label={`Delete ${product.name} from database`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-zinc-500 text-xs">
            No products in the catalog. Add one using the form on the left!
          </div>
        )}
      </div>
    </div>
  )
}
