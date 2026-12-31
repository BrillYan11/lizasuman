import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addToCart,
  buildOrderPayload,
  calculateCartTotal,
  checkSpamGuard,
  countCartItems,
  extractPhPhoneDigits,
  formatFullName,
  formatPhPhone,
  getStaffNavAccess,
  isValidPhPhone,
  nextOrderStatus,
  removeFromCart,
  updateCartQuantity,
  validateAuthInput,
  validateDeliveryDetails,
  validateProductInput,
} from '../lib/orderLogic.ts';

const plain = {
  id: 'p1',
  name: 'Plain Suman',
  description: null,
  price: 65.5,
  stock_quantity: 2,
};

const ube = {
  id: 'p2',
  name: 'Ube Suman',
  description: null,
  price: 85,
  stock_quantity: 5,
};

test('cart add, stock cap, quantity update, and removal', () => {
  let cart = addToCart([], plain);
  cart = addToCart(cart, plain);
  cart = addToCart(cart, plain); // capped at stock_quantity=2
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);

  cart = addToCart(cart, ube);
  assert.equal(countCartItems(cart), 3);
  assert.equal(calculateCartTotal(cart), 216);

  cart = updateCartQuantity(cart, 'p1', -2);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].product.id, 'p2');

  cart = removeFromCart(cart, 'p2');
  assert.equal(cart.length, 0);
});

test('zero stock product is ignored on add', () => {
  const soldOut = { ...plain, stock_quantity: 0 };
  assert.deepEqual(addToCart([], soldOut), []);
});

test('delivery validation and order payload snapshot', () => {
  assert.ok(validateDeliveryDetails({ address: '123', phone: '+639171234567' }));
  assert.ok(validateDeliveryDetails({ address: '123 Rizal St', phone: '09171234567' }));
  assert.ok(validateDeliveryDetails({ address: '123 Rizal St', phone: '+63917123' }));
  assert.ok(
    validateDeliveryDetails({ address: '123 Rizal St', phone: '+639171234567', lat: 99 })
  );
  assert.equal(
    validateDeliveryDetails({
      address: '123 Rizal St, Makati',
      phone: '+639171234567',
      lat: 14.5547,
      lng: 121.0244,
    }),
    null
  );

  const cart = addToCart(addToCart([], plain), ube);
  const payload = buildOrderPayload('user-1', cart, {
    address: '  123 Rizal St, Makati  ',
    phone: '+639171234567',
    lat: 14.5547,
    lng: 121.0244,
  });

  assert.equal(payload.order.status, 'pending');
  assert.equal(payload.order.total_price, 150.5);
  assert.equal(payload.order.delivery_address, '123 Rizal St, Makati');
  assert.deepEqual(payload.items, [
    { product_id: 'p1', quantity: 1, price: 65.5 },
    { product_id: 'p2', quantity: 1, price: 85 },
  ]);
});

test('order status progression', () => {
  assert.equal(nextOrderStatus('pending'), 'confirmed');
  assert.equal(nextOrderStatus('confirmed'), 'delivering');
  assert.equal(nextOrderStatus('delivering'), 'delivered');
  assert.equal(nextOrderStatus('delivered'), null);
  assert.equal(nextOrderStatus('cancelled'), null);
});

test('auth, product, and spam guard validation', () => {
  assert.equal(
    formatFullName({ lastName: 'Dela Cruz', firstName: 'Juan', middleInitial: 'm' }),
    'Dela Cruz, Juan M.'
  );
  assert.equal(formatFullName({ lastName: 'Reyes', firstName: 'Liza' }), 'Reyes, Liza');

  assert.equal(extractPhPhoneDigits('+639171234567'), '171234567');
  assert.equal(extractPhPhoneDigits('0917-123-4567'), '171234567');
  assert.equal(formatPhPhone('171234567'), '+639171234567');
  assert.equal(isValidPhPhone('+639171234567'), true);
  assert.equal(isValidPhPhone('+63917123'), false);

  assert.ok(validateAuthInput({ mode: 'signin', email: 'bad-email', password: 'password1' }));
  assert.ok(validateAuthInput({ mode: 'signin', email: 'a@b.com', password: '123' }));
  assert.equal(validateAuthInput({ mode: 'signin', email: 'a@b.com', password: 'secret1' }), null);
  assert.ok(
    validateAuthInput({
      mode: 'signup',
      email: 'a@b.com',
      password: 'secret1',
      lastName: 'A',
      firstName: 'Liza',
    })
  );
  assert.ok(
    validateAuthInput({
      mode: 'signup',
      email: 'a@b.com',
      password: 'secret1',
      lastName: 'Cruz',
      firstName: 'Liza',
      phone: '+639123',
    })
  );
  assert.ok(
    validateAuthInput({
      mode: 'signup',
      email: 'a@b.com',
      password: 'secret1',
      confirmPassword: 'wrong',
      lastName: 'Cruz',
      firstName: 'Liza',
      phone: '+639171234567',
    })
  );
  assert.equal(
    validateAuthInput({
      mode: 'signup',
      email: 'a@b.com',
      password: 'secret1',
      confirmPassword: 'secret1',
      lastName: 'Cruz',
      firstName: 'Liza',
      middleInitial: 'A',
      phone: '+639171234567',
    }),
    null
  );

  assert.ok(validateProductInput({ name: 'X', price: 50, stock: 5 }));
  assert.ok(validateProductInput({ name: 'Ube Suman', price: 0, stock: 5 }));
  assert.ok(validateProductInput({ name: 'Ube Suman', price: 85, stock: -1 }));
  assert.ok(validateProductInput({ name: 'Ube Suman', price: 85, stock: 1.5 }));
  assert.equal(validateProductInput({ name: 'Ube Suman', price: 85, stock: 10 }), null);

  assert.ok(checkSpamGuard('http://spam.bot', 0, 10000));
  assert.ok(checkSpamGuard('', 9000, 10000, 2500));
  assert.equal(checkSpamGuard('', 7000, 10000, 2500), null);
});

test('staff navigation is hidden for guests and customers, visible for delivery and vendor', () => {
  assert.deepEqual(getStaffNavAccess(null), { showDelivery: false, showVendor: false });
  assert.deepEqual(getStaffNavAccess('customer'), { showDelivery: false, showVendor: false });
  assert.deepEqual(getStaffNavAccess('delivery'), { showDelivery: true, showVendor: false });
  assert.deepEqual(getStaffNavAccess('vendor'), { showDelivery: true, showVendor: true });
});
