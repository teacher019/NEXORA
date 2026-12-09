from rest_framework import viewsets
from rest_framework.permissions import (
    AllowAny,
    IsAdminUser,
    IsAuthenticated,
)
from rest_framework.decorators import action
from rest_framework.response import Response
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

        if self.action == "by_number":
            return [IsAuthenticated()]

        if self.action in ["list", "retrieve"]:
            return [
                IsAdminUser()
                if self.request.user.is_staff
                else IsAuthenticated()
            ]

        if self.action == "partial_update":
            return [IsAdminUser()]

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
    @action(
        detail=False,
        methods=["get"],
        url_path=r"by-number/(?P<order_number>[^/.]+)",
        permission_classes=[IsAuthenticated],
    )
    def by_number(self, request, order_number=None):
        order = self.get_queryset().filter(
            order_number=order_number
        ).first()

        if order is None:
            from rest_framework.exceptions import NotFound
            raise NotFound("Order not found.")

        serializer = self.get_serializer(order)
        return Response(serializer.data)