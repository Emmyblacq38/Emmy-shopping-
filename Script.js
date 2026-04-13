// SELLER DETAILS - Edit these for each client
const SELLER_NUMBER = "2347010840046";
const BANK_NAME = "Opay";
const ACCOUNT_NUMBER = "7010840046";
const ACCOUNT_NAME = "Chukwuemeka Emmanuel Nnenwa";
const PAYSTACK_LINK = "https://paystack.shop/pay/emmy";
// DOM Elements
const authScreen = document.querySelector('#authScreen');
const shopScreen = document.querySelector('#shopScreen');
const authName = document.querySelector('#authName');
const authPhone = document.querySelector('#authPhone');
const authPin = document.querySelector('#authPin');
const authBtn = document.querySelector('#authBtn');
const authTitle = document.querySelector('#authTitle');
const toggleAuth = document.querySelector('#toggleAuth');
const userName = document.querySelector('#userName');
const userBalance = document.querySelector('#userBalance');
const logoutBtn = document.querySelector('#logoutBtn');
const historyList = document.querySelector('#historyList');

const items = document.querySelectorAll('.item');
const totalPriceEl = document.querySelector('.total-price');
const checkoutBtn = document.querySelector('.checkout');
const paymentSelect = document.querySelector('#paymentMethod');
const installmentBox = document.querySelector('#installmentBox');
const installmentAmount = document.querySelector('#installmentAmount');
const customAmount = document.querySelector('#customAmount');

let cart = {};
let currentUser = null;
let isRegisterMode = false;

// ===== AUTH LOGIC =====
function checkLoggedIn() {
  const savedUser = localStorage.getItem('emmyshoppingUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showShop();
  }
}

toggleAuth.addEventListener('click', () => {
  isRegisterMode =!isRegisterMode;
  if (isRegisterMode) {
    authTitle.textContent = 'Create Account';
    authName.style.display = 'block';
    authBtn.textContent = 'Register';
    toggleAuth.parentElement.innerHTML = 'Have account? <span id="toggleAuth">Login here</span>';
  } else {
    authTitle.textContent = 'Login to continue';
    authName.style.display = 'none';
    authBtn.textContent = 'Login';
    toggleAuth.parentElement.innerHTML = 'New customer? <span id="toggleAuth">Register here</span>';
  }
  document.querySelector('#toggleAuth').addEventListener('click', arguments.callee);
});

authBtn.addEventListener('click', () => {
  const phone = authPhone.value.trim();
  const pin = authPin.value.trim();
  const name = authName.value.trim();

  if (!phone || pin.length!== 4) {
    alert('Enter valid phone and 4-digit PIN');
    return;
  }

  let users = JSON.parse(localStorage.getItem('emmyshoppingUser') || '{}');

  if (isRegisterMode) {
    if (!name) {
      alert('Enter your name');
      return;
    }
    if (users[phone]) {
      alert('Phone number already registered. Please login.');
      return;
    }
    users[phone] = { name, pin, balance: 0, history: [] };
    localStorage.setItem('emmyshoppingUser', JSON.stringify(users));
    currentUser = users[phone];
    currentUser.phone = phone;
    localStorage.setItem('emmyshoppingUser', JSON.stringify(currentUser));
    showShop();
  } else {
    if (!users[phone] || users[phone].pin!== pin) {
      alert('Wrong phone or PIN');
      return;
    }
    currentUser = users[phone];
    currentUser.phone = phone;
    localStorage.setItem('emmyshoppingUser', JSON.stringify(currentUser));
    showShop();
  }
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('emmyshoppingUser');
  currentUser = null;
  shopScreen.style.display = 'none';
  authScreen.style.display = 'block';
  authPhone.value = '';
  authPin.value = '';
  authName.value = '';
});

function showShop() {
  authScreen.style.display = 'none';
  shopScreen.style.display = 'block';
  userName.textContent = currentUser.name;
  updateBalanceDisplay();
  loadHistory();
  resetCart();
}

function updateBalanceDisplay() {
  userBalance.textContent = `₦${currentUser.balance.toLocaleString()}`;
  userBalance.style.color = currentUser.balance > 0? '#f59e0b' : '#10b981';
}

