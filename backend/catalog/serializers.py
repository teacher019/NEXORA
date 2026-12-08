from decimal import Decimal
from rest_framework import serializers
from .models import Banner, Category, Product
from rest_framework.validators import UniqueValidator


class CategorySerializer(serializers.ModelSerializer):
    name_bn = serializers.CharField(
        max_length=150,
        allow_blank=False,
        trim_whitespace=True,
    )

    name_en = serializers.CharField(
        max_length=150,
        allow_blank=False,
        trim_whitespace=True,
    )

    slug = serializers.SlugField(
        max_length=180,
        allow_blank=False,
        validators=[
            UniqueValidator(
                queryset=Category.objects.all(),
                message="A category with this slug already exists.",
            )
        ],
    )

    class Meta:
        model = Category
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_name_bn(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Bengali category name cannot be empty."
            )
        return value

    def validate_name_en(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "English category name cannot be empty."
            )
        return value

    def validate_slug(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Category slug cannot be empty."
            )
        return value


class ProductSerializer(serializers.ModelSerializer):
    price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
    )

    compare_at_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal("0.01"),
        required=False,
        allow_null=True,
    )

    stock_quantity = serializers.IntegerField(
        min_value=0,
    )

    class Meta:
        model = Product
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_category(self, category):
        if not category.is_active:
            raise serializers.ValidationError(
                "Products cannot be assigned to an inactive category."
            )
        return category

    def validate(self, attrs):
        price = attrs.get(
            "price",
            getattr(self.instance, "price", None),
        )

        compare_at_price = attrs.get(
            "compare_at_price",
            getattr(self.instance, "compare_at_price", None),
        )

        if (
            compare_at_price is not None
            and price is not None
            and compare_at_price <= price
        ):
            raise serializers.ValidationError(
                {
                    "compare_at_price": (
                        "Compare-at price must be greater than the product price."
                    )
                }
            )

        return attrs
class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = "__all__"
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_title_bn(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "Bengali banner title cannot be empty."
            )
        return value

    def validate_title_en(self, value):
        if not value.strip():
            raise serializers.ValidationError(
                "English banner title cannot be empty."
            )
        return value