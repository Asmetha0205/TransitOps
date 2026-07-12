// Role-based access control permissions
export const ROLES = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  DISPATCHER: "Dispatcher",
};

// Define which routes each role can access
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    "dashboard",
    "vehicles",
    "drivers",
    "trips",
    "expenses",
    "fuel",
    "maintenance",
    "reports",
  ],
  [ROLES.MANAGER]: [
    "dashboard",
    "vehicles",
    "drivers",
    "trips",
    "expenses",
    "fuel",
    "maintenance",
    "reports",
  ],
  [ROLES.DISPATCHER]: [
    "dashboard",
    "vehicles",
    "drivers",
    "trips",
    "expenses",
  ],
};

// Navigation items for sidebar - filtered by role
export const NAVIGATION_ITEMS = [
  { name: "Dashboard", href: "/dashboard", route: "dashboard" },
  { name: "Vehicles", href: "/vehicles", route: "vehicles" },
  { name: "Drivers", href: "/drivers", route: "drivers" },
  { name: "Trips", href: "/trips", route: "trips" },
  { name: "Expenses", href: "/expenses", route: "expenses" },
  { name: "Fuel", href: "/fuel", route: "fuel" },
  { name: "Maintenance", href: "/maintenance", route: "maintenance" },
  { name: "Reports", href: "/reports", route: "reports" },
];

/**
 * Check if a role has access to a specific route
 * @param {string} role - User's role
 * @param {string} route - Route to check
 * @returns {boolean} - Whether the role has access
 */
export function hasRoleAccess(role, route) {
  if (!role || !route) return false;
  const permissions = ROLE_PERMISSIONS[role];
  return permissions ? permissions.includes(route) : false;
}

/**
 * Get navigation items filtered by user's role
 * @param {string} role - User's role
 * @returns {Array} - Filtered navigation items
 */
export function getNavigationByRole(role) {
  if (!role) return [];
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return [];
  
  return NAVIGATION_ITEMS.filter((item) => permissions.includes(item.route));
}
