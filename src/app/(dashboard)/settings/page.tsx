"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, User, Bell, Shield, CreditCard, Palette } from "lucide-react";

const TABS = [
  { label: "Company", icon: Building2 },
  { label: "Profile", icon: User },
  { label: "Notifications", icon: Bell },
  { label: "Security", icon: Shield },
  { label: "Billing", icon: CreditCard },
  { label: "Appearance", icon: Palette },
];

function Field({ label, defaultVal, type = "text" }: { label: string; defaultVal: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</label>
      <input
        type={type}
        defaultValue={defaultVal}
        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage your BuilderOS account and preferences</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Sidebar */}
        <div className="space-y-1">
          {TABS.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${label === "Company" ? "bg-orange-500 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="h-16 w-16 rounded-xl bg-orange-500 flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Rivera Construction LLC</p>
                  <Button variant="outline" size="sm" className="mt-1.5">Change Logo</Button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Company Name" defaultVal="Rivera Construction LLC" />
                <Field label="License Number" defaultVal="CT-GC-0042891" />
                <Field label="Phone" defaultVal="(203) 555-0100" type="tel" />
                <Field label="Email" defaultVal="info@riveraconstruction.com" type="email" />
                <div className="col-span-2">
                  <Field label="Address" defaultVal="45 Harbor Rd, Westport, CT 06880" />
                </div>
                <Field label="Default Markup %" defaultVal="18" type="number" />
                <Field label="Fiscal Year Start" defaultVal="January" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="md">Cancel</Button>
                <Button size="md">Save Changes</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Default Budget Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">These categories will be pre-populated when you create a new project.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {["Demolition", "Excavation", "Foundation", "Framing", "Roofing", "Siding", "Electrical", "Plumbing", "HVAC", "Insulation", "Drywall", "Flooring", "Paint", "Cabinets", "Finish Trim", "Landscaping"].map(cat => (
                  <label key={cat} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input type="checkbox" defaultChecked className="accent-orange-500 h-3.5 w-3.5" />
                    {cat}
                  </label>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button size="md">Save Defaults</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Supabase / Database</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">Connect BuilderOS to your Supabase project for full data persistence.</p>
              <Field label="Supabase URL" defaultVal={process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://your-project.supabase.co"} />
              <Field label="Supabase Anon Key" defaultVal="••••••••••••••••" type="password" />
              <div className="flex justify-end">
                <Button size="md">Test Connection</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
