from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import Order
from .serializers import (
    OrderSerializer,
    OrderStatusUpdateSerializer,
)


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    http_method_names = [
        "get",
        "post",
        "patch",
        "head",
        "options",
    ]

    def get_permissions(self):
        if self.action == "create":
            return [AllowAny()]

        if self.action == "partial_update":
            return [IsAdminUser()]

        if self.action in ["list", "retrieve"]:
            return [AllowAny()]

        return [IsAdminUser()]

    def get_serializer_class(self):
        if self.action == "partial_update":
            return OrderStatusUpdateSerializer

        return OrderSerializer

    def get_queryset(self):
        queryset = Order.objects.prefetch_related(
            "items",
            "items__product",
        )

        user = self.request.user

        if user.is_authenticated and user.is_staff:
            return queryset

        if user.is_authenticated:
            return queryset.filter(customer=user)

        return queryset.none()

    def perform_create(self, serializer):
        user = self.request.user

        if user.is_authenticated:
            serializer.save(customer=user)
        else:
            serializer.save()
