import json
import re
from decimal import Decimal
from django.shortcuts import render, redirect, get_object_or_404
from django.http import Http404, JsonResponse, HttpResponse
from django.contrib import messages
from django.contrib.auth import login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import login_required
from django.views.decorators.csrf import ensure_csrf_cookie
from django.db.models import Count, Q

from apps.accounts.models import User, UserDetails
from apps.accounts.authentication import generate_token, format_user, format_details
from apps.products.models import Product, CATEGORIES
from apps.orders.models import Order
from apps.designs.models import CustomDesign, RoomImage

def get_product_by_id_or_mongo(identifier):
    """Helper to lookup product by int id or mongo_id string."""
    prod = None
    if str(identifier).isdigit():
        prod = Product.objects.filter(id=int(identifier)).first()
    if not prod:
        prod = Product.objects.filter(mongo_id=str(identifier)).first()
    if not prod:
        prod = Product.objects.filter(name__iexact=str(identifier)).first()
    return prod

def get_order_by_id_or_number(identifier):
    """Helper to lookup order by int id, mongo_id, or order_number."""
    order = None
    if str(identifier).isdigit():
        order = Order.objects.filter(id=int(identifier)).first()
    if not order:
        order = Order.objects.filter(mongo_id=str(identifier)).first()
    if not order:
        order = Order.objects.filter(order_number__iexact=str(identifier)).first()
    return order

def get_design_by_id_or_mongo(identifier):
    """Helper to lookup custom design by int id or mongo_id."""
    design = None
    if str(identifier).isdigit():
        design = CustomDesign.objects.filter(id=int(identifier)).first()
    if not design:
        design = CustomDesign.objects.filter(mongo_id=str(identifier)).first()
    return design

@ensure_csrf_cookie
def home_view(request):
    """Renders the Home Page with Masterpiece collection and Aesthetic Discovery Quiz."""
    products_qs = Product.objects.filter(is_active=True).order_by('name')
    products_list = [p.to_dict() for p in products_qs]
    featured_products = products_list[:6]

    context = {
        'products': products_list,
        'featured_products': featured_products,
        'products_json': json.dumps(products_list),
        'trigger_quiz': request.GET.get('trigger_quiz') == 'true',
    }
    return render(request, 'pages/home.html', context)

@ensure_csrf_cookie
def products_view(request):
    """Renders the Products Catalog with category tabs, room filters, style filters, and Quick View."""
    category = request.GET.get('category', 'all')
    room = request.GET.get('room', '')
    style = request.GET.get('style', '')

    queryset = Product.objects.filter(is_active=True).order_by('name')
    products_list = [p.to_dict() for p in queryset]

    context = {
        'products': products_list,
        'products_json': json.dumps(products_list),
        'active_category': category,
        'active_room': room,
        'active_style': style,
    }
    return render(request, 'pages/products.html', context)

@ensure_csrf_cookie
def product_detail_view(request, id):
    """Renders dedicated Product Details view."""
    product = get_product_by_id_or_mongo(id)
    if not product:
        raise Http404("Product not found")

    context = {
        'product': product.to_dict(),
        'product_obj': product,
    }
    return render(request, 'pages/product_detail.html', context)

@ensure_csrf_cookie
def customize_index_view(request):
    """Step 1 of 3: Customization Product Selection catalog."""
    products_qs = Product.objects.filter(is_active=True).order_by('category', 'name')
    products_list = [p.to_dict() for p in products_qs]

    context = {
        'products': products_list,
        'products_json': json.dumps(products_list),
    }
    return render(request, 'pages/customize_index.html', context)

@ensure_csrf_cookie
def customize_view(request, id):
    """Step 2 of 3: 3D/Canvas Customization Studio."""
    product = get_product_by_id_or_mongo(id)
    if not product:
        messages.error(request, 'Product not found.')
        return redirect('frontend:customize_index')

    if not product.in_stock:
        messages.error(request, 'This masterpiece is currently out of stock and cannot be customized at this time.')
        return redirect('frontend:customize_index')

    product_dict = product.to_dict()

    context = {
        'product': product_dict,
        'product_json': json.dumps(product_dict),
        'initial_color': request.GET.get('color', '#064e3b'),
        'initial_frame': request.GET.get('frame_style', 'black'),
        'initial_size': request.GET.get('size', 'A3'),
    }
    return render(request, 'pages/customize.html', context)

