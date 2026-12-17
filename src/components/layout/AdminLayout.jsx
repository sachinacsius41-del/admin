
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeSidebar = () => {
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#F9F6F1]">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={closeSidebar}
      />

      {/* Main section starts beside the fixed sidebar */}
      <div className="min-h-screen min-w-0 w-full lg:ml-72 lg:w-[calc(100%-18rem)]">

        <Topbar
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="min-h-[calc(100vh-76px)] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-gray-100 bg-white px-6 py-5 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} JerMar Monuments. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