function loadHistory() {
  historyList.innerHTML = '';
  if (currentUser.history.length === 0) {
    historyList.innerHTML = '<p style="color:#9ca3af;font-size:0.9rem;">No payments yet</p>';
    return;
  }
  currentUser.history.slice().reverse().forEach(record => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div class="date">${record.date}</div>
      <div>Order: ₦${record.total.toLocaleString()} | <span class="paid">Paid: ₦${record.paid.toLocaleString()}</span></div>
      <div class="balance">Balance: ₦${record.balance.toLocaleString()}</div>
    `;
    historyList.appendChild(div);
  });
}

function saveUser() {
  let users = JSON.parse(localStorage.getItem('emmyshoppingUser') || '{}');
  users[currentUser.phone] = {
    name: currentUser.name,
    pin: currentUser.pin,
    balance: currentUser.balance,
    history: currentUser.history
  };
  localStorage.setItem('emmyshoppingUser', JSON.stringify(users));
  localStorage.setItem('emmyshoppingUser', JSON.stringify(currentUser));
}

// ===== SHOP LOGIC =====
paymentSelect.addEventListener('change', () => {
  if (paymentSelect.value === 'Pay Installment') {
    installmentBox.style.display = 'block';
  } else {
    installmentBox.style.display = 'none';
  }
});

installmentAmount.addEventListener('change', () => {
  if (installmentAmount.value === 'custom') {
    customAmount.style.display = 'block';
  } else {
    customAmount.style.display = 'none';
  }
});

items.forEach(item => {
  const name = item.dataset.name;
  const price = parseInt(item.dataset.price);
  const plusBtn = item.querySelector('.plus');
  const minusBtn = item.querySelector('.minus');
  const qtyEl = item.querySelector('.qty');

  cart[name] = { price, qty: 0 };

  plusBtn.addEventListener('click', () => {
    cart[name].qty++;
    qtyEl.textContent = cart[name].qty;
    updateTotal();
  });

  minusBtn.addEventListener('click', () => {
    if (cart[name].qty > 0) {
      cart[name].qty--;
      qtyEl.textContent = cart[name].qty;
      updateTotal();
    }
  });
});

function updateTotal() {
  let total = 0;
  for (let item in cart) {
    total += cart[item].price * cart[item].qty;
  }
  totalPriceEl.textContent = `₦${total.toLocaleString()}`;
  return total;
}

function resetCart() {
  for (let item in cart) {
    cart[item].qty = 0;
  }
  document.querySelectorAll('.qty').forEach(q => q.textContent = '0');
  updateTotal();
}

checkoutBtn.addEventListener('click', () => {
  const paymentMethod = paymentSelect.value;
  const newOrderTotal = updateTotal();

  if (!paymentMethod) {
    alert('Please select payment method');
    return;
  }
  if (newOrderTotal === 0) {
    alert('Add items to cart first');
    return;
  }

  let amountToPay = newOrderTotal;
  let isInstallment = false;

  if (paymentMethod === 'Pay Installment') {
    isInstallment = true;
    let selectedAmount = installmentAmount.value;
    if (selectedAmount === 'custom') {
      amountToPay = parseInt(customAmount.value);
      if (!amountToPay || amountToPay <= 0) {
        alert('Enter valid amount to pay');
        return;
      }
    } else {
      amountToPay = parseInt(selectedAmount);
    }
    if (amountToPay > newOrderTotal) {
      alert('Payment cannot be more than order total');
      return;
    }
  }

  // Online payment redirect
  if (paymentMethod === 'Pay Online Full' || paymentMethod === 'Pay Installment') {
    if (PAYSTACK_LINK.includes("your-link-here")) {
      alert('Seller: Add your Paystack link in script.js line 7');
      return;
    }
    const paystackUrl = `${PAYSTACK_LINK}?amount=${amountToPay * 100}&email=${currentUser.phone}@emmyshopping.com&reference=${Date.now()}`;

    // Save pending order to localStorage
    const pendingOrder = {
      total: newOrderTotal,
      paid: amountToPay,
      items: {...cart },
      date: new Date().toLocaleString()
    };
    localStorage.setItem('pendingOrder', JSON.stringify(pendingOrder));

    window.open(paystackUrl, '_blank');
    alert('After payment, come back and tap checkout again to send WhatsApp confirmation.');
    return;
  }

  // Process order and update balance
  processOrder(newOrderTotal, amountToPay, paymentMethod, isInstallment);
});

function processOrder(orderTotal, amountPaid, paymentMethod, isInstallment) {
  // Check for pending payment from Paystack
  const pending = localStorage.getItem('pendingOrder');
  if (pending) {
    const p = JSON.parse(pending);
    orderTotal = p.total;
    amountPaid = p.paid;
    isInstallment = true;
    localStorage.removeItem('pendingOrder');
  }

  const newBalance = currentUser.balance + orderTotal - amountPaid;
  currentUser.balance = newBalance;

  // Add to history
  const record = {
    date: new Date().toLocaleString(),
    total: orderTotal,
    paid: amountPaid,
    balance: newBalance
  };
  currentUser.history.push(record);
  saveUser();
  updateBalanceDisplay();
  loadHistory();

  // Build WhatsApp message
  let message = `*New Order - Emmy shoppin*%0A%0A`;

  for (let item in cart) {
    if (cart[item].qty > 0) {
      const itemTotal = cart[item].price * cart[item].qty;
      message += `${item} x${cart[item].qty} = ₦${itemTotal.toLocaleString()}%0A`;
    }
  }

  message += `%0A*Customer:* ${currentUser.name}%0A`;
  message += `*Phone:* ${currentUser.phone}%0A`;
  message += `*This Order: ₦${orderTotal.toLocaleString()}*%0A`;
  message += `*Paid Now: ₦${amountPaid.toLocaleString()}*%0A`;
  message += `*Outstanding Balance: ₦${newBalance.toLocaleString()}*%0A`;

  if (newBalance === 0) {
    message += `%0A*STATUS: ✅ FULLY PAID - READY FOR DELIVERY*%0A`;
  } else {
    message += `%0A*STATUS: ⚠️ PART PAYMENT - Goods delivered when balance is ₦0*%0A`;
  }

  if (paymentMethod === "Bank Transfer") {
    message += `%0A*Pay to:*%0A`;
    message += `Bank: ${BANK_NAME}%0A`;
    message += `Acc No: ${ACCOUNT_NUMBER}%0A`;
    message += `Name: ${ACCOUNT_NAME}%0A`;
  }

  const whatsappURL = `https://api.whatsapp.com/send?phone=${SELLER_NUMBER}&text=${message}`;
  window.open(whatsappURL, '_blank');
  resetCart();
}

// Init
checkLoggedIn();