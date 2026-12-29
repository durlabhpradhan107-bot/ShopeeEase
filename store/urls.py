from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminDashboardStatsView,
    CouponViewSet,
    CustomerViewSet,
    OrderViewSet,
    ProductViewSet,
    ReviewViewSet,
)

router = DefaultRouter()
router.register("products", ProductViewSet, basename="product")
router.register("orders", OrderViewSet, basename="order")
router.register("admin/customers", CustomerViewSet, basename="admin-customer")
router.register("admin/reviews", ReviewViewSet, basename="admin-review")
router.register("admin/coupons", CouponViewSet, basename="admin-coupon")

urlpatterns = [
    path("", include(router.urls)),
    path("admin/dashboard-stats/", AdminDashboardStatsView.as_view(), name="admin-dashboard-stats"),
]
