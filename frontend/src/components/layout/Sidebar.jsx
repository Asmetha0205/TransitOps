import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Car,
  Users,
  MapPin,
  DollarSign,
  Fuel,
  Wrench,
  BarChart3,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { authService } from "@/services/authService";
import { getNavigationByRole } from "@/config/rolePermissions";

// Icon mapping for navigation items
const iconMap = {
  dashboard: LayoutDashboard,
  vehicles: Car,
  drivers: Users,
  trips: MapPin,
  expenses: DollarSign,
  fuel: Fuel,
  maintenance: Wrench,
  reports: BarChart3,
};

function Sidebar({ isOpen, onClose, isMobile }) {
  const location = useLocation();
  const user = authService.getUser();
  const userRole = user?.role;

  // Get navigation items filtered by user's role
  const navigation = getNavigationByRole(userRole);

  const handleLogout = () => {
    authService.logout();
    window.location.href = "/login";
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-50 h-screen w-64 bg-white dark:bg-slate-900 border-r border-border transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isMobile ? "lg:hidden" : "hidden lg:block"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10">
                <Car className="w-5 h-5 text-primary" />
              </div>
              <span className="text-lg font-semibold">TransitOps</span>
            </div>
            {isMobile && (
              <button
                onClick={onClose}
                className="lg:hidden p-2 rounded-md hover:bg-accent"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = iconMap[item.route];
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  onClick={isMobile ? onClose : undefined}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* User info & Logout */}
          <div className="px-4 py-4 border-t border-border">
            <div className="mb-3 px-3">
              <p className="text-sm font-medium">{user?.full_name || "User"}</p>
              <p className="text-xs text-muted-foreground">{user?.role || "Dispatcher"}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
