"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Folder, File, FileText, Image, Upload } from "lucide-react";

const FOLDERS = ["Plans", "Permits", "Contracts", "Estimates", "Photos", "Invoices", "Inspections"];

const mockDocs = [
  { id: "D1", folder: "Plans", name: "Lakefront Home — Architectural Plans v3.pdf", size: "8.2 MB", date: "2026-01-10", type: "pdf" },
  { id: "D2", folder: "Plans", name: "Lakefront Home — Structural Plans.pdf", size: "5.1 MB", date: "2026-01-10", type: "pdf" },
  { id: "D3", folder: "Permits", name: "Building Permit BP-2026-0042.pdf", size: "1.2 MB", date: "2026-01-12", type: "pdf" },
  { id: "D4", folder: "Contracts", name: "Whitfield — Signed Contract.pdf", size: "3.4 MB", date: "2026-01-05", type: "pdf" },
  { id: "D5", folder: "Photos", name: "Foundation Pour Day 1.jpg", size: "4.7 MB", date: "2026-02-10", type: "img" },
  { id: "D6", folder: "Photos", name: "Framing Progress Week 3.jpg", size: "5.1 MB", date: "2026-03-15", type: "img" },
  { id: "D7", folder: "Invoices", name: "Northeast Excavation Invoice #1041.pdf", size: "0.8 MB", date: "2026-01-28", type: "pdf" },
];

const fileIcon = (type: string) => {
  if (type === "img") return <Image className="h-5 w-5 text-blue-500" />;
  return <FileText className="h-5 w-5 text-red-400" />;
};

export default function DocumentsPage() {
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const filtered = activeFolder ? mockDocs.filter(d => d.folder === activeFolder) : mockDocs;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Documents</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{mockDocs.length} files across {FOLDERS.length} folders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="md">
            <Upload className="h-4 w-4" />
            Upload
          </Button>
          <Button size="md">
            <Plus className="h-4 w-4" />
            New Folder
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Folder Sidebar */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveFolder(null)}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${!activeFolder ? "bg-orange-500 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
          >
            <Folder className="h-4 w-4" />
            All Files
            <span className="ml-auto text-xs">{mockDocs.length}</span>
          </button>
          {FOLDERS.map(f => {
            const count = mockDocs.filter(d => d.folder === f).length;
            return (
              <button
                key={f}
                onClick={() => setActiveFolder(f)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeFolder === f ? "bg-orange-500 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}
              >
                <Folder className="h-4 w-4" />
                {f}
                {count > 0 && <span className="ml-auto text-xs">{count}</span>}
              </button>
            );
          })}
        </div>

        {/* File List */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>{activeFolder ?? "All Files"}</CardTitle>
            </CardHeader>
            <CardContent>
              {filtered.length === 0 && (
                <div className="py-12 text-center">
                  <Folder className="h-12 w-12 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-400">No files in this folder</p>
                  <Button variant="outline" size="sm" className="mt-3">
                    <Upload className="h-4 w-4" />
                    Upload File
                  </Button>
                </div>
              )}
              <div className="space-y-1">
                {filtered.map(doc => (
                  <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group">
                    {fileIcon(doc.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate group-hover:text-orange-600 transition-colors">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.folder} · {doc.size} · {doc.date}</p>
                    </div>
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
