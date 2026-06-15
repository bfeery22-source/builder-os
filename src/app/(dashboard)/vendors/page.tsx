"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Phone, Mail, Package } from "lucide-react";

const mockVendors = [
  { id: "V1", name: "National Lumber Co.", category: "Lumber & Materials", contact: "Ben Clark", phone: "(203) 555-2001", email: "ben@nationallumber.com", notes: "Net 30 account" },
  { id: "V2", name: "ProBuild Supply", category: "Building Materials", contact: "Janet Osei", phone: "(617) 555-2002", email: "janet@probuild.com", notes: "Volume discount 8%" },
  { id: "V3", name: "ElectricWholesale Inc.", category: "Electrical", contact: "Frank Russo", phone: "(203) 555-2003", email: "frank@elecwholesale.com", notes: "Same-day pickup available" },
  { id: "V4", name: "PlumbMart", category: "Plumbing", contact: "Grace Lee", phone: "(914) 555-2004", email: "grace@plumbmart.com", notes: "30-day return policy" },
  { id: "V5", name: "HD Roofing Supply", category: "Roofing", contact: "Tom Ward", phone: "(203) 555-2005", email: "tom@hdroofing.com", notes: "Delivery in 2 days" },
];

const categoryColors: Record<string, string> = {
  "Lumber & Materials": "bg-amber-100 text-amber-700",
  "Building Materials": "bg-orange-100 text-orange-700",
  "Electrical": "bg-yellow-100 text-yellow-700",
  "Plumbing": "bg-blue-100 text-blue-700",
  "Roofing": "bg-sky-100 text-sky-700",
};

export default function VendorsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Vendors</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{mockVendors.length} vendors in directory</p>
        </div>
        <Button size="md">
          <Plus className="h-4 w-4" />
          Add Vendor
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {mockVendors.map(v => (
          <Card key={v.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                    <Package className="h-4 w-4 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{v.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[v.category] ?? "bg-slate-100 text-slate-600"}`}>
                      {v.category}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{v.contact}</p>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{v.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{v.email}</span>
                </div>
              </div>

              {v.notes && (
                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500 border-t border-slate-50 dark:border-slate-800 pt-2">{v.notes}</p>
              )}

              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">Edit</Button>
                <Button variant="ghost" size="sm" className="flex-1">History</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
