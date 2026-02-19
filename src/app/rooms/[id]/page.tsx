import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { WeeklyPlanner } from "@/components/calendar/WeeklyPlanner";
import { JoinRoomButton } from "@/components/rooms/JoinRoomButton";
import { Calendar, MessageCircle, Users, Clock } from "lucide-react";
import { Prisma } from "@prisma/client";

type RoomWithRelations = Prisma.RoomGetPayload<{
    include: {
        host: true;
        members: {
            include: { user: true };
        };
        events: true;
    };
}>;

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const roomId = parseInt(id);
    const session = await auth();

    if (!session?.user?.id) {
        redirect(`/login?callbackUrl=/rooms/${roomId}`);
    }

    const userId = Number(session.user.id);

    const room = await prisma.room.findUnique({
        where: { id: roomId },
        include: {
            host: true,
            members: {
                include: { user: true },
            },
            events: true,
        },
    }) as RoomWithRelations | null;

    if (!room) notFound();

    // Check membership
    const isMember = room.members.some((m) => m.userId === userId);
    const isHost = room.hostId === userId;

    if (!isMember) {
        return (
            <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[60vh]">
                <div className="max-w-md w-full text-center space-y-6">
                    <div className="mb-4">
                        <h1 className="text-3xl font-bold mb-2">{room.title}</h1>
                        <p className="text-muted-foreground">Hosted by {room.host.name}</p>
                    </div>

                    <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
                        <Users className="w-12 h-12 mx-auto mb-4 text-primary" />
                        <h2 className="text-xl font-semibold mb-2">Join to Participate</h2>
                        <p className="text-muted-foreground mb-6">
                            You need to be a member of this room to view the agenda, schedule events, and chat with other members.
                        </p>

                        <JoinRoomButton roomId={roomId} />
                    </div>
                </div>
            </div>
        );
    }

    // Fetch current user's schedule
    const userSchedule = await prisma.schedule.findFirst({
        where: { userId },
    });

    // Fetch schedules for all room members
    const memberIds = room.members.map(m => m.userId);
    const memberSchedules = await prisma.schedule.findMany({
        where: {
            userId: { in: memberIds }
        },
        include: {
            user: {
                select: { name: true }
            }
        }
    });

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                    {room.title}
                    <span className="text-sm px-2 py-1 bg-accent text-accent-foreground rounded-md font-normal">
                        {room.category}
                    </span>
                </h1>
                <p className="text-muted-foreground mt-2 flex items-center gap-4">
                    <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" /> {room.members.length} / {room.maxPeople} Members
                    </span>
                    <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" /> Host: {room.host.name}
                    </span>
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content Area: Agenda & Info */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Events Section */}
                    <div className="bg-card border border-border rounded-xl p-6">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            Scheduled Events
                        </h2>
                        {room.events.length === 0 ? (
                            <p className="text-muted-foreground text-sm">No events scheduled yet.</p>
                        ) : (
                            <ul className="space-y-3">
                                {room.events.map(event => (
                                    <li key={event.id} className="p-3 bg-muted rounded-lg flex justify-between items-center">
                                        <div>
                                            <h4 className="font-medium">{event.title}</h4>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(event.startDateTime).toLocaleString()}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Availability / Weekly Planner */}
                    <div>
                        <h2 className="text-xl font-semibold mb-4 text-foreground">Availability Planner</h2>
                        <p className="text-sm text-muted-foreground mb-4">
                            Select your free times to help the host schedule an event.
                            Switch to "Group View" to see when everyone is free.
                        </p>
                        <WeeklyPlanner
                            key={roomId}
                            initialSchedule={userSchedule?.timeSlots as Record<string, number[]> | null}
                            memberSchedules={memberSchedules.map(s => ({
                                userId: s.userId,
                                name: s.user.name,
                                slots: s.timeSlots as Record<string, number[]>
                            }))}
                            totalMembers={room.members.length}
                            roomId={roomId}
                            existingEvents={room.events}
                            isHost={isHost}
                        />
                    </div>

                </div>

                {/* Sidebar: Chat */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24">
                        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            <MessageCircle className="w-5 h-5 text-primary" />
                            Room Chat
                        </h2>
                        <ChatWindow roomId={roomId} currentUserId={userId} />
                    </div>
                </div>

            </div>
        </div>
    );
}
