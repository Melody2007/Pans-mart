import React from "react";
import { Building2, GraduationCap, Mail, Phone, ShieldCheck, Clock } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ProfileDetails({ user }) {
  if (!user) return null;

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{user.full_name || "Student Member"}</CardTitle>
            <CardDescription>{user.email}</CardDescription>
          </div>
          {user.seller_status === "verified" ? (
            <Badge variant="verified">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Verified Seller</span>
            </Badge>
          ) : user.seller_status === "pending" ? (
            <Badge variant="warning">
              <Clock className="h-3.5 w-3.5" />
              <span>Verification Pending</span>
            </Badge>
          ) : (
            <Badge variant="secondary">Standard Member</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {user.bio && (
          <p className="rounded-xl border border-border bg-background/60 p-3.5 text-sm leading-relaxed text-muted-foreground">
            {user.bio}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background/50 p-3 text-sm">
            <Mail className="h-4 w-4 text-primary" />
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">Student Email</p>
              <p className="truncate font-medium text-foreground">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background/50 p-3 text-sm">
            <Phone className="h-4 w-4 text-primary" />
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">WhatsApp Contact</p>
              <p className="truncate font-medium text-foreground">
                {user.whatsapp || "Not set yet"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background/50 p-3 text-sm">
            <Building2 className="h-4 w-4 text-primary" />
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">Department / Unit</p>
              <p className="truncate font-medium text-foreground">
                {user.faculty_department || "Health Sciences / Pharmacy"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-background/50 p-3 text-sm">
            <GraduationCap className="h-4 w-4 text-primary" />
            <div className="min-w-0">
              <p className="text-[11px] text-muted-foreground">Academic Level / Role</p>
              <p className="truncate font-medium text-foreground">
                {user.academic_level || "Student / Lecturer"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ProfileDetails;
