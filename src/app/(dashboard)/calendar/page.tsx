"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { mockTasks, mockProjects } from "@/lib/mock-data";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const tradeColors: Record<string, string> = {
  Excavation: "bg-amber-100 text-amber-800 border-l-2 border-amber-500",
  Concrete: "bg-slate-100 text-slate-800 border-l-2 border-slate-500",
  Carpentry: "bg-orange-100 text-orange-800 border-l-2 border-orange-500",
  Roofing: "bg-sky-100 text-sky-800 border-l-2 border-sky-500",
  Electrical: "bg-yellow-100 text-yellow-800 border-l-2 border-yellow-500",
  Plumbing: "bg-blue-100 text-blue-800 border-l-2 border-blue-500",
  Mechanical: "bg-purple-100 text-purple-800 border-l-2 border-purple-500",
  Insulation: "bg-green-100 text-green-800 border-l-2 border-green-500",
  Drywall: "bg-pink-100 text-pink-800 border-l-2 border-pink-500",
  Flooring: "bg-rose-100 text-rose-800 border-l-2 border-rose-500",
  Painting: "bg-indigo-100 text-indigo-800 border-l-2 border-indigo-500",
};

function getTasksForDate(date: Date) {
  return mockTasks.filter(t => {
    const start = new Date(t.planned_start);
    const end = new Date(t.planned_finish);
    return date >= start && date <= end;
  });
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 1));
  const [view, setView] = useState<"month" | "list">("month");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prev = () => setCurrentDate(new Date(year, month - 1, 1));
  const next = () => setCurrentDate(new Date(year, month + 1, 1));

  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  const upcomingTasks = mockTasks
    .filter(t => new Date(t.planned_start) >= new Date())
    .sort((a, b) => new Date(a.planned_start).getTime() - new Date(b.planned_start).getTime())
    .slice(0, 10);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calendar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Construction schedule and subcontractor appointments</p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            {(["month", "list"] as const).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 text-sm font-medium capitalize transition-all ${view === v ? "bg-orange-500 text-white" : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"}`}
              >
                {v}
              </button>
            ))}
          </div>
          <Button size="sm">
            <Plus className="h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {view === "month" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <Card className="lg:col-span-3">
            {/* Calendar Nav */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
              <button onClick={prev} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <ChevronLeft className="h-5 w-5 text-slate-500" />
              </button>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {MONTHS[month]} {year}
              </h2>
              <button onClick={next} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                <ChevronRight className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800">
              {DAYS.map(d => (
                <div key={d} className="py-2 text-center text-xs font-semibold text-slate-400 uppercase tracking-wide">{d}</div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-24 border-r border-b border-slate-50 dark:border-slate-800/50 bg-slate-50/30 dark:bg-slate-900/30" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const date = new Date(year, month, day);
                const tasks = getTasksForDate(date);
                const isToday = new Date().toDateString() === date.toDateString();
                const isSelected = selectedDate?.toDateString() === date.toDateString();

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDate(date)}
                    className={`min-h-24 border-r border-b border-slate-100 dark:border-slate-800/50 p-1.5 cursor-pointer transition-all ${isSelected ? "bg-orange-50 dark:bg-orange-900/10" : "hover:bg-slate-50 dark:hover:bg-slate-800/30"}`}
                  >
                    <div className={`h-6 w-6 flex items-center justify-center rounded-full text-xs font-semibold mb-1 ${isToday ? "bg-orange-500 text-white" : "text-slate-600 dark:text-slate-400"}`}>
                      {day}
                    </div>
                    <div className="space-y-0.5">
                      {tasks.slice(0, 2).map(t => (
                        <div key={t.id} className={`text-xs px-1 py-0.5 rounded truncate ${tradeColors[t.trade] ?? "bg-slate-100 text-slate-700"}`}>
                          {t.title}
                        </div>
                      ))}
                      {tasks.length > 2 && (
                        <div className="text-xs text-slate-400 pl-1">+{tasks.length - 2} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Side Panel */}
          <div className="space-y-4">
            {selectedDate ? (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>{selectedDate.toLocaleDateString("en-US", { month: "long", day: "numeric" })}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedTasks.length === 0 && (
                    <p className="text-sm text-slate-400">No tasks this day</p>
                  )}
                  {selectedTasks.map(t => {
                    const proj = mockProjects.find(p => p.id === t.project_id);
                    return (
                      <div key={t.id} className={`p-2.5 rounded-lg text-xs ${tradeColors[t.trade] ?? "bg-slate-100"}`}>
                        <p className="font-semibold">{t.title}</p>
                        <p className="mt-0.5 opacity-70">{proj?.name}</p>
                        <p className="mt-0.5 opacity-70">{formatDate(t.planned_start)} → {formatDate(t.planned_finish)}</p>
                        <p className="mt-1 font-medium capitalize">{t.status.replace("_", " ")}</p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-400 text-center py-4">Click a day to see scheduled tasks</p>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Trade Legend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {Object.entries(tradeColors).map(([trade, cls]) => (
                  <div key={trade} className={`px-2.5 py-1.5 rounded text-xs font-medium ${cls}`}>{trade}</div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* List View */
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingTasks.map(t => {
                const proj = mockProjects.find(p => p.id === t.project_id);
                return (
                  <div key={t.id} className="flex items-center gap-4 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className={`w-1.5 h-12 rounded-full flex-shrink-0 ${t.status === "completed" ? "bg-green-500" : t.status === "in_progress" ? "bg-blue-500" : "bg-slate-300"}`} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">{t.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{proj?.name} · {t.trade}</p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="text-slate-700 dark:text-slate-300 font-medium">{formatDate(t.planned_start)}</p>
                      <p className="text-slate-400 mt-0.5">→ {formatDate(t.planned_finish)}</p>
                    </div>
                    <Badge variant={t.status === "completed" ? "success" : t.status === "in_progress" ? "info" : "default"}>
                      {t.status.replace("_", " ")}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
