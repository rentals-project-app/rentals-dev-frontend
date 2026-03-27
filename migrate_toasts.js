const fs = require('fs');
const path = require('path');

const files = [
  'components/pages/Maintenance/Maintenance.jsx',
  'components/pages/UserProfiles/UserProfiles.jsx',
  'components/pages/Tenants/Tenants.jsx',
  'components/pages/Settings/Settings.jsx',
  'components/pages/Rooms/Rooms.jsx',
  'components/pages/Roles/Roles.jsx',
  'components/pages/Payments/Payments.jsx',
  'components/pages/Permissions/Permissions.jsx',
  'components/pages/Invoices/Invoices.jsx',
  'components/pages/Buildings/Buildings.jsx',
  'components/pages/Auth/Register.jsx',
  'components/pages/Auth/ResetPassword.jsx',
  'components/pages/Auth/ForgotPassword.jsx',
  'components/pages/Auth/Login.jsx',
  'components/pages/Bookings/Bookings.jsx',
  'components/pages/Contracts/Contracts.jsx'
];

const basePath = 'd:/Rentals-dev/frontend/src';

files.forEach(file => {
  const fullPath = path.join(basePath, file);
  if (!fs.existsSync(fullPath)) return;

  let content = fs.readFileSync(fullPath, 'utf8');

  // Replace import
  content = content.replace(/import\s+{\s*useToast\s*}\s+from\s+['"].*ToastContext['"];/g, (match) => {
    return match.replace('useToast', 'useNotification').replace('ToastContext', 'NotificationContext');
  });

  // Replace hook usage
  content = content.replace(/const\s+{\s*showToast\s*}\s*=\s*useToast\(\);/g, 'const { notify } = useNotification();');

  // Replace function calls
  content = content.replace(/showToast\(/g, 'notify(');

  fs.writeFileSync(fullPath, content);
  console.log(`Migrated ${file}`);
});
