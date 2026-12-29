from datetime import timedelta
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from django.db.models.functions import TruncDate, TruncMonth
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, SAFE_METHODS
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import HasRequiredPermission, IsAdminStaff
from .models import Coupon, Order, OrderItem, Product, Review
from .serializers import (
    CouponSerializer,
    CustomerSerializer,
    OrderSerializer,
    ProductSerializer,
    ReviewSerializer,
)

User = get_user_model()


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer
    required_permissions = {
        "POST": ["store.add_product"],
        "PUT": ["store.change_product"],
        "PATCH": ["store.change_product"],
        "DELETE": ["store.delete_product"],
    }

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]
        return [IsAdminStaff(), HasRequiredPermission()]


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.prefetch_related("items").all().order_by("-created_at")
    serializer_class = OrderSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [AllowAny()]
        return [IsAdminStaff()]


class CustomerViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminStaff]

    def get_queryset(self):
        return (
            User.objects.filter(is_staff=False)
            .annotate(
                order_count=Count("orders"),
                total_spent=Sum("orders__total_amount"),
            )
            .order_by("-date_joined")
        )

    @action(detail=True, methods=["post"], url_path="toggle-active")
    def toggle_active(self, request, pk=None):
        customer = self.get_object()
        customer.is_active = not customer.is_active
        customer.save(update_fields=["is_active"])
        return Response(
            {"id": customer.id, "is_active": customer.is_active},
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["get"], url_path="orders")
    def orders(self, request, pk=None):
        customer = self.get_object()
        qs = Order.objects.filter(customer=customer).prefetch_related("items").order_by("-created_at")
        return Response(OrderSerializer(qs, many=True).data)


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related("product").all().order_by("-created_at")
    serializer_class = ReviewSerializer
    permission_classes = [IsAdminStaff]


class CouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all().order_by("-created_at")
    serializer_class = CouponSerializer
    permission_classes = [IsAdminStaff]


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        now = timezone.now()
        six_months_ago = now - timedelta(days=180)
        seven_days_ago = now - timedelta(days=7)

        total_products = Product.objects.count()
        low_stock_products = Product.objects.filter(stock_quantity__lte=5).count()
        total_customers = User.objects.filter(is_staff=False).count()

        orders_qs = Order.objects.all()
        total_orders = orders_qs.count()
        pending_orders = orders_qs.filter(status="pending").count()
        completed_orders = orders_qs.filter(status="delivered").count()
        total_revenue = (
            orders_qs.exclude(status="cancelled").aggregate(total=Sum("total_amount"))["total"]
            or 0
        )

        monthly_rows = (
            orders_qs.filter(created_at__gte=six_months_ago)
            .exclude(status="cancelled")
            .annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(revenue=Sum("total_amount"), orders=Count("id"))
            .order_by("month")
        )
        monthly_sales = [
            {
                "month": row["month"].strftime("%b %Y") if row["month"] else "",
                "revenue": float(row["revenue"] or 0),
                "orders": row["orders"],
            }
            for row in monthly_rows
        ]

        weekly_rows = (
            orders_qs.filter(created_at__gte=seven_days_ago)
            .exclude(status="cancelled")
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(revenue=Sum("total_amount"), orders=Count("id"))
            .order_by("day")
        )
        weekly_revenue = [
            {
                "day": row["day"].strftime("%a") if row["day"] else "",
                "revenue": float(row["revenue"] or 0),
                "orders": row["orders"],
            }
            for row in weekly_rows
        ]

        status_rows = orders_qs.values("status").annotate(count=Count("id"))
        order_status_breakdown = [
            {"status": row["status"].capitalize(), "count": row["count"]}
            for row in status_rows
        ]

        best_selling = list(
            OrderItem.objects.values("product_name")
            .annotate(units_sold=Sum("quantity"), revenue=Sum("unit_price"))
            .order_by("-units_sold")[:5]
        )

        recent_orders = OrderSerializer(
            orders_qs.prefetch_related("items").order_by("-created_at")[:5],
            many=True,
        ).data

        latest_customers = CustomerSerializer(
            User.objects.filter(is_staff=False)
            .annotate(order_count=Count("orders"), total_spent=Sum("orders__total_amount"))
            .order_by("-date_joined")[:5],
            many=True,
        ).data

        return Response(
            {
                "kpis": {
                    "total_products": total_products,
                    "total_orders": total_orders,
                    "total_customers": total_customers,
                    "total_revenue": float(total_revenue),
                    "pending_orders": pending_orders,
                    "completed_orders": completed_orders,
                    "low_stock_products": low_stock_products,
                },
                "monthly_sales": monthly_sales,
                "weekly_revenue": weekly_revenue,
                "order_status_breakdown": order_status_breakdown,
                "best_selling_products": best_selling,
                "recent_orders": recent_orders,
                "latest_customers": latest_customers,
            }
        )
