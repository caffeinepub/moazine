import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { LogIn, LogOut, Menu, Settings, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";
import AdminSettings from "./AdminSettings";

const NAV_LINKS = [
  { to: "/" as const, label: "Home" },
  { to: "/about" as const, label: "About" },
  { to: "/zines" as const, label: "Zines" },
];

export default function Nav() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const qc = useQueryClient();
  const isAuthenticated = !!identity;
  const { data: isAdmin } = useIsAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      qc.clear();
    } else {
      try {
        await login();
      } catch (e: any) {
        if (e?.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            to="/"
            className="font-display text-2xl tracking-tight text-primary hover:opacity-80 transition-opacity"
            data-ocid="nav.link"
          >
            moazine
          </Link>

          <nav
            className="hidden md:flex items-center gap-8"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                data-ocid="nav.link"
                className={`font-heading text-sm tracking-widest uppercase transition-colors hover:text-primary ${
                  pathname === l.to
                    ? "text-primary border-b border-primary"
                    : "text-muted-foreground"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated && isAdmin && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSettingsOpen(true)}
                aria-label="Admin settings"
                data-ocid="nav.button"
              >
                <Settings className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleAuth}
              disabled={loginStatus === "logging-in"}
              className="hidden md:flex items-center gap-2 border-border"
              data-ocid="nav.button"
            >
              {isAuthenticated ? (
                <LogOut className="h-3 w-3" />
              ) : (
                <LogIn className="h-3 w-3" />
              )}
              {loginStatus === "logging-in"
                ? "Logging in..."
                : isAuthenticated
                  ? "Logout"
                  : "Admin Login"}
            </Button>
            <button
              type="button"
              className="md:hidden p-2"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              data-ocid="nav.toggle"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden border-t border-border bg-background"
            >
              <nav className="flex flex-col p-4 gap-4">
                {NAV_LINKS.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    data-ocid="nav.link"
                    className={`font-heading text-sm tracking-widest uppercase ${
                      pathname === l.to
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                    onClick={() => setMobileOpen(false)}
                  >
                    {l.label}
                  </Link>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    handleAuth();
                    setMobileOpen(false);
                  }}
                  disabled={loginStatus === "logging-in"}
                  className="w-fit"
                  data-ocid="nav.button"
                >
                  {isAuthenticated ? "Logout" : "Admin Login"}
                </Button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {isAdmin && (
        <AdminSettings
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  );
}
