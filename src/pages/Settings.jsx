import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  PansCircleIconButton,
  PansSwitch,
} from "@/components/shared/PansMartComponents";

const SETTINGS_STORAGE_KEY = "pansmart_settings_v1";

function loadSettings() {
  const defaults = {
    orderUpdates: true,
    newMessages: true,
    listingActivity: true,
    showWhatsapp: true,
    showFacultyLevel: true,
  };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
  } catch {
    return defaults;
  }
}

export function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [prefs, setPrefs] = useState(() => loadSettings());
  const [confirmDelete, setConfirmDelete] = useState(false);

  const togglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out of Pans Mart.");
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  };

  const handleDeleteAccount = async () => {
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
      await logout();
      toast.success("Your account has been removed from this device.");
      navigate("/welcome", { replace: true });
    } catch {
      navigate("/welcome", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate("/profile")}
          />
          <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Settings
          </h1>
        </header>

        {/* 2. Account Section */}
        <section className="mt-6">
          <h2 className="font-sans text-[14px] font-bold tracking-wide text-[#5E4A52] uppercase">
            Account
          </h2>
          <div className="mt-2.5 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            <button
              type="button"
              onClick={() => navigate("/edit-profile")}
              className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex items-center gap-3.5">
                <User className="h-5 w-5 text-[#2A0F19]" strokeWidth={1.9} />
                <span className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Edit profile
                </span>
              </div>
              <ChevronRight className="h-5 w-5 text-[#5E4A52]" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/change-password")}
              className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex items-center gap-3.5">
                <Lock className="h-5 w-5 text-[#2A0F19]" strokeWidth={1.9} />
                <span className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Change password
                </span>
              </div>
              <ChevronRight className="h-5 w-5 text-[#5E4A52]" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/edit-profile")}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <Mail
                  className="h-5 w-5 shrink-0 text-[#2A0F19]"
                  strokeWidth={1.9}
                />
                <div className="min-w-0">
                  <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                    Email and phone
                  </p>
                  <p className="truncate font-sans text-[13px] text-[#5E4A52]">
                    {user?.email || "name@email.com"}
                    {user?.whatsapp ? ` · ${user.whatsapp}` : ""}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#5E4A52]" />
            </button>
          </div>
        </section>

        {/* 3. Notifications Switches */}
        <section className="mt-6">
          <h2 className="font-sans text-[14px] font-bold tracking-wide text-[#5E4A52] uppercase">
            Notifications
          </h2>
          <div className="mt-2.5 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Order updates
                </p>
                <p className="font-sans text-[13px] text-[#5E4A52]">
                  Alerts for order status and pickup
                </p>
              </div>
              <PansSwitch
                checked={prefs.orderUpdates}
                label="Order updates"
                onChange={() => togglePref("orderUpdates")}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  New messages
                </p>
                <p className="font-sans text-[13px] text-[#5E4A52]">
                  Alerts when buyers or sellers reply
                </p>
              </div>
              <PansSwitch
                checked={prefs.newMessages}
                label="New messages"
                onChange={() => togglePref("newMessages")}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Listing activity
                </p>
                <p className="font-sans text-[13px] text-[#5E4A52]">
                  Saved item and listing updates
                </p>
              </div>
              <PansSwitch
                checked={prefs.listingActivity}
                label="Listing activity"
                onChange={() => togglePref("listingActivity")}
              />
            </div>
          </div>
        </section>

        {/* 4. Privacy Switches */}
        <section className="mt-6">
          <h2 className="font-sans text-[14px] font-bold tracking-wide text-[#5E4A52] uppercase">
            Privacy
          </h2>
          <div className="mt-2.5 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Show WhatsApp on listings
                </p>
                <p className="font-sans text-[13px] text-[#5E4A52]">
                  Let coursemates reach you on WhatsApp
                </p>
              </div>
              <PansSwitch
                checked={prefs.showWhatsapp}
                label="Show WhatsApp on listings"
                onChange={() => togglePref("showWhatsapp")}
              />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <p className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Show faculty & level
                </p>
                <p className="font-sans text-[13px] text-[#5E4A52]">
                  Display your department on your profile
                </p>
              </div>
              <PansSwitch
                checked={prefs.showFacultyLevel}
                label="Show faculty & level"
                onChange={() => togglePref("showFacultyLevel")}
              />
            </div>
          </div>
        </section>

        {/* 5. Support & Legal */}
        <section className="mt-6">
          <h2 className="font-sans text-[14px] font-bold tracking-wide text-[#5E4A52] uppercase">
            Support and legal
          </h2>
          <div className="mt-2.5 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex items-center gap-3.5">
                <HelpCircle
                  className="h-5 w-5 text-[#2A0F19]"
                  strokeWidth={1.9}
                />
                <span className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Help and support
                </span>
              </div>
              <ChevronRight className="h-5 w-5 text-[#5E4A52]" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/terms")}
              className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex items-center gap-3.5">
                <FileText
                  className="h-5 w-5 text-[#2A0F19]"
                  strokeWidth={1.9}
                />
                <span className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Terms of Service
                </span>
              </div>
              <ChevronRight className="h-5 w-5 text-[#5E4A52]" />
            </button>

            <button
              type="button"
              onClick={() => navigate("/privacy")}
              className="flex h-[56px] w-full items-center justify-between px-4 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex items-center gap-3.5">
                <Shield className="h-5 w-5 text-[#2A0F19]" strokeWidth={1.9} />
                <span className="font-sans text-[15px] font-semibold text-[#2A0F19]">
                  Privacy Policy
                </span>
              </div>
              <ChevronRight className="h-5 w-5 text-[#5E4A52]" />
            </button>
          </div>
        </section>

        {/* 6. Danger Actions: Log out & Delete account */}
        <section className="mt-6">
          <div className="divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-[56px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-[#FBF1F4]"
            >
              <LogOut className="h-5 w-5 text-[#B3261E]" strokeWidth={2} />
              <span className="font-sans text-[15px] font-semibold text-[#B3261E]">
                Log out
              </span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex h-[56px] w-full items-center gap-3.5 px-4 text-left transition-colors hover:bg-[#FBF1F4]"
            >
              <Trash2 className="h-5 w-5 text-[#B3261E]" strokeWidth={2} />
              <span className="font-sans text-[15px] font-semibold text-[#B3261E]">
                Delete account
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Delete Account Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDelete(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-[24px] bg-white p-5 shadow-2xl"
          >
            <h2 className="font-sans text-[18px] font-extrabold text-[#2A0F19]">
              Delete your account?
            </h2>
            <p className="mt-1.5 font-sans text-[14px] leading-relaxed text-[#5E4A52]">
              This will sign you out and remove your local profile settings from
              this device.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-[46px] rounded-[14px] border border-[#D9C9CF] bg-white font-sans text-[15px] font-bold text-[#2A0F19]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="h-[46px] rounded-[14px] bg-[#B3261E] font-sans text-[15px] font-bold text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;
