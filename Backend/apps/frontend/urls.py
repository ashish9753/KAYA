from django.urls import path
from . import views

app_name = 'frontend'

urlpatterns = [
    # Core pages
    path('', views.home_view, name='home'),
    path('products/', views.products_view, name='products'),
    path('products/<str:id>/', views.product_detail_view, name='product_detail'),
    path('products/<str:id>/customize/', views.customize_view, name='customize_product'),
    path('customize/', views.customize_index_view, name='customize_index'),
    path('customize/<str:id>/', views.customize_view, name='customize_detail'),
    path('designs/<str:id>/preview/', views.design_preview_view, name='design_preview'),
    path('design-preview/', views.design_preview_view, name='design_preview_empty'),

    # Commerce & User flow
    path('cart/', views.cart_view, name='cart'),
    path('checkout/', views.checkout_view, name='checkout'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('orders/<str:id>/', views.order_confirmation_view, name='order_detail'),
    path('orders/confirmation/', views.order_confirmation_view, name='order_confirmation'),

    # AI Designer
    path('ai-designer/', views.ai_designer_view, name='ai_designer'),

    # Authentication & Administration
    path('login/', views.login_view, name='login'),
    path('forgot-password/', views.login_view, name='forgot_password'),
    path('register/', views.register_view, name='register'),
    path('verify-otp/', views.verify_otp_view, name='verify_otp'),
    path('admin-dashboard/', views.admin_dashboard_view, name='admin_dashboard'),
    path('admin/', views.admin_dashboard_view, name='admin_portal'),
    path('logout/', views.logout_view, name='logout'),
]
