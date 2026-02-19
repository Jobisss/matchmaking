"use client";

import { useState, useEffect } from "react";
import { saveAvailability } from "./actions";

// Simple grid for Monday-Sunday, 8am - 10pm
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 8 to 22

// Helper to get dates for the current week (starting Monday)
const getWeekDates = () => {
    const dates = [];
    const curr = new Date();
    const first = curr.getDate() - curr.getDay() + 1; // First day is the day of the month - the day of the week + 1

    for (let i = 0; i < 7; i++) {
        const next = new Date(curr.setDate(first + i));
        dates.push({
            dayName: DAYS[i], // Mon, Tue...
            dateString: next.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), // 19/02
            fullDate: next.toISOString().split('T')[0] // 2026-02-19
        });
    }
    return dates;
};

interface Event {
    id: number;
    title: string;
    description: string | null;
    startDateTime: Date;
    endDateTime: Date;
}

interface WeeklyPlannerProps {
    initialSchedule: Record<string, number[]> | null;
    memberSchedules: {
        userId: number;
        name: string;
        slots: Record<string, number[]>;
    }[];
    totalMembers: number;
    roomId: number;
    existingEvents: Event[];
    isHost: boolean;
}

import { createEvent } from "./actions";

export function WeeklyPlanner({ initialSchedule, memberSchedules, totalMembers, roomId, existingEvents, isHost }: WeeklyPlannerProps) {
    // Initialize with props data
    const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set());
    const [dragStart, setDragStart] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    // Draft Event State (Blue selection for scheduling)
    const [draftSlots, setDraftSlots] = useState<Set<string>>(new Set());

    // Sync state with props when they load/change
    useEffect(() => {
        const initial = new Set<string>();
        if (initialSchedule) {
            Object.entries(initialSchedule).forEach(([date, hours]) => {
                if (Array.isArray(hours)) {
                    hours.forEach(hour => {
                        initial.add(`${date}|${hour}`);
                    });
                }
            });
        }
        setSelectedSlots(initial);
    }, [initialSchedule]);

    const [isSaving, setIsSaving] = useState(false);
    // Modes: 
    // "me" = Edit My Availability
    // "group" = View Group Heatmap (Read Only)
    // "schedule" = View Group Heatmap + Drag to Create Event
    const [viewMode, setViewMode] = useState<"me" | "group" | "schedule">("me");

    // Modal State
    const [showEventModal, setShowEventModal] = useState(false);
    const [newEventData, setNewEventData] = useState({ title: "", description: "" });

    const weekDates = getWeekDates();

    // --- Drag & Drop Logic ---
    const handleMouseDown = (date: string, hour: number) => {
        if (viewMode === "group") return;

        setIsDragging(true);
        const key = `${date}|${hour}`;
        setDragStart(key);

        if (viewMode === "me") {
            // Toggle Availability
            toggleSlot(date, hour);
        } else if (viewMode === "schedule") {
            // Start Event Draft
            // Clear previous draft on new drag? Yes.
            const newDraft = new Set<string>();
            newDraft.add(key);
            setDraftSlots(newDraft);
        }
    };

    const handleMouseEnter = (date: string, hour: number) => {
        if (!isDragging || !dragStart) return;

        if (viewMode === "me") {
            toggleSlot(date, hour);
        } else if (viewMode === "schedule") {
            // range select logic using dragStart and current
            // Simple version: just add to set like paint
            // Better version: Rectangle selection (row/col logic)
            // For now: Paint logic is easier to implement quickly
            const newDraft = new Set(draftSlots);
            newDraft.add(`${date}|${hour}`);
            setDraftSlots(newDraft);
        }
    };

    const handleMouseUp = () => {
        if (isDragging && viewMode === "schedule" && draftSlots.size > 0) {
            // Open modal on release if we have a draft
            setShowEventModal(true);
        }
        setIsDragging(false);
        setDragStart(null);
    };

    const toggleSlot = (date: string, hour: number) => {
        const key = `${date}|${hour}`;
        const newSlots = new Set(selectedSlots);
        if (newSlots.has(key)) {
            newSlots.delete(key);
        } else {
            newSlots.add(key);
        }
        setSelectedSlots(newSlots);
    };

    // --- Save Availability ---
    const handleSaveAvailability = async () => {
        setIsSaving(true);
        try {
            const slotsObj: Record<string, number[]> = {};
            selectedSlots.forEach(slot => {
                const [date, hour] = slot.split("|");
                if (!slotsObj[date]) slotsObj[date] = [];
                slotsObj[date].push(Number(hour));
            });

            await saveAvailability(slotsObj);
            alert("Availability saved successfully!");
        } catch (e) {
            console.error("Error saving:", e);
            alert("Failed to save availability.");
        } finally {
            setIsSaving(false);
        }
    };

    // --- Create Event Logic ---
    const handleCreateEvent = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            // Use draftSlots for the event
            const sortedSlots = Array.from(draftSlots).map(s => {
                const [d, h] = s.split("|");
                return { date: d, hour: parseInt(h), original: s };
            }).sort((a, b) => {
                if (a.date !== b.date) return a.date.localeCompare(b.date);
                return a.hour - b.hour;
            });

            if (sortedSlots.length === 0) return;

            const first = sortedSlots[0];
            const last = sortedSlots[sortedSlots.length - 1];

            // Construct Dates
            const startDate = new Date(`${first.date}T${first.hour.toString().padStart(2, '0')}:00:00`);
            const endDate = new Date(`${last.date}T${(last.hour + 1).toString().padStart(2, '0')}:00:00`);

            const result = await createEvent(roomId, newEventData.title, newEventData.description, startDate, endDate);

            if (result.success) {
                setShowEventModal(false);
                setNewEventData({ title: "", description: "" });
                setDraftSlots(new Set()); // Clear draft
                alert("Event created successfully!");
                // Trigger refresh or Optimistic update?
                // For now, page reload is needed to see it unless we add it to local state
                window.location.reload();
            } else {
                alert("Failed to create event.");
            }

        } catch (err) {
            console.error(err);
            alert("Error creating event.");
        } finally {
            setIsSaving(false);
        }
    };

    // --- Render Helpers ---

    const getGroupStats = (date: string, hour: number) => {
        let count = 0;
        memberSchedules.forEach(member => {
            if (member.slots?.[date]?.includes(hour)) {
                count++;
            }
        });
        return count;
    };

    // Check if a slot is part of an existing event
    const getEventForSlot = (date: string, hour: number) => {
        const slotStart = new Date(`${date}T${hour.toString().padStart(2, '0')}:00:00`).getTime();
        return existingEvents.find(ev => {
            const evStart = new Date(ev.startDateTime).getTime();
            const evEnd = new Date(ev.endDateTime).getTime();
            return slotStart >= evStart && slotStart < evEnd;
        });
    };

    const renderCell = (day: { fullDate: string }, hour: number) => {
        const key = `${day.fullDate}|${hour}`;
        const existingEvent = getEventForSlot(day.fullDate, hour);

        if (existingEvent) {
            // Check if this slot is the start of the event to show title
            // We compare timestamps. existingEvent.startDateTime might be ISO string or Date object.
            const eventStart = new Date(existingEvent.startDateTime).getTime();
            const slotStart = new Date(`${day.fullDate}T${hour.toString().padStart(2, '0')}:00:00`).getTime();
            const isStart = Math.abs(eventStart - slotStart) < 1000; // Allow 1s diff just in case

            return (
                <div
                    key={key}
                    className={`h-10 border-l-4 border-red-400 bg-red-50/50 p-1 overflow-hidden text-xs font-medium ${isStart ? 'text-red-900' : 'text-transparent'}`}
                    title={`${existingEvent.title}: ${existingEvent.description || ''}`}
                >
                    {isStart ? existingEvent.title : ''}
                </div>
            );
        }

        // Render Draft Selection (Blue -> Indigo)
        if (viewMode === "schedule" && draftSlots.has(key)) {
            return (
                <div
                    key={key}
                    onMouseDown={() => handleMouseDown(day.fullDate, hour)}
                    onMouseEnter={() => handleMouseEnter(day.fullDate, hour)}
                    className="h-10 bg-indigo-400/50 border border-indigo-500 cursor-crosshair"
                />
            );
        }

        if (viewMode === "me") {
            const isSelected = selectedSlots.has(key);
            return (
                <div
                    key={key}
                    onMouseDown={() => handleMouseDown(day.fullDate, hour)}
                    onMouseEnter={() => handleMouseEnter(day.fullDate, hour)}
                    className={`h-10 cursor-pointer transition-all border-b border-r border-border/30 ${isSelected
                        ? "bg-primary/80"
                        : "bg-card hover:bg-accent"
                        }`}
                />
            );
        } else {
            // Group Mode OR Schedule Mode (Background)
            const count = getGroupStats(day.fullDate, hour);
            const intensity = totalMembers > 0 ? count / totalMembers : 0;

            let bgColor = "bg-muted/30";
            let textColor = "text-muted-foreground/0";

            if (count > 0) {
                if (intensity === 1) { bgColor = "bg-green-600"; textColor = "text-white"; }
                else if (intensity >= 0.75) { bgColor = "bg-green-500"; textColor = "text-white"; }
                else if (intensity >= 0.5) { bgColor = "bg-green-400"; textColor = "text-white"; }
                else if (intensity >= 0.25) { bgColor = "bg-green-300"; textColor = "text-green-900"; }
                else { bgColor = "bg-green-200"; textColor = "text-green-900"; }
            }

            const cursorClass = viewMode === "schedule" ? "cursor-crosshair" : "cursor-default";

            return (
                <div
                    key={key}
                    onMouseDown={viewMode === "schedule" ? () => handleMouseDown(day.fullDate, hour) : undefined}
                    onMouseEnter={viewMode === "schedule" ? () => handleMouseEnter(day.fullDate, hour) : undefined}
                    className={`h-10 border-b border-r border-border/30 flex items-center justify-center text-xs font-medium ${bgColor} ${textColor} ${cursorClass}`}
                >
                    {count > 0 && <span>{count}/{totalMembers}</span>}
                </div>
            );
        }
    };

    return (
        <div className="border border-border rounded-xl bg-card p-6 shadow-sm select-none" onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h3 className="text-lg font-semibold text-foreground">
                        {viewMode === "me" ? "My Planner" : viewMode === "schedule" ? "Schedule Event" : "Group Heatmap"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {viewMode === "me" && "Click and drag to set your free time."}
                        {viewMode === "group" && "See when everyone is free."}
                        {viewMode === "schedule" && "Drag on the grid to create a new event."}
                    </p>
                </div>

                <div className="flex gap-2">
                    <div className="flex items-center gap-1 bg-muted p-1 rounded-lg mr-4">
                        <button onClick={() => setViewMode("me")} className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${viewMode === "me" ? "bg-background shadow-sm" : "text-muted-foreground"}`}>Me</button>
                        <button onClick={() => setViewMode("group")} className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${viewMode === "group" ? "bg-background shadow-sm" : "text-muted-foreground"}`}>Group</button>
                    </div>

                    {/* Action Buttons */}
                    {viewMode === "me" && (
                        <button
                            onClick={handleSaveAvailability}
                            disabled={isSaving}
                            className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-all shadow-sm"
                        >
                            Save Availability
                        </button>
                    )}

                    {/* Schedule Mode Toggle */}
                    {isHost && (
                        <button
                            onClick={() => setViewMode(viewMode === "schedule" ? "group" : "schedule")}
                            className={`px-4 py-2 border rounded-md text-sm font-medium transition-all ${viewMode === "schedule" ? "bg-primary text-primary-foreground border-primary" : "border-primary text-primary hover:bg-primary/10"}`}
                        >
                            {viewMode === "schedule" ? "Done Scheduling" : "Schedule Event"}
                        </button>
                    )}
                </div>
            </div>

            {/* Grid */}
            <div className="overflow-x-auto">
                <div className="grid grid-cols-8 min-w-[700px] border-l border-t border-border">
                    {/* Header Row */}
                    <div className="p-2 border-b border-r border-border bg-muted/20"></div>
                    {weekDates.map(day => (
                        <div key={day.fullDate} className="text-center p-2 border-b border-r border-border bg-muted/20">
                            <div className="font-bold text-foreground text-sm">{day.dayName}</div>
                            <div className="text-xs text-muted-foreground">{day.dateString}</div>
                        </div>
                    ))}

                    {/* Time Rows */}
                    {HOURS.map(hour => (
                        <div key={hour} className="contents">
                            {/* Time Label */}
                            <div className="p-2 text-xs text-muted-foreground text-right border-b border-r border-border bg-muted/10 h-10 flex items-center justify-end pr-3">
                                {hour}:00
                            </div>
                            {/* Days */}
                            {weekDates.map(day => renderCell(day, hour))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Create Event Modal */}
            {showEventModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-card border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-4 border-b border-border bg-muted/50">
                            <h3 className="font-semibold text-lg">Schedule New Event</h3>
                        </div>
                        <form onSubmit={handleCreateEvent} className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Event Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 rounded-md border border-input bg-background"
                                    placeholder="e.g. Weekly RPG Session"
                                    value={newEventData.title}
                                    onChange={e => setNewEventData({ ...newEventData, title: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Description (Optional)</label>
                                <textarea
                                    className="w-full px-3 py-2 rounded-md border border-input bg-background min-h-[100px]"
                                    placeholder="Add details about the event..."
                                    value={newEventData.description}
                                    onChange={e => setNewEventData({ ...newEventData, description: e.target.value })}
                                />
                            </div>
                            <div className="pt-4 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowEventModal(false)}
                                    className="px-4 py-2 text-sm font-medium hover:bg-accent rounded-md"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
                                >
                                    {isSaving ? "Creating..." : "Create Event"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