@ensure_csrf_cookie
def design_preview_view(request, id=None):
    """Step 3 of 3: Design Preview & Direct Checkout."""
    if not id:
        return redirect('frontend:customize_index')

    design = get_design_by_id_or_mongo(id)
    if not design:
        messages.error(request, 'Design specification not found.')
        return redirect('frontend:customize_index')

    design_dict = design.to_dict()
    product_dict = design.product.to_dict() if design.product else {}

    context = {
        'design': design_dict,
        'design_json_str': json.dumps(design_dict),
        'product': product_dict,
        'product_json_str': json.dumps(product_dict),
    }
    return render(request, 'pages/design_preview.html', context)

@ensure_csrf_cookie
def cart_view(request):
    """Shopping Cart Ledger & Checkout."""
    context = {
        'show_checkout': request.GET.get('checkout') == 'true',
    }
    return render(request, 'pages/cart.html', context)

@ensure_csrf_cookie
def checkout_view(request):
    """Direct checkout page redirect/render."""
    return render(request, 'pages/checkout.html', {})

@ensure_csrf_cookie
def dashboard_view(request):
    """Customer Dashboard: Profile editing, change password, order history with tracking milestones."""
    if not request.user.is_authenticated:
        return redirect(f"/login/?redirect=/dashboard/")

    user = request.user
    details = getattr(user, 'details', None)

    # Orders query matching user or email
    orders_qs = Order.objects.filter(
        Q(user=user) | Q(customer_email__iexact=user.email)
    ).select_related('custom_design__product').order_by('-created_at')

    orders_list = [o.to_dict() for o in orders_qs]

    context = {
        'user_data': format_user(user, details),
        'details_data': format_details(details),
        'orders': orders_list,
        'orders_json': json.dumps(orders_list),
    }
    return render(request, 'pages/dashboard.html', context)

@ensure_csrf_cookie
def order_confirmation_view(request, id=None):
    """Order confirmation receipt & milestone progress tracker."""
    order_id = id if (id and id != 'confirmation') else request.GET.get('order_id')
    if not order_id:
        return redirect('frontend:home')

    order = get_order_by_id_or_number(order_id)
    if not order:
        messages.error(request, 'Order not found.')
        return redirect('frontend:home')

    order_dict = order.to_dict()

    context = {
        'order': order_dict,
        'order_json': json.dumps(order_dict),
    }
    return render(request, 'pages/order_confirmation.html', context)

@ensure_csrf_cookie
def ai_designer_view(request):
    """Bespoke Spatial Harmonizer neural space planner."""
    return render(request, 'pages/ai_designer.html', {})

@ensure_csrf_cookie
def login_view(request):
    """Client & Admin Login Page with integrated Brevo OTP Forgot Password modal."""
    redirect_url = request.GET.get('redirect') or request.POST.get('redirect') or '/'

    if request.user.is_authenticated:
        if request.user.is_admin:
            return redirect('frontend:admin_dashboard')
        return redirect(redirect_url)

    errors = {}
    if request.method == 'POST':
        email = (request.POST.get('email') or '').strip()
        password = str(request.POST.get('password') or '')

        if not email or not password:
            errors['email'] = 'Email and password are required.'
        else:
            user = User.objects.filter(email__iexact=email).first()
            if not user or not user.check_password(password):
                errors['email'] = 'The provided credentials do not match our records.'
            elif not user.is_active:
                errors['email'] = 'This user account is currently disabled.'
            else:
                # Log into Django session
                auth_login(request, user)
                token = generate_token(user)

                is_admin = bool(user.is_admin or user.role in ['admin', 'administrator'])
                target = 'frontend:admin_dashboard' if is_admin else (redirect_url if redirect_url != '/' else 'frontend:home')

                messages.success(
                    request,
                    'Welcome to the Admin Control Panel! Logged in successfully.' if is_admin else 'Logged in successfully!'
                )

                response = redirect(target)
                response.set_cookie('kaya_token', token, max_age=7*24*3600)
                # Store token in context for client-side localStorage sync
                request.session['login_token'] = token
                return response

    context = {
        'errors': errors,
        'email': request.POST.get('email', ''),
        'redirect_url': redirect_url,
        'initial_forgot': request.GET.get('mode') == 'forgot' or request.GET.get('forgot') == 'true',
    }
    return render(request, 'pages/login.html', context)

