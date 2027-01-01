import React, { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  Clock,
  ExternalLink,
  Layers,
  Loader2,
  MessageCircle,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { pansMart } from "@/api/pansMartClient";
import { useAuth } from "@/lib/auth-context";
import {
  DEFAULT_CATEGORIES,
  buildWhatsappLink,
  buildWhatsappMessage,
  formatDate,
  formatPrice,
  formatSellerWhatsapp,
} from "@/lib/utils";
import { StatTiles } from "@/components/dashboard/StatTiles";
import { ClicksChart } from "@/components/dashboard/ClicksChart";
import { VerificationQueue } from "@/components/admin/VerificationQueue";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SignedImage } from "@/components/ui/signed-image";

export function Admin() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [moderatingId, setModeratingId] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [statusFilter, setStatusFilter] = useState("pending");

  const isAdmin = user?.role === "admin";

  const { data: allProducts = [] } = useQuery({
    queryKey: ["admin-products"],
    enabled: isAdmin,
    queryFn: async () => {
      try {
        return (await pansMart.entities.Product.list("-created_date", 300, 0)) || [];
      } catch {
        return [];
      }
    },
  });

  const { data: pendingSellers = [] } = useQuery({
    queryKey: ["admin-pending-sellers"],
    enabled: isAdmin,
    queryFn: async () => {
      try {
        return (
          (await pansMart.entities.User.filter({ seller_status: "pending" })) || []
        );
      } catch {
        return [];
      }
    },
  });

  const { data: whatsappClicks = [] } = useQuery({
    queryKey: ["admin-whatsapp-clicks"],
    enabled: isAdmin,
    queryFn: async () => {
      try {
        return (await pansMart.entities.WhatsappClick.list("-month", 500, 0)) || [];
      } catch {
        return [];
      }
    },
  });

  const pendingProducts = useMemo(
    () => allProducts.filter((item) => item.status === "pending"),
    [allProducts]
  );

  const approvedProducts = useMemo(
    () => allProducts.filter((item) => item.status === "approved"),
    [allProducts]
  );

  const rejectedProducts = useMemo(
    () => allProducts.filter((item) => item.status === "rejected"),
    [allProducts]
  );

  const filteredQueue = useMemo(() => {
    if (statusFilter === "approved") return approvedProducts;
    if (statusFilter === "rejected") return rejectedProducts;
    return pendingProducts;
  }, [statusFilter, pendingProducts, approvedProducts, rejectedProducts]);

  const chartData = useMemo(() => {
    const byMonth = new Map();
    for (const row of whatsappClicks) {
      const m = row.month || "Unknown";
      byMonth.set(m, (byMonth.get(m) || 0) + (Number(row.count) || 0));
    }
    return Array.from(byMonth.entries())
      .map(([month, clicks]) => ({ month, clicks }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [whatsappClicks]);

  const totalClicks = useMemo(
    () => whatsappClicks.reduce((sum, r) => sum + (Number(r.count) || 0), 0),
    [whatsappClicks]
  );

  const handleModerateListing = async (product, nextStatus) => {
    if (!product?.id || moderatingId) return;
    setModeratingId(`${product.id}:${nextStatus}`);
    try {
      await pansMart.entities.Product.update(product.id, { status: nextStatus });
      toast.success(
        nextStatus === "approved"
          ? `Approved "${product.name}" for the marketplace.`
          : `Rejected "${product.name}".`
      );
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      toast.error(error?.message || "Could not update listing status.");
    } finally {
      setModeratingId("");
    }
  };

  if (!isAdmin) {
    return (
      <div className="container py-16">
        <Card className="mx-auto max-w-lg border-border">
          <CardContent className="flex flex-col items-center justify-center p-8 text-center">
            <ShieldAlert className="h-10 w-10 text-destructive" />
            <h1 className="mt-3 font-heading text-xl font-bold text-foreground">
              Admin Access Required
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              This section is restricted to Pans Mart faculty administrators.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const stats = [
    {
      label: "Approved Listings",
      value: approvedProducts.length,
      icon: PackageCheck,
      subtext: "Live in the students online marketplace",
    },
    {
      label: "Pending Listing Approvals",
      value: pendingProducts.length,
      icon: Clock,
      subtext: "Awaiting admin moderation",
    },
    {
      label: "Seller Badge Requests",
      value: pendingSellers.length,
      icon: Users,
      subtext: "Pending seller verification queue",
    },
    {
      label: "Total WhatsApp Leads",
      value: totalClicks,
      icon: MessageCircle,
      subtext: "Cumulative buyer-to-seller WhatsApp redirects",
    },
  ];

  return (
    <div className="container space-y-8 py-8">
      {/* Admin Control Center Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-2xs">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Faculty Admin Control Center
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Approve marketplace listings, verify student sellers, and monitor WhatsApp DM
            checkout volume.
          </p>
        </div>
        <Badge variant="verified" className="px-3 py-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Admin Session</span>
        </Badge>
      </div>

      <StatTiles stats={stats} />

      {/* Multi-Panel Uvodo Admin Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex h-auto flex-wrap justify-start gap-1.5 rounded-2xl border border-border bg-card p-1.5">
          <TabsTrigger value="overview" className="rounded-xl px-4 py-2 text-xs sm:text-sm">
            Overview & Analytics
          </TabsTrigger>
          <TabsTrigger value="moderation" className="rounded-xl px-4 py-2 text-xs sm:text-sm">
            Product Moderation ({pendingProducts.length} Pending)
          </TabsTrigger>
          <TabsTrigger value="verification" className="rounded-xl px-4 py-2 text-xs sm:text-sm">
            Seller Verification ({pendingSellers.length})
          </TabsTrigger>
          <TabsTrigger value="categories" className="rounded-xl px-4 py-2 text-xs sm:text-sm">
            Storefront Departments ({DEFAULT_CATEGORIES.length})
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Overview & Analytics */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <VerificationQueue
              sellers={pendingSellers}
              onReviewed={() => {
                queryClient.invalidateQueries({ queryKey: ["admin-pending-sellers"] });
                queryClient.invalidateQueries({ queryKey: ["admin-products"] });
              }}
            />
            <ClicksChart data={chartData} />
          </div>
        </TabsContent>

        {/* Tab 2: Product Moderation Queue */}
        <TabsContent value="moderation">
          <Card className="border-border">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <CardTitle>Listing Approval & Moderation Panel</CardTitle>
                  <CardDescription>
                    Inspect product photos, pricing, and seller WhatsApp checkout links (
                    <span className="font-mono">+234**********</span>) before publishing.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl border border-border bg-background p-1">
                  <button
                    type="button"
                    onClick={() => setStatusFilter("pending")}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      statusFilter === "pending"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Pending ({pendingProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("approved")}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      statusFilter === "approved"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Approved ({approvedProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter("rejected")}
                    className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                      statusFilter === "rejected"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Rejected ({rejectedProducts.length})
                  </button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredQueue.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 py-10 text-center">
                  <PackageCheck className="h-7 w-7 text-success" />
                  <p className="mt-2 text-sm font-medium text-foreground">
                    No {statusFilter} listings right now
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Switch filters above or wait for new member submissions.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredQueue.map((item) => {
                    const isApproving = moderatingId === `${item.id}:approved`;
                    const isRejecting = moderatingId === `${item.id}:rejected`;
                    const formattedPhone = formatSellerWhatsapp(
                      item.whatsapp || "+2348000000000"
                    );
                    const waCheckLink = buildWhatsappLink({
                      whatsapp: formattedPhone,
                      productName: item.name,
                    });

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/60 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-4">
                          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                            <SignedImage src={item.image_url} alt={item.name} />
                          </div>
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-heading text-sm font-semibold text-foreground">
                                {item.name}
                              </span>
                              <span className="font-heading text-sm font-bold text-primary">
                                {formatPrice(item.price)}
                              </span>
                              {item.ref_no && (
                                <span className="font-mono text-xs text-muted-foreground">
                                  ({item.ref_no})
                                </span>
                              )}
                            </div>
                            <p className="line-clamp-2 text-xs text-muted-foreground">
                              {item.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                              <span>Seller: {item.seller || item.created_by}</span>
                              <span>·</span>
                              <a
                                href={waCheckLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-foreground hover:text-primary hover:underline"
                              >
                                <MessageCircle className="h-3 w-3 text-primary" />
                                <span>wa.me/{formattedPhone}</span>
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                              <span>·</span>
                              <span>Category: {item.category}</span>
                              <span>·</span>
                              <span>Condition: {item.condition}</span>
                              <span>·</span>
                              <span>Submitted {formatDate(item.created_date)}</span>
                            </div>
                            <p className="font-mono text-[10px] text-muted-foreground">
                              Buyer DM: "{buildWhatsappMessage(item)}"
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {item.status !== "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleModerateListing(item, "rejected")}
                              disabled={Boolean(moderatingId)}
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              {isRejecting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <X className="h-3.5 w-3.5" />
                              )}
                              <span>Reject</span>
                            </Button>
                          )}

                          {item.status !== "approved" && (
                            <Button
                              size="sm"
                              variant="cta"
                              onClick={() => handleModerateListing(item, "approved")}
                              disabled={Boolean(moderatingId)}
                            >
                              {isApproving ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              <span>Approve Listing</span>
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Seller Verification Queue */}
        <TabsContent value="verification">
          <VerificationQueue
            sellers={pendingSellers}
            onReviewed={() => {
              queryClient.invalidateQueries({ queryKey: ["admin-pending-sellers"] });
              queryClient.invalidateQueries({ queryKey: ["admin-products"] });
            }}
          />
        </TabsContent>

        {/* Tab 4: Storefront Departments */}
        <TabsContent value="categories">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Marketplace Departments</CardTitle>
              <CardDescription>
                Active health-faculty product categories displayed in the students online
                marketplace navigation and filters
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DEFAULT_CATEGORIES.map((cat) => {
                  const count = approvedProducts.filter(
                    (p) => p.category === cat.name
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="flex flex-col justify-between rounded-xl border border-border bg-background/70 p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-heading text-sm font-semibold text-foreground">
                            {cat.name}
                          </span>
                          <Badge variant="secondary">{count} live</Badge>
                        </div>
                        <p className="mt-1.5 text-xs text-muted-foreground">
                          {cat.description}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-primary">
                        <Layers className="h-3.5 w-3.5" />
                        <span>Slug: {cat.slug}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default Admin;
