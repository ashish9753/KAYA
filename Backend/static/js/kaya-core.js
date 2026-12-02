/**
 * KaYa Core Framework JavaScript
 * Tactile Theme Pull-chain, Responsive Navigation, Notifications,
 * Concierge Space Harmonizer, and Authentication Synchronization.
 */

(function () {
  'use strict';

  // ─── CSRF & API UTILITIES ───
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === name + '=') {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  function getCsrfToken() {
    const metaTag = document.querySelector('meta[name="csrf-token"]');
    return (metaTag && metaTag.getAttribute('content')) || getCookie('csrftoken') || '';
  }

  window.kayaApi = {
    csrfToken: getCsrfToken,
    headers: function (extraHeaders = {}) {
      const h = {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCsrfToken(),
        ...extraHeaders,
      };
      const token = localStorage.getItem('kaya_token');
      if (token) {
        h['Authorization'] = 'Bearer ' + token;
      }
      return h;
    },
    fetch: async function (url, options = {}) {
      options.headers = window.kayaApi.headers(options.headers || {});
      return fetch(url, options);
    },
  };

  // ─── TACTILE THEME PULL-CHAIN ───
  window.kayaTheme = {
    pullSwitch: function () {
      const container = document.getElementById('theme-pull-chain-container');
      if (!container || container.classList.contains('pulling')) return;

      container.classList.add('pulling');

      // Tactile Web Audio synthesis (mechanical pull click)
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = 'sine';
          osc.frequency.setValueAtTime(1000, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

          osc.start();
          osc.stop(ctx.currentTime + 0.08);
        }
      } catch (e) {}

      // Peak pull at 120ms: switch classes & flash
      setTimeout(function () {
        const html = document.documentElement;
        const currentlyDark = html.classList.contains('dark');

        if (currentlyDark) {
          html.classList.remove('dark');
          html.classList.add('light');
          localStorage.setItem('theme', 'light');
        } else {
          html.classList.remove('light');
          html.classList.add('dark');
          localStorage.setItem('theme', 'dark');
        }

        // Incandescent bulb room flash overlay
        const flash = document.createElement('div');
        flash.style.position = 'fixed';
        flash.style.inset = '0';
        flash.style.backgroundColor = currentlyDark
          ? 'rgba(255, 255, 255, 0.15)'
          : 'rgba(0, 0, 0, 0.25)';
        flash.style.zIndex = '999999';
        flash.style.pointerEvents = 'none';
        flash.style.transition = 'opacity 0.25s ease-out';
        document.body.appendChild(flash);
        setTimeout(function () {
          flash.style.opacity = '0';
          setTimeout(function () {
            flash.remove();
          }, 250);
        }, 30);
      }, 120);

      // Snap back recoil (180ms -> 350ms)
      setTimeout(function () {
        container.classList.remove('pulling');
        container.classList.add('releasing');
        setTimeout(function () {
          container.classList.remove('releasing');
        }, 350);
      }, 180);
    },
  };

  // ─── RESPONSIVE MOBILE NAVIGATION ───
  window.kayaNav = {
    toggleMobile: function () {
      const drawer = document.getElementById('mobileDrawer');
      const icon = document.getElementById('mobileMenuIcon');
      if (!drawer) return;
      const isOpen = !drawer.classList.contains('hidden');
      if (isOpen) {
        drawer.classList.add('hidden');
        if (icon) icon.textContent = 'menu';
      } else {
        drawer.classList.remove('hidden');
        if (icon) icon.textContent = 'close';
      }
    },
    closeMobile: function () {
      const drawer = document.getElementById('mobileDrawer');
      const icon = document.getElementById('mobileMenuIcon');
      if (drawer) drawer.classList.add('hidden');
      if (icon) icon.textContent = 'menu';
    },
  };

  // ─── FLOATING TOAST NOTIFICATIONS ───
  window.kayaToast = function (message, type = 'success') {
    const toast = document.createElement('div');
    const isSuccess = type === 'success';

    toast.className =
      'fixed top-24 left-1/2 -translate-x-1/2 z-[99999] w-[92%] max-w-md pointer-events-auto transition-all animate-fade-in shadow-2xl';

    toast.innerHTML = `
      <div class="flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl backdrop-blur-xl border transition-colors duration-300 ${
        isSuccess
          ? 'bg-white/95 dark:bg-stone-900/95 border-emerald-600/30 dark:border-white/20 text-stone-900 dark:text-white shadow-[0_10px_35px_rgba(16,185,129,0.18)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.5)]'
          : 'bg-white/95 dark:bg-rose-950/95 border-rose-500/30 dark:border-rose-500/30 text-stone-900 dark:text-rose-100 shadow-[0_10px_35px_rgba(244,63,94,0.18)] dark:shadow-[0_10px_35px_rgba(159,18,57,0.45)]'
      }">
        <div class="flex items-center gap-3">
          <span class="material-symbols-outlined text-[22px] font-bold ${
            isSuccess ? 'text-emerald-600 dark:text-white' : 'text-rose-600 dark:text-rose-400'
          }">
            ${isSuccess ? 'check_circle' : 'error'}
          </span>
          <span class="text-sm font-semibold tracking-wide">${message}</span>
        </div>
        <button onclick="this.closest('.fixed').remove()" class="text-stone-400 hover:text-stone-700 dark:text-stone-300 dark:hover:text-white transition-colors p-1" aria-label="Dismiss">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    `;

    document.body.appendChild(toast);
    setTimeout(function () {
      toast.remove();
    }, 1500);
  };

  // Auto-dismiss server flash notifications after 1500ms
  document.addEventListener('DOMContentLoaded', function () {
    const serverNotifications = document.querySelectorAll('.flash-message-item');
    if (serverNotifications.length > 0) {
      setTimeout(function () {
        serverNotifications.forEach((el) => el.remove());
      }, 1500);
    }
  });

  // ─── AUTH SYNCHRONIZATION ───
  window.kayaAuth = {
    setToken: function (token) {
      if (token) localStorage.setItem('kaya_token', token);
    },
    getToken: function () {
      return localStorage.getItem('kaya_token');
    },
    logout: function () {
      localStorage.removeItem('kaya_token');
    },
  };

  // ─── KAYA CONCIERGE CHATBOT ───
  const queryTrainer = {
    why: 'At **KaYa**, we believe living spaces should not merely be decorated, but masterfully harmonized. Through our bespoke material selections, customizable canvas modules, and multi-modal **AI Spatial Harmonizer**, we curate pure environmental tranquility tailored exclusively to your sensory profile. We offer true quiet luxury for estates, reading zones, and styling nooks.',
    what: 'KaYa represents the absolute frontier of quiet architectural luxury. We provide tailor-made products like custom cotton rag canvas wall arts, solid teak hexagonal mirrors, hand-knotted macrame details, and warm artisan ceramic lighting coordinates that you can design and personalize using our AI Art Spec generators.',
    spatial:
      'KaYa’s **Bespoke Spatial Harmonizer** is a multi-modal neural space planner. By uploading your room dimensions, specifying lighting configurations, and setting your aesthetic objective, our AI analyzes the coordinates and curates perfect spatial swatches, styling tips, and catalog complements in real-time.',
    order:
      'Simply browse our collection in the **Products** section. Click **Customize** on any piece (like our Custom Canvas Wall Art, table lamps, or throws) to open the KaYa Design Studio. Here you can generate bespoke patterns using our integrated AI Art Spec Generator, choose sizes/finishes, and add the personalized result directly to your cart.',
    payment:
      'We support fully secured transactions via Credit/Debit Cards, UPI, Google Pay, and Paytm, fully protected with 256-bit SSL encryption. All transactions are securely routed via Razorpay for ultimate peace of mind.',
    cart:
      'To view your selected items, click the shopping bag icon in the header navbar. If you have custom pieces, you will see your generated colors, frames, and sizes loaded dynamically, ready for checkout.',
  };

  window.kayaConcierge = {
    toggle: function () {
      const win = document.getElementById('kaya-chat-window');
      if (!win) return;
      win.classList.toggle('hidden');
      if (!win.classList.contains('hidden')) {
        const msgs = document.getElementById('kaya-chat-messages');
        if (msgs) msgs.scrollTop = msgs.scrollHeight;
      }
    },
    send: function (text) {
      const input = document.getElementById('kaya-chat-input');
      const q = (text || (input && input.value) || '').trim();
      if (!q) return;

      const msgs = document.getElementById('kaya-chat-messages');
      if (!msgs) return;

      // Append user bubble
      const userDiv = document.createElement('div');
      userDiv.className = 'flex gap-2.5 items-start justify-end';
      userDiv.innerHTML = `
        <div class="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl rounded-tr-none text-stone-800 dark:text-stone-200 max-w-[85%] leading-relaxed font-semibold">
          ${q}
        </div>
      `;
      msgs.appendChild(userDiv);
      if (input && !text) input.value = '';
      msgs.scrollTop = msgs.scrollHeight;

      // Determine response
      const lower = q.toLowerCase();
      let answer = '';
      if (lower.includes('why') || lower.includes('purpose') || lower.includes('website is for') || lower.includes('reason')) {
        answer = queryTrainer.why;
      } else if (lower.includes('what is') && (lower.includes('kaya') || lower.includes('this site'))) {
        answer = queryTrainer.what;
      } else if (lower.includes('harmonizer') || lower.includes('spatial') || lower.includes('room designer') || lower.includes('ai planner') || lower.includes('ai')) {
        answer = queryTrainer.spatial;
      } else if (lower.includes('how to') || lower.includes('order') || lower.includes('buy') || lower.includes('customize')) {
        answer = queryTrainer.order;
      } else if (lower.includes('pay') || lower.includes('payment') || lower.includes('secure') || lower.includes('razorpay')) {
        answer = queryTrainer.payment;
      } else if (lower.includes('cart') || lower.includes('checkout') || lower.includes('bag')) {
        answer = queryTrainer.cart;
      } else {
        answer =
          'That is an interesting aesthetic perspective. Pairings of warm alabaster tones, organic oak foundations, and custom canvas pieces from KaYa will serve your estate beautifully.<br><br>Would you like to try customizing a custom frame or run coordinates through our **Bespoke Spatial Harmonizer**?';
      }

      // Append bot bubble after delay
      setTimeout(function () {
        const botDiv = document.createElement('div');
        botDiv.className = 'flex gap-2.5 items-start';
        botDiv.innerHTML = `
          <div class="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
            <span class="material-symbols-outlined text-amber-500 text-[14px]">temp_preferences_custom</span>
          </div>
          <div class="bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-900 p-4 rounded-2xl rounded-tl-none text-stone-700 dark:text-stone-300 leading-relaxed max-w-[85%]">
            ${answer}
          </div>
        `;
        msgs.appendChild(botDiv);
        msgs.scrollTop = msgs.scrollHeight;
      }, 500);
    },
    handleFormSubmit: function () {
      this.send();
    },
  };
})();
