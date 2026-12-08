from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase


User = get_user_model()


class AuthenticationAPITests(APITestCase):
    register_url = "/api/accounts/register/"
    login_url = "/api/accounts/login/"
    profile_url = "/api/accounts/profile/"
    refresh_url = "/api/accounts/token/refresh/"

    def create_registration_payload(self, **overrides):
        payload = {
            "email": "newcustomer@example.com",
            "first_name": "New",
            "last_name": "Customer",
            "password": "Strong-Test-Password-123!",
            "password2": "Strong-Test-Password-123!",
        }
        payload.update(overrides)
        return payload

    # Registration tests

    def test_customer_can_register(self):
        response = self.client.post(
            self.register_url,
            self.create_registration_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )
        self.assertEqual(User.objects.count(), 1)

        user = User.objects.get()

        self.assertEqual(
            user.email,
            "newcustomer@example.com",
        )
        self.assertTrue(user.check_password("Strong-Test-Password-123!"))
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

        self.assertNotIn("password", response.data)
        self.assertNotIn("password2", response.data)

    def test_duplicate_email_is_rejected(self):
        User.objects.create_user(
            email="newcustomer@example.com",
            password="Existing-Password-123!",
        )

        response = self.client.post(
            self.register_url,
            self.create_registration_payload(),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(User.objects.count(), 1)

    def test_password_mismatch_is_rejected(self):
        response = self.client.post(
            self.register_url,
            self.create_registration_payload(
                password2="Different-Password-123!",
            ),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(User.objects.count(), 0)

    def test_short_password_is_rejected(self):
        response = self.client.post(
            self.register_url,
            self.create_registration_payload(
                password="short",
                password2="short",
            ),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(User.objects.count(), 0)

    def test_registration_without_email_is_rejected(self):
        payload = self.create_registration_payload()
        payload.pop("email")

        response = self.client.post(
            self.register_url,
            payload,
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertEqual(User.objects.count(), 0)

    def test_customer_cannot_register_as_admin(self):
        response = self.client.post(
            self.register_url,
            self.create_registration_payload(
                is_staff=True,
                is_superuser=True,
            ),
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        user = User.objects.get()

        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    # Login tests

    def test_customer_can_login(self):
        User.objects.create_user(
            email="customer@example.com",
            password="Strong-Test-Password-123!",
        )

        response = self.client.post(
            self.login_url,
            {
                "email": "customer@example.com",
                "password": "Strong-Test-Password-123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_invalid_password_is_rejected(self):
        User.objects.create_user(
            email="customer@example.com",
            password="Strong-Test-Password-123!",
        )

        response = self.client.post(
            self.login_url,
            {
                "email": "customer@example.com",
                "password": "Wrong-Password-123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_unknown_email_is_rejected(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "unknown@example.com",
                "password": "Strong-Test-Password-123!",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    # Profile tests

    def test_anonymous_user_cannot_view_profile(self):
        response = self.client.get(self.profile_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_customer_can_view_profile(self):
        user = User.objects.create_user(
            email="customer@example.com",
            password="Strong-Test-Password-123!",
            first_name="Test",
            last_name="Customer",
        )

        self.client.force_authenticate(user=user)

        response = self.client.get(self.profile_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            response.data["email"],
            "customer@example.com",
        )
        self.assertEqual(response.data["first_name"], "Test")

    # Token refresh tests

    def test_refresh_token_returns_new_access_token(self):
        User.objects.create_user(
            email="customer@example.com",
            password="Strong-Test-Password-123!",
        )

        login_response = self.client.post(
            self.login_url,
            {
                "email": "customer@example.com",
                "password": "Strong-Test-Password-123!",
            },
            format="json",
        )

        refresh_response = self.client.post(
            self.refresh_url,
            {"refresh": login_response.data["refresh"]},
            format="json",
        )

        self.assertEqual(
            refresh_response.status_code,
            status.HTTP_200_OK,
        )
        self.assertIn("access", refresh_response.data)
