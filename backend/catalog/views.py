from rest_framework import viewsets

from .models import Banner, Category, Product
from .permissions import IsAdminOrReadOnly
from .serializers import (
    BannerSerializer,
    CategorySerializer,
    ProductSerializer,
)


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ["name_bn", "name_en", "slug"]
    ordering_fields = ["name_bn", "name_en", "created_at"]
    ordering = ["name_en"]

    def get_queryset(self):
        queryset = Category.objects.all()

        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return queryset.filter(is_active=True)

        return queryset


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    filterset_fields = [
        "category",
        "category__slug",
        "is_featured",
        "is_active",
    ]
    search_fields = [
        "name_bn",
        "name_en",
        "sku",
        "description_bn",
        "description_en",
        "category__name_bn",
        "category__name_en",
    ]
    ordering_fields = [
        "price",
        "created_at",
        "name_en",
        "stock_quantity",
    ]
    ordering = ["-created_at"]

    
    def get_queryset(self):
        queryset = Product.objects.select_related("category")

        # Staff admins can view all products, including inactive ones.
        if self.request.user.is_authenticated and self.request.user.is_staff:
            return queryset

        # Public users can only view active products
        # under active categories.
        return queryset.filter(
            is_active=True,
            category__is_active=True,
        )
class BannerViewSet(viewsets.ModelViewSet):
    serializer_class = BannerSerializer
    permission_classes = [IsAdminOrReadOnly]
    ordering_fields = ["display_order", "created_at"]
    ordering = ["display_order", "-created_at"]

    def get_queryset(self):
        queryset = Banner.objects.all()

        # Staff admins can view all banners,
        # including inactive banners.
        if (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            return queryset

        # Public customers can only view active banners.
        return queryset.filter(is_active=True)