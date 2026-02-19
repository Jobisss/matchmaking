import Link from "next/link";
import { Plus, Search, Filter } from "lucide-react";
import { prisma } from "@/lib/db";
import { RoomCard } from "@/components/rooms/RoomCard";

// Force dynamic rendering to ensure we always get the latest rooms
export const dynamic = "force-dynamic";

export default async function LobbyPage() {
    const rooms = await prisma.room.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            _count: {
                select: { members: true },
            },
        },
    });

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Game Lobby</h1>
                    <p className="text-muted-foreground mt-1">
                        Find a room to join or create your own.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Search Input Placeholder */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search rooms..."
                            className="pl-9 pr-4 py-2 rounded-lg border border-input bg-background/50 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-full md:w-64 transition-all"
                        />
                    </div>

                    <button className="p-2 rounded-lg border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors">
                        <Filter className="h-5 w-5" />
                    </button>

                    <Link
                        href="/rooms/create"
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        <span>New Room</span>
                    </Link>
                </div>
            </div>

            {rooms.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-border rounded-xl bg-card/50">
                    <h3 className="text-xl font-semibold text-foreground mb-2">No rooms found</h3>
                    <p className="text-muted-foreground mb-6">
                        Be the first one to start a game!
                    </p>
                    <Link
                        href="/rooms/create"
                        className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        Create a Room
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {rooms.map((room) => (
                        <RoomCard key={room.id} room={room} />
                    ))}
                </div>
            )}
        </div>
    );
}
