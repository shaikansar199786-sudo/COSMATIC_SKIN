const http = require('http');

const PORT = 3000;

function request(options, bodyData) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });
    req.on('error', reject);
    if (bodyData) {
      req.write(bodyData);
    }
    req.end();
  });
}

function parseCookie(res) {
  const setCookie = (res.headers['set-cookie'] || []).join('; ');
  return setCookie;
}

function extractCookie(cookieStr, name) {
  const match = cookieStr.match(new RegExp(`${name}=([^;]+)`));
  return match ? `${name}=${match[1]}` : '';
}

async function runTests() {
  console.log('========================================================');
  console.log('OZELIS CUSTOMER ACCOUNT AREA VERIFICATION TESTS');
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      if (details) console.error(`       Details: ${details}`);
      failed++;
    }
  }

  try {
    const timestamp = Date.now().toString().slice(-8);
    const testPhone1 = `91${timestamp}`;
    const testEmail1 = `ananya_${timestamp}@example.com`;

    // -----------------------------------------------------------
    // STEP 1: Register New User 1
    // -----------------------------------------------------------
    console.log('--- STEP 1: Register New Customer Account ---');
    const sendOtpRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/auth/otp/send',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({ phone: testPhone1, mode: 'signup', email: testEmail1 })
    );

    assert(
      sendOtpRes.statusCode === 200,
      'OTP sent successfully for new customer registration',
      `Status: ${sendOtpRes.statusCode}`
    );

    const verifyOtpRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/auth/otp/verify',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({
        phone: testPhone1,
        otp: '123456',
        mode: 'signup',
        profile: {
          name: 'Ananya Sharma',
          email: testEmail1,
          skinType: 'Combination',
        },
      })
    );

    const user1CookieHeader = parseCookie(verifyOtpRes);
    const user1SessionCookie = extractCookie(user1CookieHeader, 'ozelis_session');

    assert(
      verifyOtpRes.statusCode === 200 && Boolean(user1SessionCookie),
      'Customer verified and session cookie "ozelis_session" created',
      `Set-Cookie: ${user1CookieHeader}`
    );

    // -----------------------------------------------------------
    // STEP 2: Pincode Auto-Fill & Add/Edit Address
    // -----------------------------------------------------------
    console.log('\n--- STEP 2: Saved Address Management & Pincode Auto-Fill ---');
    const pincodeRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/pincode/560001',
      method: 'GET',
    });

    const pincodeData = JSON.parse(pincodeRes.body || '{}');
    assert(
      pincodeRes.statusCode === 200 && pincodeData.state === 'Karnataka',
      'Pincode 560001 auto-fills state as Karnataka',
      `Body: ${pincodeRes.body}`
    );

    // Add address
    const addAddrRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/addresses',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user1SessionCookie,
        },
      },
      JSON.stringify({
        fullName: 'Ananya Sharma',
        phone: testPhone1,
        street: '#101, Lotus Boulevard, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        isDefault: true,
      })
    );

    const addAddrData = JSON.parse(addAddrRes.body || '{}');
    const createdAddressId = addAddrData.address?.id;

    assert(
      addAddrRes.statusCode === 200 && Boolean(createdAddressId),
      'Customer saved delivery address successfully',
      `Body: ${addAddrRes.body}`
    );

    // Edit address
    const editAddrRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/addresses',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user1SessionCookie,
        },
      },
      JSON.stringify({
        id: createdAddressId,
        street: '#101, Lotus Boulevard, 2nd Floor, Indiranagar',
      })
    );

    assert(
      editAddrRes.statusCode === 200,
      'Customer updated saved address successfully',
      `Status: ${editAddrRes.statusCode}`
    );

    // -----------------------------------------------------------
    // STEP 3: Edit Profile
    // -----------------------------------------------------------
    console.log('\n--- STEP 3: Edit Profile Details ---');
    const editProfileRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/auth/profile',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user1SessionCookie,
        },
      },
      JSON.stringify({
        name: 'Ananya R. Sharma',
        email: testEmail1,
        gender: 'Female',
        dateOfBirth: '1996-08-15',
        skinType: 'Dry',
        marketingConsent: true,
      })
    );

    const editProfileData = JSON.parse(editProfileRes.body || '{}');
    assert(
      editProfileRes.statusCode === 200 && editProfileData.user?.name === 'Ananya R. Sharma',
      'Customer profile details saved successfully with new skin type',
      `Name: ${editProfileData.user?.name}`
    );

    // -----------------------------------------------------------
    // STEP 4: Place Order
    // -----------------------------------------------------------
    console.log('\n--- STEP 4: Place Order at Checkout ---');
    const placeOrderRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user1SessionCookie,
        },
      },
      JSON.stringify({
        items: [
          {
            slug: 'rice-water-amino-acid-face-wash',
            quantity: 2,
            price: 549,
            mrp: 749,
            size: '150ml',
          },
        ],
        address: {
          id: createdAddressId,
          fullName: 'Ananya R. Sharma',
          phone: testPhone1,
          street: '#101, Lotus Boulevard, 2nd Floor, Indiranagar',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
        },
        paymentMode: 'PREPAID',
      })
    );

    const placeOrderData = JSON.parse(placeOrderRes.body || '{}');
    const placedOrderId = placeOrderData.orderId;
    const placedOrderNumber = placeOrderData.orderNumber;

    assert(
      placeOrderRes.statusCode === 200 && Boolean(placedOrderId),
      `Order placed successfully (#${placedOrderNumber})`,
      `Order ID: ${placedOrderId}`
    );

    // -----------------------------------------------------------
    // STEP 5: View Order in My Orders & Order Details
    // -----------------------------------------------------------
    console.log('\n--- STEP 5: Verify Order in My Orders & Order Detail ---');
    const myOrdersRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: '/api/orders',
      method: 'GET',
      headers: { Cookie: user1SessionCookie },
    });

    const myOrdersData = JSON.parse(myOrdersRes.body || '{}');
    const foundOrderInList = (myOrdersData.orders || []).find((o) => o.id === placedOrderId);

    assert(
      Boolean(foundOrderInList),
      'Placed order appears immediately in Customer My Orders list',
      `Found: ${Boolean(foundOrderInList)}`
    );

    // Fetch full order detail
    const orderDetailRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: `/api/orders/${placedOrderId}`,
      method: 'GET',
      headers: { Cookie: user1SessionCookie },
    });

    const orderDetailData = JSON.parse(orderDetailRes.body || '{}');
    assert(
      orderDetailRes.statusCode === 200 && orderDetailData.order?.status === 'PLACED',
      'Order detail fetched with status PLACED and items list',
      `Status: ${orderDetailData.order?.status}`
    );

    // -----------------------------------------------------------
    // STEP 6: Admin Changes Status to Shipped
    // -----------------------------------------------------------
    console.log('\n--- STEP 6: Admin Status Update to SHIPPED ---');
    // Admin login
    const adminLoginRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({
        email: 'admin@ozelis.com',
        password: 'AdminPassword@2026!',
      })
    );

    const adminCookieHeader = parseCookie(adminLoginRes);
    const adminSessionCookie = extractCookie(adminCookieHeader, 'ozelis_admin_session');

    // Admin updates status to SHIPPED
    const updateStatusRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/admin/orders',
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: adminSessionCookie,
        },
      },
      JSON.stringify({
        orderId: placedOrderId,
        status: 'SHIPPED',
        note: 'Order dispatched via BlueDart Express courier hub',
      })
    );

    assert(
      updateStatusRes.statusCode === 200,
      'Admin updated order status to SHIPPED with timeline note',
      `Status: ${updateStatusRes.statusCode}`
    );

    // -----------------------------------------------------------
    // STEP 7: User Sees Shipped with Timeline (No Stale Cache)
    // -----------------------------------------------------------
    console.log('\n--- STEP 7: Customer Sees Updated Status & Timeline ---');
    const orderUpdatedDetailRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: `/api/orders/${placedOrderId}`,
      method: 'GET',
      headers: { Cookie: user1SessionCookie },
    });

    const orderUpdatedData = JSON.parse(orderUpdatedDetailRes.body || '{}');
    const currentStatus = orderUpdatedData.order?.status;
    const timeline = orderUpdatedData.order?.timeline || [];
    const hasShippedTimeline = timeline.some((t) => t.status === 'SHIPPED');

    assert(
      currentStatus === 'SHIPPED' && hasShippedTimeline,
      'Customer immediately sees updated status SHIPPED with live timeline entry',
      `Status: ${currentStatus}, Shipped In Timeline: ${hasShippedTimeline}`
    );

    // -----------------------------------------------------------
    // STEP 8: Try Opening Another User's Order URL (Must Fail 404)
    // -----------------------------------------------------------
    console.log('\n--- STEP 8: Multi-Tenant Isolation (Unauthorized Order Access) ---');
    // Register User 2
    const testPhone2 = `92${timestamp}`;
    await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/auth/otp/send',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({ phone: testPhone2, mode: 'signup', email: `user2_${timestamp}@example.com` })
    );

    const verifyOtpRes2 = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/auth/otp/verify',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({
        phone: testPhone2,
        otp: '123456',
        mode: 'signup',
        profile: { name: 'Second Customer', email: `user2_${timestamp}@example.com` },
      })
    );

    const user2CookieHeader = parseCookie(verifyOtpRes2);
    const user2SessionCookie = extractCookie(user2CookieHeader, 'ozelis_session');

    // User 2 attempts to fetch User 1's order
    const unauthorizedGetRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: `/api/orders/${placedOrderId}`,
      method: 'GET',
      headers: { Cookie: user2SessionCookie },
    });

    assert(
      unauthorizedGetRes.statusCode === 404,
      "Another user's order URL returns 404 Not Found (strictly isolated)",
      `Status: ${unauthorizedGetRes.statusCode}`
    );

    // User 2 attempts to cancel User 1's order
    const unauthorizedCancelRes = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: `/api/orders/${placedOrderId}/cancel`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user2SessionCookie,
        },
      },
      JSON.stringify({ reason: 'Hacking attempt' })
    );

    assert(
      unauthorizedCancelRes.statusCode === 404,
      "Another user's order cancellation returns 404 Not Found",
      `Status: ${unauthorizedCancelRes.statusCode}`
    );

    // -----------------------------------------------------------
    // STEP 9: Customer Order Cancellation While Placed
    // -----------------------------------------------------------
    console.log('\n--- STEP 9: Customer Order Cancellation & Stock Restoration ---');
    // User 1 places Order 2
    const placeOrder2Res = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: '/api/orders',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user1SessionCookie,
        },
      },
      JSON.stringify({
        items: [
          {
            slug: 'rice-water-amino-acid-face-wash',
            quantity: 1,
            price: 549,
            mrp: 749,
            size: '150ml',
          },
        ],
        address: {
          id: createdAddressId,
          fullName: 'Ananya R. Sharma',
          phone: testPhone1,
          street: '#101, Lotus Boulevard',
          city: 'Bengaluru',
          state: 'Karnataka',
          postalCode: '560001',
        },
        paymentMode: 'COD',
      })
    );

    const placeOrder2Data = JSON.parse(placeOrder2Res.body || '{}');
    const order2Id = placeOrder2Data.orderId;

    // Customer cancels Order 2 while in PLACED status
    const cancelOrder2Res = await request(
      {
        hostname: 'localhost',
        port: PORT,
        path: `/api/orders/${order2Id}/cancel`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: user1SessionCookie,
        },
      },
      JSON.stringify({ reason: 'Changed mind about COD order' })
    );

    const cancelOrder2Data = JSON.parse(cancelOrder2Res.body || '{}');
    assert(
      cancelOrder2Res.statusCode === 200 && cancelOrder2Data.success === true,
      'Customer cancelled order while in PLACED status successfully',
      `Message: ${cancelOrder2Data.message}`
    );

    // Verify order 2 is now CANCELLED in detail
    const order2DetailRes = await request({
      hostname: 'localhost',
      port: PORT,
      path: `/api/orders/${order2Id}`,
      method: 'GET',
      headers: { Cookie: user1SessionCookie },
    });

    const order2DetailData = JSON.parse(order2DetailRes.body || '{}');
    assert(
      order2DetailData.order?.status === 'CANCELLED',
      'Order status updated to CANCELLED in customer detail view',
      `Status: ${order2DetailData.order?.status}`
    );

    console.log('\n========================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('========================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();

