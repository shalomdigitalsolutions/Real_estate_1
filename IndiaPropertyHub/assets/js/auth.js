/* ==========================================================================
   IndiaPropertyHub - Demo Authentication & Session Helper
   IMPORTANT: Frontend prototype using LocalStorage only (not production auth).
   ========================================================================== */

(function (global) {
  'use strict';

  function getSession() {
    return global.IPHStore.getAll().session || null;
  }

  function setSession(user) {
    const store = global.IPHStore.getAll();
    store.session = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      city: user.city || 'Hyderabad',
      state: user.state || 'Telangana',
      businessName: user.businessName || '',
      rera: user.rera || '',
      plan: user.plan || 'Starter Owner'
    };
    global.IPHStore.saveAll(store);
    return store.session;
  }

  function logout() {
    const store = global.IPHStore.getAll();
    store.session = null;
    global.IPHStore.saveAll(store);
  }

  function login(emailOrPhone, password) {
    const store = global.IPHStore.getAll();
    const input = (emailOrPhone || '').trim().toLowerCase();
    const user = store.users.find(u =>
      (u.email.toLowerCase() === input || u.phone.replace(/\s+/g, '') === input.replace(/\s+/g, '')) &&
      u.password === password
    );
    if (!user) {
      return { ok: false, message: 'Invalid email/mobile or password for demo accounts.' };
    }
    if (user.status === 'blocked' || user.status === 'suspended') {
      return { ok: false, message: 'This demo account is currently blocked by Super Admin.' };
    }
    const session = setSession(user);
    global.IPHStore.logActivity(user.name, `Demo login (${user.role})`);
    return { ok: true, user: session };
  }

  function quickDemoLogin(role) {
    const store = global.IPHStore.getAll();
    const user = store.users.find(u => u.role === role);
    if (!user) return { ok: false, message: 'Demo user not found.' };
    const session = setSession(user);
    global.IPHStore.logActivity(user.name, `Quick demo login (${role})`);
    return { ok: true, user: session };
  }

  function validateIndianPhone(phone) {
    const cleaned = (phone || '').replace(/[\s-]/g, '');
    return /^(\+91)?[6-9]\d{9}$/.test(cleaned);
  }

  function register(payload) {
    const store = global.IPHStore.getAll();
    const email = (payload.email || '').trim().toLowerCase();
    if (!email || !payload.name || !payload.password) {
      return { ok: false, message: 'Please fill all required fields.' };
    }
    if (!validateIndianPhone(payload.phone)) {
      return { ok: false, message: 'Enter a valid 10-digit Indian mobile number (+91).' };
    }
    if (store.users.some(u => u.email.toLowerCase() === email)) {
      return { ok: false, message: 'An account with this email already exists in LocalStorage.' };
    }
    const newUser = {
      id: 'USR-' + Date.now(),
      name: payload.name.trim(),
      email: email,
      phone: payload.phone.startsWith('+91') ? payload.phone.trim() : '+91 ' + payload.phone.replace(/^0+/, '').trim(),
      password: payload.password,
      role: payload.role || 'customer',
      accountType: payload.accountType || 'Customer',
      businessName: payload.businessName || '',
      city: payload.city || 'Hyderabad',
      state: payload.state || 'Telangana',
      rera: payload.rera || '',
      status: 'active',
      plan: payload.role === 'agent' ? 'Starter Owner' : undefined,
      joinedAt: global.IPHStore.nowDDMMYYYY()
    };
    store.users.push(newUser);
    if (newUser.role === 'agent') {
      store.agents.push({
        id: 'AGT-' + Date.now().toString().slice(-4),
        name: newUser.name,
        company: newUser.businessName || 'Independent Owner / Advisor',
        city: newUser.city,
        state: newUser.state,
        phone: newUser.phone,
        email: newUser.email,
        rera: newUser.rera || 'Pending RERA',
        experience: 'New Member',
        rating: 4.5,
        dealsClosed: 0,
        status: 'pending',
        speciality: `${newUser.city} Residential & Commercial`
      });
    }
    global.IPHStore.saveAll(store);
    const session = setSession(newUser);
    global.IPHStore.logActivity(newUser.name, `Registered new demo ${newUser.role} account`);
    return { ok: true, user: session };
  }

  function getDashboardUrl(role) {
    const prefix = global.IPHUI.basePrefix();
    if (role === 'admin') return prefix + 'admin/index.html';
    if (role === 'agent') return prefix + 'agent/dashboard.html';
    return prefix + 'customer/dashboard.html';
  }

  global.IPHAuth = {
    getSession,
    setSession,
    logout,
    login,
    quickDemoLogin,
    register,
    validateIndianPhone,
    getDashboardUrl
  };
})(window);
