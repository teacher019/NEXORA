// Convert backend category data into the frontend category format.
export function mapCategory(category) {
  return {
    id: category.id,
    name: category.name_en,
    nameBn: category.name_bn,
    nameEn: category.name_en,
    slug: category.slug,
  }
}

// Convert backend product data into the existing NEXORA frontend format.
export function mapProduct(product, categories = []) {
  const category = categories.find(
    (item) => item.id === product.category,
  )

  return {
    id: product.id,
    name: product.name_en,
    nameBn: product.name_bn,
    nameEn: product.name_en,
    category: category?.slug || String(product.category),
    categoryNameBn: category?.name_bn || '',
    categoryNameEn: category?.name_en || '',
    price: Number(product.price),
    originalPrice: Number(product.compare_at_price || 0),
    image: product.image || '',
    description: product.description_en || '',
    descriptionBn: product.description_bn || '',
    descriptionEn: product.description_en || '',
    stockQuantity: Number(product.stock_quantity || 0),
    isActive: product.is_active,
    isFeatured: product.is_featured,
    badge: null,
    rating: null,
    reviews: null,
    features: [],
    slug: product.slug,
    sku: product.sku,
  }
}
