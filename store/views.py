from rest_framework import viewsets
from rest_framework.permissions import AllowAny, SAFE_METHODS

from accounts.permissions import HasRequiredPermission, IsAdminStaff
from .models import Product
from .serializers import ProductSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    required_permissions = {
        'POST': ['store.add_product'],
        'PUT': ['store.change_product'],
        'PATCH': ['store.change_product'],
        'DELETE': ['store.delete_product'],
    }

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]
        return [IsAdminStaff(), HasRequiredPermission()]