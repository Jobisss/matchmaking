"use client";

import { createRoom } from "@/app/actions";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export function CreateRoomForm() {
    const [isPublic, setIsPublic] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (formData: FormData) => {
        setIsLoading(true);
        // Add logic to handle checkbox value manually if needed, 
        // but native form submission usually handles "on" for checked checkboxes.
        // However, uncontrolled checkboxes might need care if we are manipulating formData.
        // For Native Server Actions, standard <form action={createRoom}> works fine.
        // But we want to show loading state, so we wrap it.
        await createRoom(formData);
        // Redirect happens on server, but if it fails we might want to unset loading.
        // In successful redirect, this component unmounts.
    };

    return (
        <form action={handleSubmit} className="space-y-6">
            <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground">Room Title</label>
                <input
                    type="text"
                    name="title"
                    id="title"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="e.g., Casual Soccer Match"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="activityType" className="text-sm font-medium leading-none text-foreground">Activity</label>
                    <input
                        type="text"
                        name="activityType"
                        id="activityType"
                        required
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="e.g., Soccer"
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="category" className="text-sm font-medium leading-none text-foreground">Category</label>
                    <select
                        name="category"
                        id="category"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <option value="Sports">Sports</option>
                        <option value="Games">Games</option>
                        <option value="Study">Study</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label htmlFor="minPeople" className="text-sm font-medium leading-none text-foreground">Min People</label>
                    <input
                        type="number"
                        name="minPeople"
                        id="minPeople"
                        min="2"
                        defaultValue="2"
                        required
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor="maxPeople" className="text-sm font-medium leading-none text-foreground">Max People</label>
                    <input
                        type="number"
                        name="maxPeople"
                        id="maxPeople"
                        min="2"
                        defaultValue="10"
                        required
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                    />
                </div>
            </div>

            <div className="flex items-center space-x-2">
                <input
                    type="checkbox"
                    name="isPublic"
                    id="isPublic"
                    checked={isPublic}
                    onChange={(e) => setIsPublic(e.target.checked)}
                    className="h-4 w-4 rounded border-primary text-primary focus:ring-ring"
                />
                <label htmlFor="isPublic" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground">
                    Public Room
                </label>
            </div>

            {!isPublic && (
                <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium leading-none text-foreground">Room Password</label>
                    <input
                        type="password"
                        name="password"
                        id="password"
                        required={!isPublic}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
                        placeholder="Top secret password"
                    />
                </div>
            )}

            <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full"
            >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Room
            </button>
        </form>
    );
}
