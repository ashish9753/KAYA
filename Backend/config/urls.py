import mimetypes
from datetime import datetime
from pathlib import Path
from django.conf import settings
from django.urls import path, include, re_path
from django.http import JsonResponse, HttpResponse
from django.views.static import serve

def health_check(request):
    return JsonResponse({
        'status': 'ok',
        'environment': 'development' if settings.DEBUG else 'production',
        'backend': 'Django + SQLite',
        'timestamp': datetime.utcnow().isoformat() + 'Z',
    })

def api_404(request, path=''):
    return JsonResponse({
        'message': f"API endpoint '{request.method} {request.path}' not found"
    }, status=404)

urlpatterns = [
    # Health check
    re_path(r'^api/health/?$', health_check, name='api-health'),

    # API endpoints (matches both with and without trailing slash)
    re_path(r'^api/auth/?', include('apps.accounts.urls')),
    re_path(r'^api/products/?', include('apps.products.urls')),
    re_path(r'^api/orders/?', include('apps.orders.urls')),
    re_path(r'^api/designs/?', include('apps.designs.urls')),
    re_path(r'^api/ai/?', include('apps.ai_services.urls')),
    re_path(r'^api/admin/?', include('apps.admin_panel.urls')),

    # Any unmatched /api/* returns JSON 404
    re_path(r'^api/(?P<path>.*)$', api_404),

    # Static & direct asset serving
    re_path(r'^static/(?P<path>.*)$', serve, {'document_root': settings.BASE_DIR / 'static'}),
    re_path(r'^images/(?P<path>.*)$', serve, {'document_root': settings.BASE_DIR / 'static' / 'images'}),
    re_path(r'^favicon\.ico$', serve, {'document_root': settings.BASE_DIR / 'static', 'path': 'favicon.ico'}),

    # Media / uploads serving
    re_path(r'^uploads/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),

    # Frontend Django Template Pages
    path('', include('apps.frontend.urls')),
]
