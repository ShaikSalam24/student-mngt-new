
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserCheck,
  UserRound,
  BookOpen,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  X,
} from "lucide-react";


const menuItems = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { name: "Users", path: "/admin/users", icon: UserRound },
      { name: "Admissions", path: "/admin/admissions", icon: ClipboardList },
    ],
  },
  {
    title: "ACADEMICS",
    items: [
      { name: "Students", path: "/admin/students", icon: GraduationCap },
      { name: "Faculty", path: "/admin/faculty", icon: UserCheck },
      { name: "Parents", path: "/admin/parents", icon: Users },
      { name: "Courses", path: "/admin/courses", icon: BookOpen },
      { name: "Programs", path: "/admin/programs", icon: GraduationCap },
      { name: "Departments", path: "/admin/departments", icon: Building2 },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Attendance", path: "/admin/attendance", icon: CalendarCheck },
      { name: "Examinations", path: "/admin/examinations", icon: ClipboardList },
      { name: "Fees & Payments", path: "/admin/fees", icon: CreditCard },
      { name: "Notifications", path: "/admin/notifications", icon: Bell },
      { name: "Reports", path: "/admin/reports", icon: BarChart3 },
    ],
  },
];

function AdminSidebar({ isOpen = true, onClose, onCollapse, collapsed = false }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0B1F3A] text-white transition-all duration-300
      ${collapsed ? "w-20" : "w-72"}
      ${isOpen ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0`}
    >
      {/* Logo */}
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-amber-400 p-2.5 text-[#0B1F3A]">
            <GraduationCap size={25} />
          </div>

          {!collapsed && (
            <div>
              <h2 className="text-xl font-bold tracking-wide">UNIVERA</h2>
              <p className="text-[10px] tracking-widest text-slate-400">
                ADMINISTRATION
              </p>
            </div>
          )}
        </div>

        <button onClick={onClose} className="lg:hidden">
          <X size={20} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
        {menuItems.map((group) => (
          <div key={group.title}>
            {!collapsed && (
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-slate-500">
                {group.title}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/admin"}
                    onClick={onClose}
                    title={collapsed ? item.name : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        isActive
                          ? "bg-amber-400 text-[#0B1F3A] shadow-lg shadow-amber-900/20"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      } ${collapsed ? "justify-center" : ""}`
                    }
                  >
                    <Icon size={19} />
                    {!collapsed && <span>{item.name}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="border-t border-white/10 p-4">
        <NavLink
          to="/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/10"
        >
          <Settings size={19} />
          {!collapsed && "Settings"}
        </NavLink>

        <button
          onClick={onCollapse}
          className="mt-2 hidden w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 hover:bg-white/10 lg:flex"
        >
          <ChevronLeft
            size={19}
            className={collapsed ? "rotate-180" : ""}
          />
          {!collapsed && "Collapse Sidebar"}
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
