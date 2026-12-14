from pathlib import Path
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse, HttpResponseForbidden
from django.shortcuts import redirect
from django.urls import include, path, re_path

from accounts.permissions import is_super_admin

FRONTEND_DIR = Path(settings.BASE_DIR).parent / 'IndiaPropertyHub'


def _read_html_response(rel_path: str):
    target = (FRONTEND_DIR / rel_path).resolve()
    if not str(target).startswith(str(FRONTEND_DIR.resolve())) or not target.is_file():
        return HttpResponse('Page not found', status=404)
    return HttpResponse(target.read_text(encoding='utf-8'), content_type='text/html; charset=utf-8')


def serve_public_html(request, page='index.html'):
    if not page:
        page = 'index.html'
    return _read_html_response(page)


def serve_customer_html(request, page='dashboard.html'):
    if not request.user.is_authenticated:
        return redirect(f'/login.html?next=/customer/{page}')
    if request.user.account_status != 'active':
        return HttpResponseForbidden('Account blocked or suspended.')
    if request.user.role not in ('customer', 'admin'):
        return HttpResponseForbidden('Customer access required.')
    return _read_html_response(f'customer/{page}')


def serve_agent_html(request, page='dashboard.html'):
    if not request.user.is_authenticated:
        return redirect(f'/login.html?next=/agent/{page}')
    if request.user.account_status != 'active':
        return HttpResponseForbidden('Account blocked or suspended.')
    if request.user.role not in ('agent', 'admin'):
        return HttpResponseForbidden('Owner / Agent access required.')
    return _read_html_response(f'agent/{page}')


def serve_admin_html(request, page='index.html'):
    if not request.user.is_authenticated:
        return redirect(f'/login.html?next=/admin/{page}')
    if not is_super_admin(request.user):
        return HttpResponseForbidden('403 Forbidden: Super Admin authorization required.')
    return _read_html_response(f'admin/{page}')


urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/', include('accounts.urls')),
    path('api/', include('locations.urls')),
    path('api/', include('properties.urls')),
    path('api/', include('crm.urls')),
    path('api/', include('platform_admin.urls')),

    # Protected Role-Based HTML Routes (Server-Side Enforced)
    path('customer/', lambda r: serve_customer_html(r, 'dashboard.html')),
    re_path(r'^customer/(?P<page>[a-zA-Z0-9_-]+\.html)$', serve_customer_html),
    path('agent/', lambda r: serve_agent_html(r, 'dashboard.html')),
    re_path(r'^agent/(?P<page>[a-zA-Z0-9_-]+\.html)$', serve_agent_html),
    path('admin/', lambda r: serve_admin_html(r, 'index.html')),
    re_path(r'^admin/(?P<page>[a-zA-Z0-9_-]+\.html)$', serve_admin_html),

    # Public HTML Routes
    path('', lambda r: serve_public_html(r, 'index.html')),
    re_path(r'^(?P<page>[a-zA-Z0-9_-]+\.html)$', serve_public_html),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=FRONTEND_DIR / 'assets')
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
