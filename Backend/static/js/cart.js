/**
 * KaYa Cart Management Engine
 * Handles client-side cart storage, calculations, slide-over drawer,
 * and badge synchronization across all pages.
 */

(function () {
  'use strict';

  const CART_KEY = 'kaya_cart';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      window.dispatchEvent(new Event('kaya_cart_updated'));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error('Error saving cart to localStorage:', e);
    }
  }

  window.kayaCart = {
    getCart: getCart,
    saveCart: saveCart,

    addItem: function (id, name, price, style, image) {
      const cart = getCart();
      const existing = cart.find((item) => String(item.id) === String(id));
      if (existing) {
        existing.qty = (existing.qty || 1) + 1;
      } else {
        cart.push({
          id: id,
          name: name,
          price: parseFloat(price) || 0,
          style: style || 'Signature Collective',
          qty: 1,
          image:
            image ||
            'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=700&q=80',
        });
      }
      saveCart(cart);
      if (window.kayaToast) {
        window.kayaToast('✓ Added to cart');
      }
    },

    updateQty: function (id, newQty) {
      const qty = parseInt(newQty, 10);
      if (isNaN(qty) || qty <= 0) {
        this.removeItem(id);
        return;
      }
      const cart = getCart().map((item) => {
        if (String(item.id) === String(id)) {
          return { ...item, qty: qty };
        }
        return item;
      });
      saveCart(cart);
    },

    removeItem: function (id) {
      const cart = getCart().filter((item) => String(item.id) !== String(id));
      saveCart(cart);
    },

    clear: function () {
      saveCart([]);
    },

    getCount: function () {
      return getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
    },

    getSubtotal: function () {
      return getCart().reduce(
        (sum, item) => sum + (parseFloat(item.price) || 0) * (item.qty || 1),
        0
      );
    },

    updateBadge: function () {
      const countEl = document.getElementById('nav-cart-count');
      if (!countEl) return;
      const count = this.getCount();
      if (count > 0) {
        countEl.textContent = count;
        countEl.classList.remove('hidden');
        countEl.classList.add('flex');
      } else {
        countEl.textContent = '0';
        countEl.classList.add('hidden');
        countEl.classList.remove('flex');
      }
    },

    openDrawer: function () {
      const drawer = document.getElementById('cartDrawer');
      if (!drawer) return;
      this.renderDrawer();
      drawer.classList.remove('hidden');
    },

    closeDrawer: function () {
      const drawer = document.getElementById('cartDrawer');
      if (drawer) drawer.classList.add('hidden');
    },

    renderDrawer: function () {
      const container = document.getElementById('drawerCartItems');
      const subtotalEl = document.getElementById('drawerCartSubtotal');
      if (!container) return;

      const cart = getCart();
      if (cart.length === 0) {
        container.innerHTML = `
          <div class="text-center py-12 space-y-3">
            <span class="material-symbols-outlined text-4xl text-stone-300">shopping_bag</span>
            <p class="text-xs text-stone-400">Your bag is empty.</p>
          </div>
        `;
        if (subtotalEl) subtotalEl.textContent = '₹0.00';
        return;
      }

      let html = '';
      cart.forEach((item) => {
        html += `
          <div class="flex items-center gap-4 p-3 bg-stone-50 dark:bg-stone-900 rounded-2xl border border-stone-100 dark:border-stone-800">
            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded-xl shrink-0" />
            <div class="flex-1 min-w-0">
              <h4 class="font-bold text-xs text-primary truncate">${item.name}</h4>
              <p class="text-[10px] text-stone-400 truncate">${item.style || ''}</p>
              <span class="text-xs font-extrabold text-emerald-900 dark:text-white">₹${Number(item.price).toLocaleString('en-IN')}</span>
            </div>
            <div class="flex items-center gap-2">
              <button type="button" onclick="window.kayaCart.updateQty('${item.id}', ${(item.qty || 1) - 1})" class="w-6 h-6 rounded-md bg-stone-200 dark:bg-stone-800 flex items-center justify-center text-xs font-bold hover:bg-stone-300">-</button>
              <span class="text-xs font-bold text-primary w-4 text-center">${item.qty || 1}</span>
              <button type="button" onclick="window.kayaCart.updateQty('${item.id}', ${(item.qty || 1) + 1})" class="w-6 h-6 rounded-md bg-stone-200 dark:bg-stone-800 flex items-center justify-center text-xs font-bold hover:bg-stone-300">+</button>
            </div>
            <button type="button" onclick="window.kayaCart.removeItem('${item.id}')" class="text-stone-400 hover:text-rose-600 p-1">
              <span class="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
        `;
      });

      container.innerHTML = html;
      if (subtotalEl) {
        subtotalEl.textContent = '₹' + this.getSubtotal().toLocaleString('en-IN', { minimumFractionDigits: 2 });
      }
    },
  };

  // Sync badge on events
  window.addEventListener('kaya_cart_updated', function () {
    window.kayaCart.updateBadge();
  });
  window.addEventListener('storage', function () {
    window.kayaCart.updateBadge();
  });
  document.addEventListener('DOMContentLoaded', function () {
    window.kayaCart.updateBadge();
  });
})();
