
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from catalog.models import Product
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.filter(is_active=True),
    )

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product",
            "product_name",
            "sku",
            "unit_price",
            "quantity",
            "line_total",
        )
        read_only_fields = (
            "id",
            "product_name",
            "sku",
            "unit_price",
            "line_total",
        )

    quantity = serializers.IntegerField(min_value=1)


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "customer",
            "full_name",
            "phone",
            "email",
            "address",
            "city",
            "postal_code",
            "payment_method",
            "status",
            "subtotal",
            "total",
            "items",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "order_number",
            "customer",
            "status",
            "subtotal",
            "total",
            "created_at",
            "updated_at",
        )

    def validate_payment_method(self, value):
        if value != Order.PaymentMethod.COD:
            raise serializers.ValidationError(
                "Only Cash on Delivery is currently supported."
            )
        return value

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError(
                "An order must contain at least one product."
            )

        product_ids = [item["product"].id for item in items]

        if len(product_ids) != len(set(product_ids)):
            raise serializers.ValidationError(
                "A product cannot appear more than once in an order."
            )

        return items

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop("items")

        validated_data["subtotal"] = Decimal("0.00")
        validated_data["total"] = Decimal("0.00")

        order = Order.objects.create(**validated_data)
        subtotal = Decimal("0.00")

        for item_data in items_data:
            product = (
                Product.objects.select_for_update()
                .get(id=item_data["product"].id)
            )

            quantity = item_data["quantity"]

            if not product.is_active or not product.category.is_active:
                raise serializers.ValidationError(
                    "One or more products are unavailable."
                )

            if product.stock_quantity < quantity:
                raise serializers.ValidationError(
                    f"Insufficient stock for {product.name_en}."
                )

            unit_price = product.price
            line_total = unit_price * quantity

            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name_en,
                sku=product.sku,
                unit_price=unit_price,
                quantity=quantity,
                line_total=line_total,
            )

            product.stock_quantity -= quantity
            product.save(update_fields=["stock_quantity"])

            subtotal += line_total

        order.subtotal = subtotal
        order.total = subtotal
        order.save(update_fields=["subtotal", "total"])

        return order
class OrderStatusUpdateSerializer(serializers.ModelSerializer):
    status = serializers.ChoiceField(
        choices=Order.Status.choices,
        required=True,
    )

    class Meta:
        model = Order
        fields = ("status",)