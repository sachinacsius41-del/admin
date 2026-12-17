import { NavLink } from 'react-router-dom';

import {
  LayoutDashboard,
  Package,
  Tags,
  FileText,
  MessageSquare,
  Settings,
  X,
} from 'lucide-react';

const LOGO_URL =
  'https://acsiusdevdemo.com/jermarmonuments/wp-content/uploads/2026/10/logo1-1-75x69.png';

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Products', path: '/products', icon: Package },
  { label: 'Categories', path: '/categories', icon: Tags },
  { label: 'Quote Requests', path: '/quotes', icon: FileText },
  { label: 'Contact Messages', path: '/contacts', icon: MessageSquare },
  { label: 'Settings', path: '/settings', icon: Settings },
];

const SIDEBAR_BG = '#F8F6F1';
const PRIMARY = '#A37547';
const DARK = '#5B4634';
const HOVER = '#EFE6DA';

const Sidebar = ({ mobileOpen = false, onClose }) => {
  return (
    <>
      {/* DESKTOP SIDEBAR - FIXED LEFT */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden h-screen w-72 shrink-0 flex-col border-r lg:flex"
        style={{
          backgroundColor: SIDEBAR_BG,
          color: DARK,
          borderColor: '#E8DED1',
        }}
      >
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">

          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="absolute inset-0 bg-black/40"
          />

          <aside
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col shadow-2xl"
            style={{
              backgroundColor: SIDEBAR_BG,
              color: DARK,
            }}
          >
            <div className="flex justify-end px-5 pt-4">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sidebar"
                className="rounded-lg p-2 transition hover:bg-[#EFE6DA]"
                style={{ color: DARK }}
              >
                <X size={21} />
              </button>
            </div>

            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  );
};

const SidebarContent = ({ onNavigate }) => {
  return (
    <>
      {/* BRAND HEADER */}
      <div
        className="border-b px-6 py-7"
        style={{ borderColor: '#E8DED1' }}
      >
        <div className="flex items-center gap-3">
          <img
            src={LOGO_URL}
            alt="JerMar Monuments"
            className="h-[58px] w-[58px] shrink-0 object-contain"
          />

          <div>
            <h2
              className="font-serif text-2xl font-semibold tracking-[0.12em]"
              style={{
                color: DARK,
                margin: 0,
                lineHeight: 1.2,
              }}
            >
              JERMAR
            </h2>

            <p
              className="mt-1 text-[10px] font-semibold tracking-[0.3em]"
              style={{
                color: PRIMARY,
                marginBottom: 0,
              }}
            >
              MONUMENTS
            </p>
          </div>
        </div>

        <p
          className="mt-7 text-[10px] font-bold uppercase tracking-[0.25em]"
          style={{
            color: '#8A7968',
            marginBottom: 0,
          }}
        >
          Administration
        </p>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '14px 16px',
                borderRadius: '12px',
                backgroundColor: isActive ? PRIMARY : 'transparent',
                color: isActive ? '#FFFFFF' : DARK,
                fontSize: '14px',
                fontWeight: 700,
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                boxShadow: isActive
                  ? '0 5px 14px rgba(163,117,71,0.20)'
                  : 'none',
              })}
              onMouseEnter={(event) => {
                if (!event.currentTarget.getAttribute('aria-current')) {
                  event.currentTarget.style.backgroundColor = HOVER;
                }
              }}
              onMouseLeave={(event) => {
                if (!event.currentTarget.getAttribute('aria-current')) {
                  event.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* FOOTER */}
      <div
        className="border-t px-6 py-5"
        style={{ borderColor: '#E8DED1' }}
      >
        <p
          className="text-xs font-bold"
          style={{
            color: DARK,
            margin: 0,
          }}
        >
          JerMar Monuments
        </p>

        <p
          className="mt-1 text-xs"
          style={{
            color: '#8A7968',
            marginBottom: 0,
          }}
        >
          Admin Dashboard
        </p>
      </div>
    </>
  );
};

export default Sidebar;