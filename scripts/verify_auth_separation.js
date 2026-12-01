const http = require('http');

const BASE_URL = 'http://localhost:3000';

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

async function runTests() {
  console.log('====================================================');
  console.log('OZELIS AUTH SEPARATION VERIFICATION TESTS');
  console.log('====================================================\n');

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
    // TEST 1: Open /admin without login -> redirects to /admin/login
    console.log('--- TEST 1: Unauthenticated Admin Access ---');
    const res1 = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/admin',
      method: 'GET',
    });
    const location1 = res1.headers['location'] || '';
    assert(
      (res1.statusCode === 307 || res1.statusCode === 302 || res1.statusCode === 308) &&
        location1.includes('/admin/login'),
      'GET /admin without login redirects to /admin/login',
      `Status: ${res1.statusCode}, Location: ${location1}`
    );

    // TEST 2: Customer OTP rejects admin phone/email
    console.log('\n--- TEST 2: Customer Auth Rejects Admin Account ---');
    const res2a = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/otp/send',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({ phone: '9999999999', mode: 'login' })
    );
    assert(
      res2a.statusCode === 403,
      'Customer OTP send rejects admin phone (9999999999) with 403',
      `Status: ${res2a.statusCode}, Body: ${res2a.body}`
    );

    // TEST 3: Customer Login does not give admin access
    console.log('\n--- TEST 3: Customer Login Isolation ---');
    // Send customer OTP to regular number
    await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/otp/send',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({ phone: '9988776655', mode: 'login' })
    );

    // Verify OTP
    const res3Verify = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/auth/otp/verify',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({
        phone: '9988776655',
        otp: '123456',
        mode: 'login',
      })
    );

    const customerSetCookie = (res3Verify.headers['set-cookie'] || []).join('; ');
    const customerCookieMatch = customerSetCookie.match(/ozelis_session=([^;]+)/);
    const customerCookie = customerCookieMatch ? customerCookieMatch[0] : '';

    assert(
      Boolean(customerCookie),
      'Customer login sets "ozelis_session" cookie',
      `Set-Cookie: ${customerSetCookie}`
    );

    // Customer accesses /admin -> redirected to /admin/login
    const res3Admin = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/admin',
      method: 'GET',
      headers: { Cookie: customerCookie },
    });
    const location3 = res3Admin.headers['location'] || '';
    assert(
      (res3Admin.statusCode === 307 || res3Admin.statusCode === 302) &&
        location3.includes('/admin/login'),
      'Customer cookie accessing /admin redirects to /admin/login',
      `Status: ${res3Admin.statusCode}, Location: ${location3}`
    );

    // Customer accesses /api/admin/orders -> returns 401
    const res3AdminApi = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/orders',
      method: 'GET',
      headers: { Cookie: customerCookie },
    });
    assert(
      res3AdminApi.statusCode === 401,
      'Customer cookie accessing /api/admin/orders returns 401 Unauthorized',
      `Status: ${res3AdminApi.statusCode}`
    );

    // TEST 4: Admin Login works and sets ozelis_admin_session
    console.log('\n--- TEST 4: Dedicated Admin Login ---');
    const res4Login = await request(
      {
        hostname: 'localhost',
        port: 3000,
        path: '/api/admin/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      JSON.stringify({
        email: 'admin@ozelis.com',
        password: 'AdminPassword@2026!',
      })
    );

    const adminSetCookie = (res4Login.headers['set-cookie'] || []).join('; ');
    const adminCookieMatch = adminSetCookie.match(/ozelis_admin_session=([^;]+)/);
    const adminCookie = adminCookieMatch ? adminCookieMatch[0] : '';

    assert(
      res4Login.statusCode === 200 && Boolean(adminCookie),
      'Admin login at /api/admin/auth/login succeeds and sets "ozelis_admin_session"',
      `Status: ${res4Login.statusCode}, Set-Cookie: ${adminSetCookie}`
    );

    // Admin accesses /admin with ozelis_admin_session -> 200 OK
    const res4AdminPage = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/admin',
      method: 'GET',
      headers: { Cookie: adminCookie },
    });
    assert(
      res4AdminPage.statusCode === 200,
      'Admin cookie accesses /admin successfully (200 OK)',
      `Status: ${res4AdminPage.statusCode}`
    );

    // Admin accesses /api/admin/orders -> 200 OK
    const res4AdminApi = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/orders',
      method: 'GET',
      headers: { Cookie: adminCookie },
    });
    assert(
      res4AdminApi.statusCode === 200,
      'Admin cookie accesses /api/admin/orders successfully (200 OK)',
      `Status: ${res4AdminApi.statusCode}`
    );

    // TEST 5: Admin cookie does not log in customer site (/account)
    console.log('\n--- TEST 5: Admin Cookie Isolation from Customer Site ---');
    const res5Account = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/account',
      method: 'GET',
      headers: { Cookie: adminCookie },
    });
    const location5 = res5Account.headers['location'] || '';
    assert(
      (res5Account.statusCode === 307 || res5Account.statusCode === 302) &&
        location5.includes('login=1'),
      'Admin cookie accessing /account redirects to /?login=1 (cannot log into customer site)',
      `Status: ${res5Account.statusCode}, Location: ${location5}`
    );

    // TEST 6: Admin is not shown in customers list
    console.log('\n--- TEST 6: Admin Not Shown in Customers List ---');
    const res6Customers = await request({
      hostname: 'localhost',
      port: 3000,
      path: '/api/admin/customers',
      method: 'GET',
      headers: { Cookie: adminCookie },
    });

    let customersData = {};
    try {
      customersData = JSON.parse(res6Customers.body);
    } catch (e) {}

    const customers = customersData.customers || [];
    const foundAdmin = customers.find(
      (c) =>
        c.email === 'admin@ozelis.com' ||
        c.phone === '9999999999' ||
        c.email === 'admin@ozelis.in'
    );

    assert(
      !foundAdmin,
      'Admin account (admin@ozelis.com / 9999999999) does not appear in customer list',
      `Found: ${JSON.stringify(foundAdmin)}`
    );

    console.log('\n====================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('====================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runTests();
