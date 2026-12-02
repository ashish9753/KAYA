/**
 * KaYa Bespoke Razorpay Payment Gateway Simulator
 * High-fidelity Razorpay payment modal with Cards, UPI, Netbanking,
 * OTP verification, and callback integration.
 */

(function () {
  'use strict';

  let currentAmount = 0;
  let currentCallback = null;
  let upiInterval = null;
  let upiSeconds = 119;

  function createModalHtml() {
    let existing = document.getElementById('kaya-razorpay-modal');
    if (existing) existing.remove();

    const div = document.createElement('div');
    div.id = 'kaya-razorpay-modal';
    div.className = 'fixed inset-0 z-[99999] bg-stone-950/75 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-300';
    div.innerHTML = `
      <div class="relative w-full max-w-lg bg-white dark:bg-stone-950 rounded-[2.5rem] shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden text-stone-900 dark:text-stone-100 flex flex-col max-h-[92vh]">
        <!-- Gateway Header -->
        <div class="bg-gradient-to-r from-[#121c2c] to-[#1e2d42] text-white p-6 flex justify-between items-center border-b border-stone-700">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center font-black tracking-tighter text-blue-400 text-lg border border-white/20">
              R
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-extrabold uppercase tracking-widest text-white">Razorpay Trusted</h3>
                <span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <span class="material-symbols-outlined text-[10px]">lock</span> 256-bit SSL
                </span>
              </div>
              <p class="text-[11px] text-stone-400">KaYa Bespoke Luxury Living Private Limited</p>
            </div>
          </div>
          <div class="text-right">
            <span class="text-[10px] uppercase tracking-wider text-stone-400 font-bold block">Total Amount</span>
            <span id="rzp-display-amount" class="text-lg font-black text-white">₹0.00</span>
          </div>
        </div>

        <!-- Body Content -->
        <div id="rzp-modal-body" class="p-6 md:p-8 overflow-y-auto flex-1 space-y-6">
          <!-- Step 1: Select Method -->
          <div id="rzp-step-select" class="space-y-4">
            <h4 class="text-xs uppercase tracking-widest font-extrabold text-stone-400">Choose Payment Method</h4>
            <div class="grid grid-cols-1 gap-3">
              <!-- UPI -->
              <button type="button" onclick="window.kayaRazorpay.setStep('upi')" class="p-4 rounded-2xl border-2 border-stone-200 dark:border-stone-800 hover:border-emerald-600 dark:hover:border-white bg-stone-50/50 dark:bg-stone-900/60 flex items-center justify-between transition-all group">
                <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                    <span class="material-symbols-outlined">qr_code_scanner</span>
                  </div>
                  <div class="text-left">
                    <h5 class="font-bold text-sm text-primary">UPI / QR Code</h5>
                    <p class="text-[11px] text-stone-400">Google Pay, PhonePe, Paytm, BHIM</p>
                  </div>
                </div>
                <span class="material-symbols-outlined text-stone-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
              </button>

              <!-- Credit/Debit Card -->
              <button type="button" onclick="window.kayaRazorpay.setStep('card')" class="p-4 rounded-2xl border-2 border-stone-200 dark:border-stone-800 hover:border-emerald-600 dark:hover:border-white bg-stone-50/50 dark:bg-stone-900/60 flex items-center justify-between transition-all group">
                <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                    <span class="material-symbols-outlined">credit_card</span>
                  </div>
                  <div class="text-left">
                    <h5 class="font-bold text-sm text-primary">Credit or Debit Card</h5>
                    <p class="text-[11px] text-stone-400">Visa, Mastercard, RuPay, Amex</p>
                  </div>
                </div>
                <span class="material-symbols-outlined text-stone-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
              </button>

              <!-- Net Banking -->
              <button type="button" onclick="window.kayaRazorpay.setStep('netbanking')" class="p-4 rounded-2xl border-2 border-stone-200 dark:border-stone-800 hover:border-emerald-600 dark:hover:border-white bg-stone-50/50 dark:bg-stone-900/60 flex items-center justify-between transition-all group">
                <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                    <span class="material-symbols-outlined">account_balance</span>
                  </div>
                  <div class="text-left">
                    <h5 class="font-bold text-sm text-primary">Net Banking</h5>
                    <p class="text-[11px] text-stone-400">All Indian Banks Supported</p>
                  </div>
                </div>
                <span class="material-symbols-outlined text-stone-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
              </button>
            </div>
          </div>

          <!-- Step 2: UPI Flow -->
          <div id="rzp-step-upi" class="hidden space-y-6 text-center">
            <div class="space-y-1">
              <span class="text-xs uppercase tracking-widest font-bold text-emerald-600 dark:text-white">Scan &amp; Pay via UPI</span>
              <h4 class="text-base font-bold text-primary">Scan QR with any UPI App</h4>
            </div>
            <div class="w-48 h-48 mx-auto p-3 bg-white rounded-2xl border-2 border-stone-200 dark:border-stone-700 shadow-md flex items-center justify-center">
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=kaya@razorpay&pn=KaYaBespoke" alt="UPI QR" class="w-full h-full" />
            </div>
            <div class="text-xs text-stone-400">
              Expiring in <span id="rzp-upi-timer" class="font-bold text-rose-500 font-mono">01:59</span>
            </div>
            <div class="pt-2">
              <button type="button" onclick="window.kayaRazorpay.simulateSuccess('UPI Express')" class="w-full py-4 rounded-xl bg-[#2d72d9] text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 shadow-lg">
                I Have Approved on Mobile App
              </button>
              <button type="button" onclick="window.kayaRazorpay.setStep('select')" class="mt-3 text-xs text-stone-400 hover:text-stone-600 dark:hover:text-stone-200">
                Cancel &amp; Choose Other Method
              </button>
            </div>
          </div>

          <!-- Step 3: Card Form -->
          <div id="rzp-step-card" class="hidden space-y-5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs uppercase tracking-widest font-bold text-stone-400">Enter Card Details</h4>
              <button type="button" onclick="window.kayaRazorpay.setStep('select')" class="text-xs text-emerald-800 dark:text-white font-semibold">Change</button>
            </div>
            <form onsubmit="event.preventDefault(); window.kayaRazorpay.setStep('otp');" class="space-y-4">
              <div>
                <label class="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">Card Number</label>
                <input id="rzp-card-num" type="text" placeholder="4111 2222 3333 4444" maxlength="19" required class="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 text-sm font-mono focus:outline-none focus:border-[#2d72d9]" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">Expires (MM/YY)</label>
                  <input id="rzp-card-exp" type="text" placeholder="12/28" maxlength="5" required class="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 text-sm font-mono focus:outline-none focus:border-[#2d72d9]" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">CVV</label>
                  <input id="rzp-card-cvv" type="password" placeholder="123" maxlength="4" required class="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 text-sm font-mono focus:outline-none focus:border-[#2d72d9]" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">Cardholder Name</label>
                <input id="rzp-card-name" type="text" placeholder="Name on card" required class="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 text-sm focus:outline-none focus:border-[#2d72d9]" />
              </div>
              <button type="submit" class="w-full py-4 rounded-xl bg-[#2d72d9] text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 shadow-lg mt-2">
                Proceed to Secure Verification
              </button>
            </form>
          </div>

          <!-- Step 4: Netbanking -->
          <div id="rzp-step-netbanking" class="hidden space-y-5">
            <div class="flex items-center justify-between">
              <h4 class="text-xs uppercase tracking-widest font-bold text-stone-400">Select Bank</h4>
              <button type="button" onclick="window.kayaRazorpay.setStep('select')" class="text-xs text-emerald-800 dark:text-white font-semibold">Change</button>
            </div>
            <div class="grid grid-cols-2 gap-3">
              ${['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Bank', 'Punjab National Bank'].map(b => `
                <button type="button" onclick="window.kayaRazorpay.simulateSuccess('${b} Netbanking')" class="p-3 text-left rounded-xl border border-stone-200 dark:border-stone-800 hover:border-[#2d72d9] text-xs font-bold text-stone-700 dark:text-stone-300 transition-colors">
                  ${b}
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Step 5: Bank OTP -->
          <div id="rzp-step-otp" class="hidden space-y-6 text-center">
            <div class="space-y-1">
              <span class="text-xs uppercase tracking-widest font-bold text-emerald-600 dark:text-white">Bank 3D Secure</span>
              <h4 class="text-base font-bold text-primary">Enter 6-digit OTP</h4>
              <p class="text-xs text-stone-400">Simulation: enter any 6 digits (e.g. 123456)</p>
            </div>
            <input id="rzp-otp-input" type="text" maxlength="6" value="123456" class="w-48 mx-auto text-center tracking-[0.5em] font-mono text-2xl py-3 border-2 border-stone-300 dark:border-stone-700 rounded-xl bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-white focus:outline-none focus:border-[#2d72d9]" />
            <div>
              <button type="button" onclick="window.kayaRazorpay.processOtp()" class="w-full py-4 rounded-xl bg-[#2d72d9] text-white font-bold text-xs uppercase tracking-wider hover:opacity-90 shadow-lg">
                Authorize Payment
              </button>
            </div>
          </div>

          <!-- Step 6: Processing Animation -->
          <div id="rzp-step-processing" class="hidden py-12 text-center space-y-4">
            <div class="w-16 h-16 mx-auto border-4 border-[#2d72d9] border-t-transparent rounded-full animate-spin"></div>
            <h4 class="font-bold text-base text-primary">Authorizing with Issuing Bank...</h4>
            <p class="text-xs text-stone-400">Please do not refresh or press back.</p>
          </div>

          <!-- Step 7: Success Animation -->
          <div id="rzp-step-success" class="hidden py-8 text-center space-y-4">
            <div class="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center animate-bounce">
              <span class="material-symbols-outlined text-[36px]">check_circle</span>
            </div>
            <h4 class="font-bold text-lg text-primary">Payment Successful!</h4>
            <p class="text-xs text-stone-400">Generating bespoke transaction receipt...</p>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 bg-stone-50 dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 flex justify-between items-center text-[11px] text-stone-400">
          <div class="flex items-center gap-1">
            <span class="material-symbols-outlined text-[14px]">verified_user</span>
            <span>Secured by Razorpay Payments</span>
          </div>
          <button type="button" onclick="window.kayaRazorpay.close()" class="hover:text-stone-700 dark:hover:text-stone-200">
            Cancel
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(div);
  }

  window.kayaRazorpay = {
    open: function (amountInInr, onSuccessCallback) {
      currentAmount = parseFloat(amountInInr) || 0;
      currentCallback = onSuccessCallback;
      createModalHtml();

      const amtEl = document.getElementById('rzp-display-amount');
      if (amtEl) amtEl.textContent = '₹' + currentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 });

      this.setStep('select');
    },

    close: function () {
      if (upiInterval) clearInterval(upiInterval);
      const modal = document.getElementById('kaya-razorpay-modal');
      if (modal) modal.remove();
    },

    setStep: function (step) {
      const steps = ['select', 'upi', 'card', 'netbanking', 'otp', 'processing', 'success'];
      steps.forEach((s) => {
        const el = document.getElementById('rzp-step-' + s);
        if (el) el.classList.add('hidden');
      });

      const target = document.getElementById('rzp-step-' + step);
      if (target) target.classList.remove('hidden');

      if (step === 'upi') {
        upiSeconds = 119;
        if (upiInterval) clearInterval(upiInterval);
        upiInterval = setInterval(() => {
          upiSeconds = Math.max(0, upiSeconds - 1);
          const m = Math.floor(upiSeconds / 60);
          const s = upiSeconds % 60;
          const tEl = document.getElementById('rzp-upi-timer');
          if (tEl) tEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
          if (upiSeconds <= 0) clearInterval(upiInterval);
        }, 1000);
      } else {
        if (upiInterval) clearInterval(upiInterval);
      }
    },

    processOtp: function () {
      this.setStep('processing');
      setTimeout(() => {
        this.simulateSuccess('Credit Card 3D Secure');
      }, 1200);
    },

    simulateSuccess: function (method) {
      this.setStep('processing');
      setTimeout(() => {
        this.setStep('success');
        const paymentId = 'PAY-' + Math.random().toString(36).substring(2, 10).toUpperCase();
        setTimeout(() => {
          this.close();
          if (typeof currentCallback === 'function') {
            currentCallback({
              payment_id: paymentId,
              method: method || 'Razorpay Gateway',
              amount: currentAmount,
            });
          }
        }, 1000);
      }, 1000);
    },
  };
})();
