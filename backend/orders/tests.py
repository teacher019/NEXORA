from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from catalog.models import Category, Product
from orders.models import Order, OrderItem
from decimal import Decimal


class OrderAPITests(APITestCase):
    def setUp(self):
        self.category = Category.objects.create(
            name_bn="ইলেকট্রনিক্স",
            name_en="Electronics",
            slug="electronics",
            is_active=True,
        )

        self.product = Product.objects.create(
            category=self.category,
            name_bn="ওয়্যারলেস হেডফোন",
            name_en="Wireless Headphones",
            slug="wireless-headphones",
            sku="NXR-ORDER-001",
            price="1850.00",
            compare_at_price="2500.00",
            stock_quantity=25,
            is_active=True,
        )

        self.customer = User.objects.create_user(
            email="customer@example.com",
            password="Test-Only-Password-123!",
        )

        self.other_customer = User.objects.create_user(
            email="other-customer@example.com",
            password="Test-Only-Password-123!",
        )

        self.staff_user = User.objects.create_user(
            email="order-admin@example.com",
            password="Test-Only-Password-123!",
            is_staff=True,
        )

        self.url = "/api/orders/"

    def create_order_payload(self, **overrides):
        payload = {
            "full_name": "Test Customer",
            "phone": "01700000000",
            "email": "customer@example.com",
            "address": "House 1, Road 2",
            "city": "Dhaka",
            "postal_code": "1207",
            "payment_method": "cod",
            "items": [
                {
                    "product": self.product.id,
                    "quantity": 2,
                }
            ],
        }
        payload.update(overrides)
        return payload

    def create_existing_order(self, customer):
        return Order.objects.create(
            customer=customer,
            full_name="Existing Customer",
            phone="01700000000",
            email="existing@example.com",
            address="House 10, Road 5",
            city="Dhaka",
            postal_code="1207",
            payment_method="cod",
            subtotal="100.00",
            total="100.00",
        )

    # Guest checkout tests

    def test_guest_can_create_order(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(OrderItem.objects.count(), 1)

        order = Order.objects.get()

        self.assertIsNone(order.customer)
        self.assertEqual(order.subtotal, 3700)
        self.assertEqual(order.total, 3700)
        self.assertEqual(order.status, Order.Status.PENDING)

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 23)

    def test_authenticated_customer_can_create_order(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            self.url,
            self.create_order_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(order.customer, self.customer)

    def test_order_uses_database_product_price(self):
        payload = self.create_order_payload(
            subtotal="1.00",
            total="1.00",
        )

        response = self.client.post(
            self.url,
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        order = Order.objects.get()

        self.assertEqual(order.subtotal, 3700)
        self.assertEqual(order.total, 3700)

    # Stock and transaction tests

    def test_insufficient_stock_rejects_order(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(
                items=[
                    {
                        "product": self.product.id,
                        "quantity": 100,
                    }
                ]
            ),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Order.objects.count(), 0)
        self.assertEqual(OrderItem.objects.count(), 0)

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 25)

    def test_stock_is_reduced_after_successful_order(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 23)

    def test_zero_quantity_is_rejected(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(
                items=[
                    {
                        "product": self.product.id,
                        "quantity": 0,
                    }
                ]
            ),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Order.objects.count(), 0)

    # Order validation tests

    def test_order_without_items_is_rejected(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(items=[]),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Order.objects.count(), 0)

    def test_duplicate_products_are_rejected(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(
                items=[
                    {
                        "product": self.product.id,
                        "quantity": 1,
                    },
                    {
                        "product": self.product.id,
                        "quantity": 2,
                    },
                ]
            ),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Order.objects.count(), 0)

    def test_unsupported_payment_method_is_rejected(self):
        response = self.client.post(
            self.url,
            self.create_order_payload(payment_method="card"),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Order.objects.count(), 0)

    def test_product_in_inactive_category_is_rejected(self):
        self.category.is_active = False
        self.category.save(update_fields=["is_active"])

        response = self.client.post(
            self.url,
            self.create_order_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(Order.objects.count(), 0)

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 25)

    # Order access and security tests

    def test_anonymous_user_cannot_view_orders(self):
        self.create_existing_order(self.customer)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(response.data["count"], 0)

    def test_customer_can_view_only_own_orders(self):
        own_order = self.create_existing_order(self.customer)
        self.create_existing_order(self.other_customer)

        self.client.force_authenticate(user=self.customer)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            own_order.id,
        )

    def test_customer_cannot_view_another_customers_order(self):
        other_order = self.create_existing_order(
            self.other_customer
        )

        self.client.force_authenticate(user=self.customer)

        response = self.client.get(
            f"{self.url}{other_order.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_staff_can_view_all_orders(self):
        self.create_existing_order(self.customer)
        self.create_existing_order(self.other_customer)

        self.client.force_authenticate(user=self.staff_user)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(response.data["count"], 2)

    def test_anonymous_user_cannot_update_order(self):
        order = self.create_existing_order(self.customer)

        response = self.client.patch(
            f"{self.url}{order.id}/",
            {"status": "delivered"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_anonymous_user_cannot_delete_order(self):
        order = self.create_existing_order(self.customer)

        response = self.client.delete(
            f"{self.url}{order.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertTrue(
            Order.objects.filter(id=order.id).exists()
        )
    
    def test_customer_cannot_update_order_status(self):
        order = self.create_existing_order(self.customer)

        self.client.force_authenticate(user=self.customer)

        response = self.client.patch(
            f"{self.url}{order.id}/",
            {"status": "delivered"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN,
        )

        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.PENDING)

    def test_staff_can_update_order_status(self):
        order = self.create_existing_order(self.customer)

        self.client.force_authenticate(user=self.staff_user)

        response = self.client.patch(
            f"{self.url}{order.id}/",
            {"status": "shipped"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        order.refresh_from_db()
        self.assertEqual(order.status, Order.Status.SHIPPED)

    def test_staff_cannot_change_order_total_through_status_update(self):
        order = self.create_existing_order(self.customer)
        original_total = Decimal("100.00")

        self.client.force_authenticate(user=self.staff_user)

        response = self.client.patch(
            f"{self.url}{order.id}/",
            {
                "status": "processing",
                "total": "1.00",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        order.refresh_from_db()

        self.assertEqual(
            order.status,
            Order.Status.PROCESSING,
        )
        self.assertEqual(order.total, original_total)
