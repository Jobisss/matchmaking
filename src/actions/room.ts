"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function joinRoom(roomId: number) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Not authenticated" };

    const userId = Number(session.user.id);

    try {
        // Check if already a member
        const existingMembership = await prisma.membership.findUnique({
            where: {
                userId_roomId: {
                    userId,
                    roomId,
                },
            },
        });

        if (existingMembership) {
            return { success: true, message: "Already a member" };
        }

        // Check capacity
        const room = await prisma.room.findUnique({
            where: { id: roomId },
            include: { _count: { select: { members: true } } },
        });

        if (!room) return { error: "Room not found" };
        if (room._count.members >= room.maxPeople) return { error: "Room is full" };

        // Create membership
        await prisma.membership.create({
            data: {
                userId,
                roomId,
            },
        });

        revalidatePath(`/rooms/${roomId}`);
        revalidatePath("/dashboard");
        revalidatePath("/lobby");
        return { success: true };
    } catch (error) {
        console.error("Failed to join room:", error);
        return { error: "Failed to join room" };
    }
}
