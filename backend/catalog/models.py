from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    name_bn = models.CharField(max_length=150)
    name_en = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True)
    description_bn = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    image = models.ImageField(
        upload_to="categories/",
        blank=True,
        null=True,
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name_en"]
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name_en

class Banner(models.Model):
    title_bn = models.CharField(max_length=200)
    title_en = models.CharField(max_length=200)

    description_bn = models.TextField(blank=True)
    description_en = models.TextField(blank=True)

    image = models.ImageField(
        upload_to="banners/",
    )

    button_text_bn = models.CharField(
        max_length=100,
        blank=True,
    )
    button_text_en = models.CharField(
        max_length=100,
        blank=True,
    )

    link_url = models.CharField(
        max_length=500,
        blank=True,
    )

    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        verbose_name = "Banner"
        verbose_name_plural = "Banners"

    def __str__(self):
        return self.title_en

class Product(models.Model):
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
    )
    name_bn = models.CharField(max_length=200)
    name_en = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    sku = models.CharField(max_length=100, unique=True)
    description_bn = models.TextField(blank=True)
    description_en = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True,
    )
    image = models.ImageField(
        upload_to="products/",
        blank=True,
        null=True,
    )
    stock_quantity = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name_en
