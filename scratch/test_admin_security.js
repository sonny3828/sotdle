// Test simulation of isSotdleAdmin logic
function testAdminLogic(hostname, urlParams, sessionUser) {
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '';

  const SOTDLE_ADMIN_UIDS = ['5bfbf445-5f28-4a07-8c2e-6868dd3196c6'];
  const SOTDLE_ADMIN_EMAILS = ['admin@sotdle.com'];

  function isUserAdmin(u) {
    if (!u) return false;
    if (u.id && SOTDLE_ADMIN_UIDS.includes(u.id)) return true;
    if (u.email && SOTDLE_ADMIN_EMAILS.map(e => e.toLowerCase()).includes(u.email.toLowerCase())) return true;
    if (u.user_metadata?.role === 'admin' || u.app_metadata?.role === 'admin' || u.user_metadata?.is_admin === true) return true;
    return false;
  }

  if (isLocal) return true;
  if (sessionUser && isUserAdmin(sessionUser)) return true;
  return false;
}

console.log("1. Localhost without login:", testAdminLogic('localhost', '?test=1', null)); // true
console.log("2. Live site stranger typing ?admin=1:", testAdminLogic('sotdle.fr', '?admin=1', null)); // false
console.log("3. Live site regular player logged in:", testAdminLogic('sotdle.fr', '?test=1', { id: 'regular-user-uuid', email: 'player@gmail.com' })); // false
console.log("4. Live site admin logged in (UID):", testAdminLogic('sotdle.fr', '?test=1', { id: '5bfbf445-5f28-4a07-8c2e-6868dd3196c6' })); // true
console.log("5. Live site admin logged in (Email):", testAdminLogic('sotdle.fr', '?test=1', { id: 'new-admin-uuid', email: 'admin@sotdle.com' })); // true
console.log("6. Live site admin logged in (Metadata role):", testAdminLogic('sotdle.fr', '?test=1', { id: 'third-admin', user_metadata: { role: 'admin' } })); // true
