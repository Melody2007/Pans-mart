import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronLeft,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import {
  auth,
  deleteFirestoreListing,
  fetchUserFirestoreListings,
  isFirebaseConfigured,
  updateFirestoreListing,
} from "@/firebase";
import { useAuth } from "@/lib/auth-context";
import { formatPrice } from "@/lib/utils";
import { EditListingDialog } from "@/components/listings/EditListingDialog";
import {
  LISTING_TINTS,
  PansChip,
  PansCircleIconButton,
  PansEmptyListings,
  PansSearchBar,
  PrimaryButton,
} from "@/components/shared/PansMartComponents";

const FILTER_TABS = ["All", "Active", "Paused", "Sold"];

function getStatusBadge(status) {
  if (status === "approved" || status === "active") {
    return {
      label: "Active",
      className: "bg-[#DDF1E3] text-[#1B5E20]",
    };
  }
  if (status === "paused") {
    return {
      label: "Paused",
      className: "bg-[#EFE9EB] text-[#5E4A52]",
    };
  }
  if (status === "sold") {
    return {
      label: "Sold",
      className: "bg-[#E8E4FA] text-[#3F2E7E]",
    };
  }
  return {
    label: "Pending",
    className: "bg-[#FFE9BF] text-[#7A4A00]",
  };
}

function isOwnListing(item, currentUser) {
  if (!item || !currentUser) return false;
  const currentUid = auth?.currentUser?.uid || currentUser?.id || "";
  const ownerUid = item.uid || item.seller_id || "";
  if (ownerUid) {
    return Boolean(currentUid) && ownerUid === currentUid;
  }
  return Boolean(
    item.created_by &&
      currentUser.email &&
      item.created_by.toLowerCase() === currentUser.email.toLowerCase()
  );
}

