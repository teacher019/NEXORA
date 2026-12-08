from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = (
        "product_name",
        "sku",
        "unit_price",
        "quantity",
        "line_total",
    )
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "full_name",
        "phone",
        "total",
        "payment_method",
        "status",
        "created_at",
    )

    search_fields = (
        "order_number",
        "full_name",
        "phone",
        "email",
    )

    list_filter = (
        "status",
        "payment_method",
        "created_at",
    )

    readonly_fields = (
        "order_number",
        "subtotal",
        "total",
        "created_at",
        "updated_at",
    )

    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        "product_name",
        "sku",
        "order",
        "unit_price",
        "quantity",
        "line_total",
    )

    search_fields = (
        "product_name",
        "sku",
        "order__order_number",
    )

    readonly_fields = (
        "order",
        "product",
        "product_name",
        "sku",
        "unit_price",
        "quantity",
        "line_total",
    )
