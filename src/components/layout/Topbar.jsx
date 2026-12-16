
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';

import { logout } from '../../features/auth/authSlice';

const Topbar = ({ onMenuClick }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const admin = useSelector((state) => state.auth.admin);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  const adminName = admin?.name || 'Administrator';

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-7 lg:px-9">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={23} />
        </button>

        <div>
          <p className="text-xs text-gray-400">JerMar Monuments</p>
          <h2 className="text-sm font-semibold text-[#471d2c] sm:text-base">
            Administration Panel
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-3 sm:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5eee5] text-[#a37547]">
            <UserCircle size={23} />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#471d2c]">
              {adminName}
            </p>
            <p className="text-xs text-gray-400">Administrator</p>
          </div>
        </div>

        <div className="hidden h-9 w-px bg-gray-200 sm:block" />

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-4"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