export function MyListings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("All");
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingListing, setEditingListing] = useState(null);
  const [openMenuId, setOpenMenuId] = useState("");
  const [busyId, setBusyId] = useState("");

  const { data: myListings = [], isLoading } = useQuery({
    queryKey: ["my-listings", user?.id, user?.email],
    enabled: Boolean(user?.id || user?.email),
    queryFn: async () => {
      const merged = [];
      const seen = new Set();
      const pushUnique = (item) => {
        if (!item || !item.id || seen.has(item.id)) return;
        seen.add(item.id);
        merged.push(item);
      };

      if (isFirebaseConfigured && user?.id) {
        try {
          const firestoreList = await fetchUserFirestoreListings(user.id, 100);
          firestoreList.forEach(pushUnique);
        } catch {
          // ignore firestore error and fall through to local
        }
      }

      if (user?.email) {
        try {
          const list = await pansMart.entities.Product.filter(
            { created_by: user.email },
            "-created_date",
            100,
            0
          );
          (list || []).forEach(pushUnique);
        } catch {
          // ignore local error
        }
      }

      return merged;
    },
  });

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myListings.filter((item) => {
      const s = item.status || "pending";
      if (activeTab === "Active" && s !== "approved" && s !== "active") {
        return false;
      }
      if (activeTab === "Paused" && s !== "paused") {
        return false;
      }
      if (activeTab === "Sold" && s !== "sold") {
        return false;
      }
      if (!q) return true;
      return (
        item.name?.toLowerCase().includes(q) ||
        item.business_name?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
      );
    });
  }, [myListings, activeTab, searchQuery]);

  const handleTogglePause = async (item) => {
    if (!item?.id || busyId || !isOwnListing(item, user)) return;
    const isPausedOrSold = item.status === "paused" || item.status === "sold";
    const nextStatus = isPausedOrSold ? "active" : "paused";

    setBusyId(`toggle:${item.id}`);
    try {
      if (isFirebaseConfigured) {
        await updateFirestoreListing(item.id, { status: nextStatus });
        await pansMart.entities.Product.update(item.id, {
          status: nextStatus,
        }).catch(() => null);
      } else {
        await pansMart.entities.Product.update(item.id, { status: nextStatus });
      }
      toast.success(
        nextStatus === "paused"
          ? `Paused "${item.name}".`
          : `Resumed "${item.name}".`
      );
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      toast.error(error?.message || "Could not update listing status.");
    } finally {
      setBusyId("");
    }
  };

  const handleMarkSold = async (item) => {
    if (!item?.id || busyId || !isOwnListing(item, user)) return;
    setOpenMenuId("");
    setBusyId(`sold:${item.id}`);
    try {
      if (isFirebaseConfigured) {
        await updateFirestoreListing(item.id, { status: "sold" });
        await pansMart.entities.Product.update(item.id, {
          status: "sold",
        }).catch(() => null);
      } else {
        await pansMart.entities.Product.update(item.id, { status: "sold" });
      }
      toast.success(`Marked "${item.name}" as sold.`);
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      toast.error(error?.message || "Could not update listing status.");
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (item) => {
    if (!item?.id || busyId || !isOwnListing(item, user)) return;
    setOpenMenuId("");
    setBusyId(`del:${item.id}`);
    try {
      if (isFirebaseConfigured) {
        await deleteFirestoreListing(item.id);
        await pansMart.entities.Product.delete(item.id).catch(() => null);
      } else {
        await pansMart.entities.Product.delete(item.id);
      }
      toast.success(`Deleted "${item.name}".`);
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      toast.error(error?.message || "Could not delete listing.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF5] text-[#2A0F19]">
      <div className="mx-auto w-full max-w-[430px] px-5 pt-5 pb-8">
        {/* 1. Top Bar: Back + "My listings" + Search */}
        <header className="flex items-center gap-3">
          <PansCircleIconButton
            icon={ChevronLeft}
            label="Go back to My Profile"
            onClick={() => navigate("/profile")}
          />
          <h1 className="flex-1 font-sans text-[24px] leading-tight font-extrabold tracking-tight text-[#2A0F19]">
            My listings
          </h1>
          <PansCircleIconButton
            icon={Search}
            label="Search my listings"
            onClick={() => setShowSearch((prev) => !prev)}
          />
        </header>

        {/* Expandable Search Bar */}
        {showSearch && (
          <div className="mt-4">
            <PansSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              onSubmit={() => {}}
              onFilterClick={() => setShowSearch(false)}
              placeholder="Search your listings..."
            />
          </div>
        )}

        {/* 2. Filter Chips (All, Active, Paused, Sold) */}
        <div
          role="tablist"
          aria-label="Filter my listings"
          className="mt-4 -mr-5 flex items-center gap-2.5 overflow-x-auto pr-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTER_TABS.map((tab) => (
            <PansChip
              key={tab}
              selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </PansChip>
          ))}
        </div>

        {/* 3. Listings List */}
        <div className="mt-4 space-y-3.5">
          {isLoading ? (
            [0, 1].map((n) => (
              <div
                key={n}
                className="h-[158px] animate-pulse rounded-[20px] border border-[#EFE3E7] bg-white"
              />
            ))
          ) : filteredListings.length === 0 ? (
            <PansEmptyListings
              title={
                myListings.length === 0
                  ? "No listings yet"
                  : `No ${activeTab.toLowerCase()} listings`
              }
              description={
                myListings.length === 0
                  ? "List your business or spare items so coursemates can find and message you."
                  : "Try switching tabs or clearing your search."
              }
              actionLabel={myListings.length === 0 ? "Add new listing" : undefined}
              onAction={myListings.length === 0 ? () => navigate("/Sell") : undefined}
              secondaryLabel={
                myListings.length > 0 ? "Show all listings" : undefined
              }
              onSecondaryAction={
                myListings.length > 0
                  ? () => {
                      setActiveTab("All");
                      setSearchQuery("");
                    }
                  : undefined
              }
            />
          ) : (
            filteredListings.map((item, idx) => {
              const badge = getStatusBadge(item.status);
              const isPaused = item.status === "paused";
              const isSold = item.status === "sold";
              const isToggling = busyId === `toggle:${item.id}`;
              const menuOpen = openMenuId === item.id;
              const viewsCount = Number(item.views) || 0;
              const chatsCount = Number(item.chats_count) || 0;
              const canManage = isOwnListing(item, user);
              const coverImage =
                (Array.isArray(item.images) && item.images[0]) ||
                (Array.isArray(item.photos) && item.photos[0]) ||
                item.image_url ||
                "";

              return (
                <div
                  key={item.id}
                  className="relative rounded-[20px] border border-[#EFE3E7] bg-white p-4"
                >
                  <div className="flex items-start gap-3.5">
                    {/* Tinted Thumbnail */}
                    <div
                      style={{
                        backgroundColor:
                          LISTING_TINTS[idx % LISTING_TINTS.length],
                      }}
                      className="flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[16px]"
                    >
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={item.name || item.business_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src="/assets/brand/logo-burgundy.png"
                          alt={item.name}
                          className="h-[34px] w-auto object-contain select-none"
                        />
                      )}
                    </div>

                    {/* Listing Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="truncate font-sans text-[16px] font-bold text-[#2A0F19]">
                          {item.name || item.business_name}
                        </h2>
                        <span
                          className={`shrink-0 rounded-[10px] px-2.5 py-0.5 font-sans text-[12px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <p className="mt-0.5 truncate font-sans text-[13px] font-normal text-[#5E4A52]">
                        {item.category || "Marketplace"}
                      </p>

                      <p className="mt-0.5 font-sans text-[15px] font-bold text-[#660D2E]">
                        {formatPrice(item.price)}
                      </p>

                      <p className="mt-0.5 font-sans text-[13px] font-normal text-[#5E4A52]">
                        {viewsCount} views · {chatsCount} chats
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons Row (owner only) */}
                  {canManage && (
                    <div className="mt-3.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setEditingListing(item)}
                        className="h-[44px] flex-1 rounded-[14px] border-[1.5px] border-[#660D2E] bg-white font-sans text-[14px] font-bold text-[#660D2E] transition-colors hover:bg-[#660D2E]/5 active:scale-[0.99]"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => handleTogglePause(item)}
                        className="h-[44px] flex-1 rounded-[14px] bg-[#F6E7EC] font-sans text-[14px] font-bold text-[#660D2E] transition-opacity hover:opacity-90 active:scale-[0.99] disabled:opacity-50"
                      >
                        {isToggling
                          ? "Updating..."
                          : isPaused || isSold
                          ? "Resume"
                          : "Pause"}
                      </button>

                      <button
                        type="button"
                        aria-label="More listing options"
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === item.id ? "" : item.id
                          )
                        }
                        className="flex h-[44px] w-[48px] shrink-0 items-center justify-center rounded-[14px] border border-[#D9C9CF] bg-white text-[#2A0F19] transition-colors hover:border-[#660D2E]/50 active:scale-95"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </div>
                  )}

                  {/* More Actions Popover (owner only) */}
                  {canManage && menuOpen && (
                    <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-[#E4D6DB] pt-2.5">
                      {item.status !== "sold" && (
                        <button
                          type="button"
                          onClick={() => handleMarkSold(item)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#DDF1E3] px-3 font-sans text-[13px] font-bold text-[#1B5E20]"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Mark as sold</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-[10px] bg-[#FBF1F4] px-3 font-sans text-[13px] font-bold text-[#B3261E]"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* 4. "+ Add new listing" Primary Button */}
        <div className="mt-5">
          <PrimaryButton onClick={() => navigate("/Sell")}>
            <Plus className="h-5 w-5" strokeWidth={2.5} />
            <span>Add new listing</span>
          </PrimaryButton>
        </div>

        {/* 5. "Get more chats" Tip Card */}
        <div className="mt-4 flex items-center gap-3.5 rounded-[20px] border border-[#EFE3E7] bg-white p-4">
          <img
            src="/assets/illustrations/search-picnic.jpg"
            alt="Get more chats"
            className="h-[74px] w-[104px] shrink-0 object-contain select-none"
          />
          <div className="min-w-0 flex-1">
            <h3 className="font-sans text-[16px] font-bold text-[#2A0F19]">
              Get more chats
            </h3>
            <p className="mt-1 font-sans text-[14px] leading-snug font-normal text-[#5E4A52]">
              Clear photos and a clear price help coursemates decide faster.
            </p>
          </div>
        </div>
      </div>

      {/* Edit Listing Dialog */}
      <EditListingDialog
        listing={editingListing}
        open={Boolean(editingListing)}
        onOpenChange={(open) => {
          if (!open) setEditingListing(null);
        }}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["my-listings"] });
          queryClient.invalidateQueries({ queryKey: ["products"] });
        }}
      />
    </div>
  );
}

export default MyListings;
