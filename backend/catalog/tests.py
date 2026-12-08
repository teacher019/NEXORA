from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from catalog.models import Category, Product


class CatalogAPISecurityTests(APITestCase):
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
            sku="NXR-ELEC-001",
            description_en="Premium wireless headphones",
            price="1850.00",
            compare_at_price="2500.00",
            stock_quantity=25,
            is_active=True,
        )

        self.staff_user = User.objects.create_user(
            email="catalog-test-admin@example.com",
            password="Test-Only-Password-123!",
            is_staff=True,
        )

    def create_product_payload(self, **overrides):
        payload = {
            "category": self.category.id,
            "name_bn": "নতুন পণ্য",
            "name_en": "New Product",
            "slug": "new-product",
            "sku": "NXR-TEST-002",
            "price": "500.00",
            "stock_quantity": 10,
            "is_active": True,
        }
        payload.update(overrides)
        return payload

    def post_as_staff(self, payload):
        self.client.force_authenticate(user=self.staff_user)
        return self.client.post(
            "/api/products/",
            payload,
            format="json",
        )

    # Security tests

    def test_anonymous_user_can_view_products(self):
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["sku"],
            "NXR-ELEC-001",
        )

    def test_anonymous_user_cannot_create_product(self):
        response = self.client.post(
            "/api/products/",
            self.create_product_payload(),
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )
        self.assertEqual(Product.objects.count(), 1)

    def test_anonymous_user_cannot_update_product(self):
        response = self.client.patch(
            f"/api/products/{self.product.id}/",
            {"price": "100.00"},
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )
        self.product.refresh_from_db()
        self.assertEqual(str(self.product.price), "1850.00")

    def test_anonymous_user_cannot_delete_product(self):
        response = self.client.delete(
            f"/api/products/{self.product.id}/",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )
        self.assertTrue(
            Product.objects.filter(id=self.product.id).exists()
        )

    def test_staff_user_can_create_product(self):
        response = self.post_as_staff(
            self.create_product_payload(
                name_en="Smart Watch",
                name_bn="স্মার্ট ওয়াচ",
                slug="smart-watch",
                sku="NXR-TEST-003",
                price="3200.00",
                stock_quantity=15,
            )
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Product.objects.filter(sku="NXR-TEST-003").exists()
        )

    # Product validation tests

    def test_negative_price_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(price="-100.00")
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_zero_price_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(price="0.00")
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_compare_at_price_equal_to_price_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(
                price="500.00",
                compare_at_price="500.00",
            )
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_compare_at_price_lower_than_price_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(
                price="500.00",
                compare_at_price="400.00",
            )
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_negative_stock_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(stock_quantity=-5)
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_inactive_category_is_rejected(self):
        inactive_category = Category.objects.create(
            name_bn="বন্ধ বিভাগ",
            name_en="Inactive Category",
            slug="inactive-category",
            is_active=False,
        )

        response = self.post_as_staff(
            self.create_product_payload(
                category=inactive_category.id,
            )
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_duplicate_sku_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(sku="NXR-ELEC-001")
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_duplicate_slug_is_rejected(self):
        response = self.post_as_staff(
            self.create_product_payload(slug="wireless-headphones")
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_valid_product_data_is_accepted(self):
        response = self.post_as_staff(
            self.create_product_payload(
                price="750.00",
                compare_at_price="1000.00",
                stock_quantity=5,
            )
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
    
        self.assertTrue(
            Product.objects.filter(sku="NXR-TEST-002").exists()
        )
    def test_staff_user_can_update_product(self):
        self.client.force_authenticate(user=self.staff_user)

        response = self.client.patch(
            f"/api/products/{self.product.id}/",
            {
                "price": "1500.00",
                "stock_quantity": 40,
                "name_en": "Updated Wireless Headphones",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.product.refresh_from_db()

        self.assertEqual(str(self.product.price), "1500.00")
        self.assertEqual(self.product.stock_quantity, 40)
        self.assertEqual(
            self.product.name_en,
            "Updated Wireless Headphones",
        )

    def test_staff_user_can_delete_product(self):
        self.client.force_authenticate(user=self.staff_user)

        response = self.client.delete(
            f"/api/products/{self.product.id}/",
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(
            Product.objects.filter(id=self.product.id).exists()
        )

    def test_deleted_product_is_not_visible_in_public_api(self):
        self.client.force_authenticate(user=self.staff_user)

        delete_response = self.client.delete(
            f"/api/products/{self.product.id}/",
        )

        self.assertEqual(
            delete_response.status_code,
            status.HTTP_204_NO_CONTENT,
        )

        self.client.force_authenticate(user=None)

        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 0)
class CategoryAPITests(APITestCase):
    def setUp(self):
        self.category = Category.objects.create(
            name_bn="ইলেকট্রনিক্স",
            name_en="Electronics",
            slug="electronics",
            is_active=True,
        )

        self.inactive_category = Category.objects.create(
            name_bn="বন্ধ বিভাগ",
            name_en="Inactive Category",
            slug="inactive-category",
            is_active=False,
        )

        self.staff_user = User.objects.create_user(
            email="category-test-admin@example.com",
            password="Test-Only-Password-123!",
            is_staff=True,
        )

    def category_payload(self, **overrides):
        payload = {
            "name_bn": "ফ্যাশন",
            "name_en": "Fashion",
            "slug": "fashion",
            "description_bn": "ফ্যাশন পণ্য",
            "description_en": "Fashion products",
            "is_active": True,
        }
        payload.update(overrides)
        return payload

    def authenticate_staff(self):
        self.client.force_authenticate(user=self.staff_user)

    # Public access tests

    def test_public_user_can_view_active_categories(self):
        response = self.client.get("/api/categories/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["slug"],
            "electronics",
        )

    def test_inactive_category_is_hidden_from_public_api(self):
        response = self.client.get("/api/categories/")

        slugs = [
            category["slug"]
            for category in response.data["results"]
        ]

        self.assertNotIn("inactive-category", slugs)

    # Anonymous write access tests

    def test_anonymous_user_cannot_create_category(self):
        response = self.client.post(
            "/api/categories/",
            self.category_payload(),
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

        self.assertEqual(Category.objects.count(), 2)

    def test_anonymous_user_cannot_update_category(self):
        response = self.client.patch(
            f"/api/categories/{self.category.id}/",
            {"name_en": "Updated Electronics"},
            format="json",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

        self.category.refresh_from_db()
        self.assertEqual(self.category.name_en, "Electronics")

    def test_anonymous_user_cannot_delete_category(self):
        response = self.client.delete(
            f"/api/categories/{self.category.id}/",
        )

        self.assertIn(
            response.status_code,
            [
                status.HTTP_401_UNAUTHORIZED,
                status.HTTP_403_FORBIDDEN,
            ],
        )

        self.assertTrue(
            Category.objects.filter(id=self.category.id).exists()
        )

    # Staff CRUD tests

    def test_staff_user_can_create_category(self):
        self.authenticate_staff()

        response = self.client.post(
            "/api/categories/",
            self.category_payload(),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            Category.objects.filter(slug="fashion").exists()
        )

    def test_staff_user_can_update_category(self):
        self.authenticate_staff()

        response = self.client.patch(
            f"/api/categories/{self.category.id}/",
            {
                "name_en": "Updated Electronics",
                "name_bn": "আপডেট করা ইলেকট্রনিক্স",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.category.refresh_from_db()

        self.assertEqual(self.category.name_en, "Updated Electronics")
        self.assertEqual(
            self.category.name_bn,
            "আপডেট করা ইলেকট্রনিক্স",
        )

    def test_staff_user_can_delete_category(self):
        self.authenticate_staff()

        response = self.client.delete(
            f"/api/categories/{self.category.id}/",
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(
            Category.objects.filter(id=self.category.id).exists()
        )

    # Validation tests

    def test_duplicate_category_slug_is_rejected(self):
        self.authenticate_staff()

        response = self.client.post(
            "/api/categories/",
            self.category_payload(slug="electronics"),
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
    def test_empty_bengali_category_name_is_rejected(self):
        self.authenticate_staff()

        response = self.client.post(
            "/api/categories/",
            self.category_payload(name_bn=""),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
    def test_empty_english_category_name_is_rejected(self):
        self.authenticate_staff()

        response = self.client.post(
            "/api/categories/",
            self.category_payload(name_en=""),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_whitespace_only_category_name_is_rejected(self):
        self.authenticate_staff()

        response = self.client.post(
            "/api/categories/",
            self.category_payload(name_en="   "),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    def test_invalid_category_slug_is_rejected(self):
        self.authenticate_staff()

        response = self.client.post(
            "/api/categories/",
            self.category_payload(slug="invalid slug!"),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )