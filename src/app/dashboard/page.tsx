import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { Plus, Settings, LogOut } from "lucide-react";
import { RoomCard } from "@/components/rooms/RoomCard";
import { signOut } from "@/auth";

export default async function DashboardPage() {
    const session = await auth();
    if (!session?.user) return null; // Middleware handles redirect, but type safety

    const hostedRooms = await prisma.room.findMany({
        where: { hostId: Number(session.user.id) },
        include: { _count: { select: { members: true } } },
        orderBy: { createdAt: "desc" },
    });

    const joinedRooms = await prisma.room.findMany({
        where: {
            members: {
                some: { userId: Number(session.user.id) },
            },
            hostId: { not: Number(session.user.id) }, // Exclude hosted rooms if membership is also there
        },
        include: { _count: { select: { members: true } } },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                    <p className="text-muted-foreground">Manage your rooms and games.</p>
                </div>
                <div className="flex gap-4">
                    <Link
                        href="/rooms/create"
                        className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors"
                    >
                        <Plus className="h-4 w-4" />
                        <span>New Room</span>
                    </Link>
                    <form
                        action={async () => {
                            "use server";
                            await signOut({ redirectTo: "/" });
                        }}
                    >
                        <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-input hover:bg-accent hover:text-accent-foreground transition-colors">
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    </form>
                </div>
            </div>

            <div className="space-y-12">
                <section>
                    <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                        <Settings className="w-5 h-5" /> Hosted Rooms
                    </h2>
                    {hostedRooms.length === 0 ? (
                        <div className="p-8 border border-dashed border-border rounded-xl bg-card/50 text-center">
                            <p className="text-muted-foreground">You haven't created any rooms yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {hostedRooms.map((room) => (
                                <RoomCard key={room.id} room={room} />
                            ))}
                        </div>
                    )}
                </section>

                <section>
                    <h2 className="text-xl font-semibold text-foreground mb-4">Joined Rooms</h2>
                    {joinedRooms.length === 0 ? (
                        <div className="p-8 border border-dashed border-border rounded-xl bg-card/50 text-center">
                            <p className="text-muted-foreground">You haven't joined any rooms yet.</p>
                            <Link href="/lobby" className="text-primary hover:underline mt-2 inline-block">
                                Browse Lobby
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {joinedRooms.map((room) => (
                                <RoomCard key={room.id} room={room} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
