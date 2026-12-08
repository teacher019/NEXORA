from django.contrib import admin
from .models import Banner, Category, Product

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = (
        "name_en",
        "name_bn",
        "slug",
        "is_active",
        "created_at",
    )
    search_fields = ("name_en", "name_bn", "slug")
    list_filter = ("is_active",)
    prepopulated_fields = {"slug": ("name_en",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name_en",
        "name_bn",
        "sku",
        "category",
        "price",
        "stock_quantity",
        "is_active",
        "is_featured",
    )
    search_fields = (
        "name_en",
        "name_bn",
        "sku",
        "category__name_en",
    )
    list_filter = (
        "category",
        "is_active",
        "is_featured",
    )
    list_editable = (
        "price",
        "stock_quantity",
        "is_active",
        "is_featured",
    )
    prepopulated_fields = {"slug": ("name_en",)}
    readonly_fields = ("created_at", "updated_at")
@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = (
        "title_en",
        "title_bn",
        "is_active",
        "display_order",
        "created_at",
    )
    search_fields = ("title_en", "title_bn")
    list_filter = ("is_active",)
    list_editable = ("is_active", "display_order")
    readonly_fields = ("created_at", "updated_at")