import Link from 'next/link';
import { Users, Lock, Unlock, Gamepad2, Hash, ArrowRight } from 'lucide-react';

interface RoomCardProps {
    room: {
        id: number;
        title: string;
        activityType: string;
        category: string;
        minPeople: number;
        maxPeople: number;
        isPublic: boolean;
        _count: {
            members: number;
        };
    };
}

export function RoomCard({ room }: RoomCardProps) {
    const currentPlayers = room._count.members;
    const isFull = currentPlayers >= room.maxPeople;

    return (
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
            <div className="mb-4 flex items-start justify-between">
                <div>
                    <h3 className="line-clamp-1 text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                        {room.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Gamepad2 className="h-3 w-3" />
                            {room.activityType}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            {room.category}
                        </span>
                    </div>
                </div>
                <div className={`rounded-full p-2 ${room.isPublic ? 'bg-green-500/10 text-green-600' : 'bg-amber-500/10 text-amber-600'}`}>
                    {room.isPublic ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                </div>
            </div>

            <div className="mt-auto space-y-4">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>
                            {currentPlayers} / {room.maxPeople}
                        </span>
                    </div>
                    <div className="h-2 w-16 overflow-hidden rounded-full bg-secondary">
                        <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${(currentPlayers / room.maxPeople) * 100}%` }}
                        />
                    </div>
                </div>

                <Link
                    href={`/rooms/${room.id}`}
                    className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-colors ${isFull
                            ? 'cursor-not-allowed bg-muted text-muted-foreground'
                            : 'bg-primary text-primary-foreground hover:bg-primary/90'
                        }`}
                >
                    {isFull ? 'Room Full' : 'Join Room'}
                    {!isFull && <ArrowRight className="h-4 w-4" />}
                </Link>
            </div>
        </div>
    );
}
