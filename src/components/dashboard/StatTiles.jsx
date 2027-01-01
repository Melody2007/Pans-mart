import React from "react";
import { Card, CardContent } from "@/components/ui/card";

export function StatTiles({ stats = [] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label || idx} className="border-border">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </p>
                {Icon && (
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-heading text-2xl font-bold text-foreground">
                  {stat.value}
                </span>
                {stat.badge}
              </div>
              {stat.subtext && (
                <p className="mt-1 text-xs text-muted-foreground">{stat.subtext}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default StatTiles;
