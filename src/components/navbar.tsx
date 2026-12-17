
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

import {
  HiWrenchScrewdriver,
  HiChevronDown,
  HiBars3,
  HiXMark,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineUserCircle,
  HiOutlineWrench,
  HiOutlineArrowRightOnRectangle,
} from "react-icons/hi2";

import { MdOutlineDashboard } from "react-icons/md";
import toast from "react-hot-toast";

import { authClient } from "@/lib/auth/auth-client";
import { signInHref, signUpHref } from "@/lib/auth/callback";
import { useThemeDark, applyTheme } from "@/lib/theme";

const links = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "How It Works", href: "/#howFixMateWork" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement | null>(null);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const dark = useThemeDark();

  const isHome = pathname === "/";

  // Active navigation
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";

    if (href.startsWith("/#")) return false;

    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  };

  // Close user dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Sign out
  const handleSignOut = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error(error.message || "Could not sign out.");
        return;
      }

      toast.success("Signed out successfully.");

      window.location.reload();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  // Avatar
  const renderAvatar = (size = 40) => {
    if (user?.image) {
      return (
        <Image
          src={user.image}
          alt={user.name || "User"}
          width={size}
          height={size}
          unoptimized
          className="shrink-0 rounded-full object-cover ring-2 ring-[#2563EB]/60"
        />
      );
    }

    return (
      <span
        style={{
          width: size,
          height: size,
          fontSize: size * 0.4,
        }}
        className="grid shrink-0 place-items-center rounded-full bg-[#2563EB] font-bold text-white ring-2 ring-[#2563EB]/60"
      >
        {(user?.name || "?").charAt(0).toUpperCase()}
      </span>
    );
  };

  // Theme styles
  const shell = dark
    ? "bg-[#05070D]/95 border-white/10 text-white"
    : "bg-white/95 border-slate-200 text-[#05070D]";

  const idleLink = dark
    ? "text-slate-300 hover:text-white hover:bg-white/10"
    : "text-slate-600 hover:text-[#05070D] hover:bg-slate-100";

  const iconBtn = dark
    ? "border-white/15 text-slate-200 hover:bg-white/10"
    : "border-slate-200 text-slate-700 hover:bg-slate-100";

  // Navigation link styles
  const mobileLink = (href: string) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
      isActive(href)
        ? "bg-[#2563EB] text-white"
        : idleLink
    }`;

  // Close all menus
  const closeMenus = () => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 px-3 pt-3 sm:px-6 ${
        isHome ? "-mb-[73px]" : ""
      }`}
    >
      <nav
        aria-label="Main navigation"
        className={`mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 shadow-[0_8px_30px_rgba(37,99,235,0.18)] backdrop-blur-xl sm:px-5 ${shell}`}
      >
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2.5"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#2563EB] text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] sm:h-10 sm:w-10">
            <HiWrenchScrewdriver className="h-5 w-5 sm:h-6 sm:w-6" />
          </span>

          <span className="text-lg font-bold tracking-tight sm:text-xl">
            Fix<span className="text-[#FFB020]">Mate</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                onClick={closeMenus}
                className={`flex items-center rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-[#2563EB] text-white"
                    : idleLink
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2">

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => applyTheme(!dark)}
            aria-label={
              dark ? "Switch to light mode" : "Switch to dark mode"
            }
            className={`grid h-9 w-9 place-items-center rounded-full border transition-colors sm:h-10 sm:w-10 ${iconBtn}`}
          >
            {dark ? (
              <HiOutlineSun className="h-5 w-5" />
            ) : (
              <HiOutlineMoon className="h-5 w-5" />
            )}
          </button>

          {/* Authentication */}
          {isPending ? (
            <span
              aria-hidden="true"
              className="hidden h-10 w-24 animate-pulse rounded-full bg-slate-500/20 sm:block"
            />
          ) : user ? (
            <div
              className="relative hidden sm:block"
              ref={userMenuRef}
            >
              <button
                type="button"
                onClick={() =>
                  setUserMenuOpen((prev) => !prev)
                }
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 transition-colors ${iconBtn}`}
              >
                {renderAvatar(32)}

                <span className="max-w-[110px] truncate text-sm font-semibold">
                  {user.name}
                </span>

                <HiChevronDown
                  className={`h-4 w-4 transition-transform ${
                    userMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Desktop Account Dropdown */}
              {userMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account"
                  className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border shadow-2xl"
                  style={{
                    backgroundColor: dark ? "#0B1020" : "#ffffff",
                    borderColor: dark
                      ? "rgba(255,255,255,0.1)"
                      : "#e2e8f0",
                    color: dark ? "#ffffff" : "#05070D",
                  }}
                >
                  {/* User Info */}
                  <div className="flex items-center gap-3 p-4">
                    {renderAvatar(44)}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {user.name}
                      </p>

                      <p className="truncate text-xs text-slate-400">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="h-px bg-slate-500/20" />

                  {/* Account Links */}
                  <div className="p-2">
                    <Link
                      href="/profile"
                      onClick={closeMenus}
                      className={mobileLink("/profile")}
                    >
                      <HiOutlineUserCircle className="h-5 w-5 text-[#2563EB]" />
                      Profile
                    </Link>

                    <Link
                      href={`/dashboard/${user.accountType?.toLowerCase() || "customer"}`}
                      onClick={closeMenus}
                      className={mobileLink("/dashboard")}
                    >
                      <MdOutlineDashboard className="h-5 w-5 text-[#2563EB]" />
                      Dashboard
                    </Link>

                    <Link
                      href="/services"
                      onClick={closeMenus}
                      className={mobileLink("/services")}
                    >
                      <HiOutlineWrench className="h-5 w-5 text-[#FFB020]" />
                      Services
                    </Link>
                  </div>

                  <div className="h-px bg-slate-500/20" />

                  {/* Sign Out */}
                  <div className="p-2">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/15"
                    >
                      <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href={signInHref(pathname === "/" ? null : pathname)}
                className={`rounded-full border px-5 py-2 text-sm font-semibold transition-colors ${iconBtn}`}
              >
                Login
              </Link>

              <Link
                href={signUpHref(pathname === "/" ? null : pathname)}
                className="rounded-full bg-[#FFB020] px-5 py-2 text-sm font-semibold text-[#05070D] transition hover:brightness-110"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className={`grid h-9 w-9 place-items-center rounded-full border transition-colors lg:hidden sm:h-10 sm:w-10 ${iconBtn}`}
          >
            {mobileOpen ? (
              <HiXMark className="h-5 w-5" />
            ) : (
              <HiBars3 className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div
          className={`mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border p-3 shadow-xl backdrop-blur-xl lg:hidden ${shell}`}
        >
          {/* Mobile User Information */}
          {user && (
            <>
              <div className="flex items-center gap-3 rounded-xl p-3">
                {renderAvatar(42)}

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">
                    {user.name}
                  </p>

                  <p className="truncate text-xs text-slate-400">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="my-2 h-px bg-slate-500/20" />
            </>
          )}

          {/* Main Navigation */}
          <ul className="flex flex-col gap-1">
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={closeMenus}
                  className={mobileLink(link.href)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Logged In User Links */}
          {user && (
            <>
              <div className="my-2 h-px bg-slate-500/20" />

              <div className="flex flex-col gap-1">
                <Link
                  href="/profile"
                  onClick={closeMenus}
                  className={mobileLink("/profile")}
                >
                  <HiOutlineUserCircle className="h-5 w-5 text-[#2563EB]" />
                  Profile
                </Link>

                <Link
                  href={`/dashboard/${user.accountType?.toLowerCase() || "customer"}`}
                  onClick={closeMenus}
                  className={mobileLink("/dashboard")}
                >
                  <MdOutlineDashboard className="h-5 w-5 text-[#2563EB]" />
                  Dashboard
                </Link>

                <Link
                  href="/services"
                  onClick={closeMenus}
                  className={mobileLink("/services")}
                >
                  <HiOutlineWrench className="h-5 w-5 text-[#FFB020]" />
                  Services
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/15"
                >
                  <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
                  Sign Out
                </button>
              </div>
            </>
          )}

          {/* Guest Login / Signup */}
          {!isPending && !user && (
            <>
              <div className="my-2 h-px bg-slate-500/20" />

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={signInHref(pathname === "/" ? null : pathname)}
                  onClick={closeMenus}
                  className={`rounded-xl border px-4 py-3 text-center text-sm font-semibold transition-colors ${iconBtn}`}
                >
                  Login
                </Link>

                <Link
                  href={signUpHref(pathname === "/" ? null : pathname)}
                  onClick={closeMenus}
                  className="rounded-xl bg-[#FFB020] px-4 py-3 text-center text-sm font-semibold text-[#05070D] transition hover:brightness-110"
                >
                  Sign Up
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
}
