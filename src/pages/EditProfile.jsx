import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import {
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const LEVEL_OPTIONS = [
  { value: "", label: "Select level" },
  { value: "100L", label: "100 Level" },
  { value: "200L", label: "200 Level" },
  { value: "300L", label: "300 Level" },
  { value: "400L", label: "400 Level" },
  { value: "500L", label: "500 Level" },
  { value: "500L Pharm.D", label: "500L Pharm.D" },
  { value: "600L Pharm.D", label: "600L Pharm.D" },
  { value: "Lecturer", label: "Lecturer" },
];

export function EditProfile() {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const photoInputRef = useRef(null);

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.whatsapp || "");
  const [faculty, setFaculty] = useState(
    user?.faculty_department || "Faculty of Pharmacy"
  );
  const [level, setLevel] = useState(user?.academic_level || "");
  const [bio, setBio] = useState((user?.bio || "").slice(0, 150));
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || "");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name || "");
    setEmail(user.email || "");
    setPhone(user.whatsapp || "");
    setFaculty(user.faculty_department || "Faculty of Pharmacy");
    setLevel(user.academic_level || "");
    setBio((user.bio || "").slice(0, 150));
    setAvatarUrl(user.avatar_url || "");
  }, [user]);

  const avatarInitial = useMemo(() => {
    const source = fullName || user?.full_name || "P";
    return (source.trim()[0] || "P").toUpperCase();
  }, [fullName, user?.full_name]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const res = await pansMart.functions.invoke("secureUploadImage", { file });
      const uri = res?.data?.file_uri || res?.file_uri;
      if (uri) {
        setAvatarUrl(uri);
        toast.success("Photo updated. Save changes to keep it.");
        return;
      }
    } catch {
      // Fallback to local data URL
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
        toast.success("Photo selected. Save changes to keep it.");
      }
      setIsUploadingPhoto(false);
    };
    reader.onerror = () => {
      toast.error("Could not read selected image.");
      setIsUploadingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        email: email.trim() || user?.email,
        whatsapp: phone.trim(),
        faculty_department: faculty.trim() || "Faculty of Pharmacy",
        academic_level: level,
        bio: bio.trim().slice(0, 150),
        avatar_url: avatarUrl,
      });
      toast.success("Profile updated!");
      navigate("/profile", { replace: true });
    } catch (error) {
      toast.error(error?.message || "Could not save profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar: Back + "Edit profile" + "Save" */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back"
            onClick={() => navigate(-1)}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Edit profile
          </h1>
          <button
            type="submit"
            form="edit-profile-form"
            disabled={isSaving}
            className="font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80 disabled:opacity-40"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </header>

        {/* 2. Cover Illustration Banner + Overlapping Avatar + "Change photo" */}
        <div className="relative mt-4">
          <div className="h-[124px] w-full overflow-hidden rounded-[24px] bg-[#E3E3E3]">
            <img
              src="/assets/illustrations/profile-ribbon.jpg"
              alt="Profile cover"
              className="h-full w-full object-cover object-center select-none"
            />
          </div>

          <div className="-mt-[46px] ml-3 flex items-end gap-4">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                aria-label="Change profile photo"
                className="flex h-[84px] w-[84px] items-center justify-center overflow-hidden rounded-full border-[4px] border-[#FDFBF5] bg-[#660D2E] font-sans text-[32px] font-extrabold text-white shadow-xs"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName || "Profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{avatarInitial}</span>
                )}
              </button>

              <button
                type="button"
                aria-label="Upload photo"
                onClick={() => photoInputRef.current?.click()}
                className="absolute -right-1 -bottom-1 flex h-[36px] w-[36px] items-center justify-center rounded-full border border-[#EFE3E7] bg-white text-[#660D2E] shadow-xs transition-transform active:scale-95"
              >
                <Camera className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>

            <button
              type="button"
              disabled={isUploadingPhoto}
              onClick={() => photoInputRef.current?.click()}
              className="pb-2 font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              {isUploadingPhoto ? "Updating..." : "Change photo"}
            </button>
          </div>

          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </div>

        {/* 3. Edit Profile Form */}
        <form
          id="edit-profile-form"
          onSubmit={handleSave}
          className="mt-6 space-y-4"
        >
          {/* Full name */}
          <div>
            <label
              htmlFor="ep-full-name"
              className="block font-sans text-[15px] font-bold text-[#2A0F19]"
            >
              Full name
            </label>
            <input
              id="ep-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              required
              className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="ep-email"
              className="block font-sans text-[15px] font-bold text-[#2A0F19]"
            >
              Email
            </label>
            <input
              id="ep-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@email.com"
              className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
          </div>

          {/* Phone number */}
          <div>
            <label
              htmlFor="ep-phone"
              className="block font-sans text-[15px] font-bold text-[#2A0F19]"
            >
              Phone number
            </label>
            <input
              id="ep-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
          </div>

          {/* Faculty + Level */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-7">
              <label
                htmlFor="ep-faculty"
                className="block font-sans text-[15px] font-bold text-[#2A0F19]"
              >
                Faculty
              </label>
              <input
                id="ep-faculty"
                type="text"
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                placeholder="e.g. Faculty of Pharmacy"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            <div className="col-span-5">
              <label
                htmlFor="ep-level"
                className="block font-sans text-[15px] font-bold text-[#2A0F19]"
              >
                Level
              </label>
              <select
                id="ep-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-3 font-sans text-[15px] text-[#2A0F19] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              >
                {LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bio */}
          <div>
            <label
              htmlFor="ep-bio"
              className="block font-sans text-[15px] font-bold text-[#2A0F19]"
            >
              Bio
            </label>
            <textarea
              id="ep-bio"
              rows={3}
              maxLength={150}
              value={bio}
              onChange={(e) => setBio(e.target.value.slice(0, 150))}
              placeholder="Tell coursemates what you sell or buy"
              className="mt-2 w-full resize-none rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 py-3 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
            />
            <p className="mt-1 text-right font-sans text-[12px] font-normal text-[#6B5A60]">
              {bio.length} / 150
            </p>
          </div>

          {/* Save changes + Cancel */}
          <div className="pt-2">
            <PrimaryButton type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save changes"}
            </PrimaryButton>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mt-3 block w-full py-2 text-center font-sans text-[15px] font-bold text-[#660D2E] transition-opacity hover:opacity-80"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfile;
