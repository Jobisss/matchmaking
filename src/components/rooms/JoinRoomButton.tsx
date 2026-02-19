"use client";

import { useState } from "react";
import { joinRoom } from "@/actions/room";
import { Loader2, UserPlus } from "lucide-react";

export function JoinRoomButton({ roomId }: { roomId: number }) {
    const [isLoading, setIsLoading] = useState(false);

    const handleJoin = async () => {
        setIsLoading(true);
        await joinRoom(roomId);
        setIsLoading(false);
    };

    return (
        <button
            onClick={handleJoin}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 px-6 rounded-xl font-semibold text-lg hover:bg-primary/90 transition-all shadow-md disabled:opacity-50"
        >
            {isLoading ? (
                <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Joining...
                </>
            ) : (
                <>
                    <UserPlus className="w-5 h-5" />
                    Join Room to Participate
                </>
            )}
        </button>
    );
}
