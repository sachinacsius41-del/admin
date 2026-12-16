
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  LockKeyhole,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { login, clearAuthError } from './authSlice';

const LOGO_URL =
  'https://acsiusdevdemo.com/jermarmonuments/wp-content/uploads/2026/10/logo1-1-75x69.png';

const LoginPage = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  const { isAuthenticated, isLoading, isError, message } = useSelector(
    (state) => state.auth
  );

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  useEffect(() => {
    if (isError && message) {
      toast.error(message);
      dispatch(clearAuthError());
    }
  }, [isError, message, dispatch]);

  if (isAuthenticated) {
    return (
      <Navigate
        to={location.state?.from?.pathname || '/dashboard'}
        replace
      />
    );
  }

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      toast.error('Please enter your email and password.');
      return;
    }

    try {
      await dispatch(
        login({
          email: formData.email.trim(),
          password: formData.password,
        })
      ).unwrap();

      toast.success('Welcome back!');
    } catch {
      // Error notification is handled by Redux state.
    }
  };

  return (
    <main className="min-h-screen bg-[#F8F6F1] lg:grid lg:grid-cols-2">

      {/* LEFT BRAND SECTION */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#40342E] p-14 text-white lg:flex">

        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full border border-white/10" />
        <div className="absolute -right-20 -top-20 h-[350px] w-[350px] rounded-full border border-white/10" />

        <div className="relative z-10">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2">
              <img
                src={LOGO_URL}
                alt="JerMar Monuments"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="font-serif text-2xl tracking-[0.12em]">
                JERMAR
              </p>
              <p className="mt-1 text-[10px] tracking-[0.35em] text-[#C49A70]">
                MONUMENTS, INC.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-8 h-1 w-16 rounded-full bg-[#A37547]" />

          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#C49A70]">
            Administrator Workspace
          </p>

          <h1 className="font-serif text-5xl leading-[1.2]">
            Every memorial
            <br />
            tells a story.
            <br />
            <span className="text-[#C49A70]">
              Manage it with care.
            </span>
          </h1>

          <p className="mt-7 max-w-md text-base leading-8 text-white/65">
            Manage memorial collections, customer enquiries and
            personalized quote requests through your secure
            administration workspace.
          </p>

          <div className="mt-12 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5">
              <ShieldCheck size={21} className="text-[#C49A70]" />
            </div>

            <div>
              <p className="text-sm font-semibold text-white">
                Protected Workspace
              </p>
              <p className="mt-1 text-xs text-white/50">
                Authorized administrator access only
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs tracking-wide text-white/40">
          © {new Date().getFullYear()} JerMar Monuments, Inc. All rights reserved.
        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[440px]">

          {/* MOBILE LOGO */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white p-2 shadow-sm">
              <img
                src={LOGO_URL}
                alt="JerMar Monuments"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <p className="font-serif text-xl tracking-widest text-[#40342E]">
                JERMAR
              </p>
              <p className="mt-1 text-[10px] tracking-[0.3em] text-[#A37547]">
                MONUMENTS, INC.
              </p>
            </div>
          </div>

          {/* LOGIN CARD */}
          <div className="rounded-3xl border border-[#EAE2D7] bg-white p-7 shadow-[0_20px_70px_rgba(64,52,46,0.07)] sm:p-10">

            <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EADF] text-[#A37547]">
              <ShieldCheck size={28} strokeWidth={1.7} />
            </div>

            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#A37547]">
              Administrator Portal
            </p>

            <h2 className="mt-3 font-serif text-4xl text-[#40342E]">
              Welcome back
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#81766D]">
              Sign in to manage your JerMar Monuments dashboard.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-6">

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-[#40342E]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  required
                  className="box-border w-full rounded-xl border border-[#E8DED1] bg-[#FCFBF9] px-4 py-4 text-sm text-[#40342E] outline-none transition placeholder:text-[#B5AAA0] focus:border-[#A37547] focus:bg-white focus:ring-4 focus:ring-[#A37547]/10"
                />
              </div>

              {/* PASSWORD */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-[#40342E]"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    className="box-border w-full rounded-xl border border-[#E8DED1] bg-[#FCFBF9] py-4 pl-4 pr-12 text-sm text-[#40342E] outline-none transition placeholder:text-[#B5AAA0] focus:border-[#A37547] focus:bg-white focus:ring-4 focus:ring-[#A37547]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A99C8E] transition hover:text-[#A37547]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#A37547] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#A37547]/15 transition duration-200 hover:-translate-y-0.5 hover:bg-[#8F623B] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {isLoading ? 'Signing in...' : 'Sign in to Dashboard'}

                {!isLoading && (
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-center gap-2 border-t border-[#F0EBE5] pt-7 text-xs text-[#9A8F84]">
              <LockKeyhole size={14} />
              Secure administrator access
            </div>
          </div>

          <p className="mt-7 text-center text-xs text-[#A99C8E]">
            JerMar Monuments · Administration
          </p>
        </div>
      </section>
    </main>
  );
};

export default LoginPage;
