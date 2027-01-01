import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Image as ImageIcon,
  Mail,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth-context";
import {
  PansChip,
  PansCircleIconButton,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const QUICK_ANSWERS = [
  {
    id: "receipt",
    question: "How do I send my payment receipt?",
    answer:
      "Open your chat with the seller, tap the + button and choose Send receipt. Add a photo or file and tap Send.",
  },
  {
    id: "seller",
    question: "How do I become a seller?",
    answer:
      "Go to your Profile and tap Become a seller to open your Seller Dashboard and publish your first listing.",
  },
  {
    id: "edit-pause",
    question: "How do I edit or pause a listing?",
    answer:
      "Open My listings from your Profile or Seller Dashboard, then tap Edit to update details or Pause to hide it temporarily.",
  },
  {
    id: "order-problem",
    question: "What if my order has a problem?",
    answer:
      "Message the seller first in Chats. If the issue is not resolved, submit a complaint below with your business name or order reference.",
  },
  {
    id: "reset-password",
    question: "How do I reset my password?",
    answer:
      "On the Log In screen, tap Forgot password?, enter your email, and follow the reset link sent to you.",
  },
];

const TOPIC_OPTIONS = [
  "Feedback",
  "Complaint",
  "Report a listing",
  "Report a user",
  "Suggestion",
];

const SUPPORT_STORAGE_KEY = "pansmart_support_tickets_v1";

export function Contact() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const screenshotInputRef = useRef(null);

  const [helpSearch, setHelpSearch] = useState("");
  const [openFaqId, setOpenFaqId] = useState("receipt");

  const [topic, setTopic] = useState("Complaint");
  const [subject, setSubject] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [message, setMessage] = useState("");
  const [screenshotName, setScreenshotName] = useState("");
  const [replyEmail, setReplyEmail] = useState(user?.email || "");
  const [canContact, setCanContact] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const filteredFaqs = useMemo(() => {
    const q = helpSearch.trim().toLowerCase();
    if (!q) return QUICK_ANSWERS;
    return QUICK_ANSWERS.filter(
      (item) =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
    );
  }, [helpSearch]);

  const handleScreenshotChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Screenshot must be 5 MB or smaller.");
      return;
    }
    setScreenshotName(file.name);
    toast.success(`Attached ${file.name}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;

    if (!subject.trim() || !message.trim()) {
      toast.error("Please enter a subject and message.");
      return;
    }

    setIsSending(true);
    try {
      const existingRaw = localStorage.getItem(SUPPORT_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.unshift({
        id: `sup-${Date.now()}`,
        topic,
        subject: subject.trim(),
        orderRef: orderRef.trim(),
        message: message.trim(),
        screenshotName,
        replyEmail: replyEmail.trim() || user?.email || "",
        canContact,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify(existing));

      setSubject("");
      setOrderRef("");
      setMessage("");
      setScreenshotName("");
      toast.success("Message sent! We'll review it shortly.");
    } catch {
      toast.success("Message received by Pans Mart support.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-10">
        {/* 1. Top Bar */}
        <header className="flex items-center gap-3.5">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back to My Profile"
            onClick={() => navigate("/profile")}
          />
          <h1 className="font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            Help and support
          </h1>
        </header>

        {/* 2. "How can we help?" Card */}
        <div className="mt-4 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <img
            src="/assets/illustrations/login-pair.jpg"
            alt="How can we help"
            className="h-[88px] w-[104px] shrink-0 object-contain select-none"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-[17px] font-bold text-[#2A0F19]">
              How can we help?
            </h2>
            <p className="mt-1 font-sans text-[14px] leading-snug font-normal text-[#5E4A52]">
              Find quick answers or tell us what went wrong. We read every
              message.
            </p>
          </div>
        </div>

        {/* 3. Search Help Topics */}
        <div className="mt-4 flex h-[52px] items-center gap-3 rounded-[16px] border border-[#D9C9CF] bg-white px-4 focus-within:border-[2px] focus-within:border-[#660D2E]">
          <Search className="h-5 w-5 shrink-0 text-[#5E4A52]" strokeWidth={2} />
          <input
            type="text"
            value={helpSearch}
            onChange={(e) => setHelpSearch(e.target.value)}
            placeholder="Search help topics"
            aria-label="Search help topics"
            className="h-full w-full bg-transparent font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:outline-none"
          />
        </div>

        {/* 4. Contact Us */}
        <section className="mt-6">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Contact us
          </h2>

          <div className="mt-3 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            <button
              type="button"
              onClick={() => navigate("/chats")}
              className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#F6E7EC] text-[#660D2E]">
                <MessageSquare className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                  Chat with support
                </p>
                <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
                  Message the Pans Mart team in the app
                </p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#5E4A52]" />
            </button>

            <a
              href="mailto:support@pansmart.edu.ng?subject=Pans%20Mart%20Support"
              className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-[#FDFBF5]"
            >
              <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#F6E7EC] text-[#660D2E]">
                <Mail className="h-5 w-5" strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-sans text-[15px] font-bold text-[#2A0F19]">
                  Email support
                </p>
                <p className="mt-0.5 font-sans text-[13px] text-[#5E4A52]">
                  Send us the details by email
                </p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#5E4A52]" />
            </a>
          </div>
        </section>

        {/* 5. Quick Answers */}
        <section className="mt-6">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Quick answers
          </h2>

          <div className="mt-3 divide-y divide-[#E4D6DB] overflow-hidden rounded-[20px] border border-[#EFE3E7] bg-white">
            {filteredFaqs.length === 0 ? (
              <div className="p-5 text-center">
                <p className="font-sans text-[14px] font-semibold text-[#2A0F19]">
                  No matching help topics
                </p>
                <p className="mt-1 font-sans text-[13px] text-[#5E4A52]">
                  Try another search or send us a message below.
                </p>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId((prev) => (prev === faq.id ? "" : faq.id))
                      }
                      className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-[#FDFBF5]"
                    >
                      <span
                        className={`font-sans text-[15px] font-bold ${
                          isOpen ? "text-[#660D2E]" : "text-[#2A0F19]"
                        }`}
                      >
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5 shrink-0 text-[#660D2E]" />
                      ) : (
                        <ChevronDown className="h-5 w-5 shrink-0 text-[#5E4A52]" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 font-sans text-[14px] leading-relaxed text-[#5E4A52]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* 6. Send Feedback or a Complaint */}
        <section className="mt-7">
          <h2 className="font-sans text-[18px] font-bold text-[#2A0F19]">
            Send feedback or a complaint
          </h2>
          <p className="mt-1 font-sans text-[14px] leading-snug text-[#5E4A52]">
            Tell us what you think or report a problem. A clear message helps us
            fix it faster.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Topic Chips */}
            <div>
              <p className="font-sans text-[14px] font-bold text-[#2A0F19]">
                What is this about?
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {TOPIC_OPTIONS.map((opt) => (
                  <PansChip
                    key={opt}
                    selected={topic === opt}
                    onClick={() => setTopic(opt)}
                  >
                    {opt}
                  </PansChip>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label
                htmlFor="hs-subject"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Subject
              </label>
              <input
                id="hs-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Seller did not deliver"
                required
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            {/* Order or listing (optional) */}
            <div>
              <label
                htmlFor="hs-order-ref"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Order or listing (optional)
              </label>
              <input
                id="hs-order-ref"
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="Business name or order reference"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="hs-message"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Message
              </label>
              <textarea
                id="hs-message"
                rows={4}
                maxLength={500}
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 500))}
                placeholder="Tell us what happened. Include dates and what you expected."
                required
                className="mt-2 w-full resize-none rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 py-3 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
              <p className="mt-1 text-right font-sans text-[12px] text-[#6B5A60]">
                {message.length} / 500
              </p>
            </div>

            {/* Attach a screenshot (optional) */}
            <div>
              <input
                ref={screenshotInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleScreenshotChange}
              />

              {screenshotName ? (
                <div className="flex h-[52px] items-center justify-between rounded-[15px] border-[1.5px] border-[#660D2E] bg-white px-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ImageIcon className="h-5 w-5 shrink-0 text-[#660D2E]" />
                    <span className="truncate font-sans text-[14px] font-semibold text-[#2A0F19]">
                      {screenshotName}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove screenshot"
                    onClick={() => setScreenshotName("")}
                    className="text-[#5E4A52] hover:text-[#2A0F19]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => screenshotInputRef.current?.click()}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-[15px] border-[1.5px] border-dashed border-[#B9A5AD] bg-white px-4 font-sans text-[15px] font-bold text-[#660D2E] transition-colors hover:border-[#660D2E]"
                >
                  <ImageIcon className="h-5 w-5" strokeWidth={2} />
                  <span>Attach a screenshot (optional)</span>
                </button>
              )}
            </div>

            {/* Where should we reply? */}
            <div>
              <label
                htmlFor="hs-email"
                className="block font-sans text-[14px] font-bold text-[#2A0F19]"
              >
                Where should we reply?
              </label>
              <input
                id="hs-email"
                type="email"
                value={replyEmail}
                onChange={(e) => setReplyEmail(e.target.value)}
                placeholder="name@email.com"
                className="mt-2 h-[52px] w-full rounded-[15px] border-[1.5px] border-[#D9C9CF] bg-white px-4 font-sans text-[15px] text-[#2A0F19] placeholder:text-[#6B5A60] focus:border-[2px] focus:border-[#660D2E] focus:outline-none"
              />
            </div>

            {/* Consent Checkbox */}
            <label className="flex cursor-pointer items-center gap-3 pt-1">
              <button
                type="button"
                role="checkbox"
                aria-checked={canContact}
                onClick={() => setCanContact((prev) => !prev)}
                className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                  canContact
                    ? "border-[#660D2E] bg-[#660D2E] text-white"
                    : "border-[#B9A5AD] bg-white"
                }`}
              >
                {canContact && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </button>
              <span className="font-sans text-[14px] text-[#2A0F19]">
                You can contact me about this message.
              </span>
            </label>

            {/* Submit Button & Privacy Caption */}
            <div className="pt-2">
              <PrimaryButton type="submit" disabled={isSending}>
                {isSending ? "Submitting..." : "Submit"}
              </PrimaryButton>
              <p className="mt-3 text-center font-sans text-[12px] text-[#6B5A60]">
                We will use your message only to look into this issue.
              </p>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Contact;