@ensure_csrf_cookie
def register_view(request):
    """Client registration with live password strength validation."""
    if request.user.is_authenticated:
        return redirect('frontend:home')

    errors = {}
    if request.method == 'POST':
        name = (request.POST.get('name') or '').strip()
        email = (request.POST.get('email') or '').strip().lower()
        password = request.POST.get('password') or ''
        password_confirmation = request.POST.get('password_confirmation') or ''

        if not name:
            errors['name'] = 'Name is required.'
        if not email or not re.match(r'^\S+@\S+\.\S+$', email):
            errors['email'] = 'A valid email is required.'
        if not password:
            errors['password'] = 'Password is required.'
        elif len(password) < 8:
            errors['password'] = 'Password must be at least 8 characters long.'
        elif (not re.search(r'[A-Z]', password) or not re.search(r'[a-z]', password) or
              not re.search(r'[0-9]', password) or not re.search(r'[^A-Za-z0-9]', password)):
            errors['password'] = 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.'

        if password != password_confirmation:
            errors['password_confirmation'] = 'The password confirmation does not match.'

        if not errors and User.objects.filter(email__iexact=email).exists():
            errors['email'] = 'This email address is already in use.'

        if not errors:
            user = User(name=name, email=email, role='user', is_admin=False)
            user.set_password(password)
            user.save()

            UserDetails.objects.create(
                user=user,
                name=user.name,
                email=user.email,
                preferred_style='Contemporary Minimalist',
            )

            auth_login(request, user)
            token = generate_token(user)
            request.session['login_token'] = token

            messages.success(request, 'Account created successfully!')
            response = redirect('frontend:home')
            response.set_cookie('kaya_token', token, max_age=7*24*3600)
            return response

    context = {
        'errors': errors,
        'name': request.POST.get('name', ''),
        'email': request.POST.get('email', ''),
    }
    return render(request, 'pages/register.html', context)

@ensure_csrf_cookie
def verify_otp_view(request):
    """OTP Verification page."""
    return render(request, 'pages/verify_otp.html', {
        'email': request.GET.get('email', ''),
    })

@ensure_csrf_cookie
def admin_dashboard_view(request):
    """Admin Control Panel: clientele, production milestone orders, and bespoke masterpiece catalog."""
    user = request.user
    if not user.is_authenticated or not (user.is_admin or user.role in ['admin', 'administrator']):
        messages.error(request, 'Access denied: administrator privileges required.')
        return redirect('/login/?redirect=/admin/')

    users = User.objects.all().order_by('-created_at')
    orders = Order.objects.all().select_related('user', 'custom_design__product').order_by('-created_at')
    designs = CustomDesign.objects.all().select_related('user', 'product').order_by('-created_at')
    products = Product.objects.all().order_by('category', 'name')

    user_order_counts = dict(Order.objects.values_list('user_id').annotate(c=Count('id')))
    user_design_counts = dict(CustomDesign.objects.values_list('user_id').annotate(c=Count('id')))
    user_room_counts = dict(RoomImage.objects.values_list('user_id').annotate(c=Count('id')))

    users_list = []
    for u in users:
        u_dict = format_user(u)
        u_dict['orders_count'] = user_order_counts.get(u.id, 0)
        u_dict['custom_designs_count'] = user_design_counts.get(u.id, 0)
        u_dict['room_images_count'] = user_room_counts.get(u.id, 0)
        users_list.append(u_dict)

    orders_list = [o.to_dict() for o in orders]
    products_list = [p.to_dict() for p in products]

    paid_non_cancelled = [o for o in orders if o.payment_status == 'paid' and o.status != 'cancelled']
    paid_all = [o for o in orders if o.payment_status == 'paid']
    cancelled = [o for o in orders if o.status == 'cancelled']

    stats = {
        'total_users': users.count(),
        'total_admins': users.filter(Q(is_admin=True) | Q(role__in=['admin', 'administrator'])).count(),
        'total_orders': orders.count(),
        'total_designs': designs.count(),
        'total_revenue': sum(float(o.total_price) for o in paid_non_cancelled),
        'gross_revenue': sum(float(o.total_price) for o in paid_all),
        'cancelled_revenue': sum(float(o.total_price) for o in cancelled),
        'active_products': products.filter(is_active=True).count(),
        'categories_count': len(CATEGORIES),
        'bespoke_rate': round((designs.count() / max(1, orders.count())) * 100, 1),
    }

    context = {
        'stats': stats,
        'users': users_list,
        'users_json': json.dumps(users_list),
        'orders': orders_list,
        'orders_json': json.dumps(orders_list),
        'products': products_list,
        'products_json': json.dumps(products_list),
        'categories': CATEGORIES,
    }
    return render(request, 'pages/admin_dashboard.html', context)

def logout_view(request):
    """Logout handler."""
    auth_logout(request)
    messages.success(request, 'Logged out successfully!')
    response = redirect('frontend:home')
    response.delete_cookie('kaya_token')
    return response
