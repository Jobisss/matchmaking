"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function sendMessage(roomId: number, content: string) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Not authenticated" };

    const userId = Number(session.user.id);

    try {
        const message = await prisma.message.create({
            data: {
                content,
                roomId,
                userId,
            },
        });

        // revalidatePath(`/rooms/${roomId}`); // Removed to prevent full page reload on chat
        return { success: true, message };
    } catch (error) {
        console.error("Failed to send message:", error);
        return { error: "Failed to send message" };
    }
}

export async function getMessages(roomId: number) {
    // In a real app, you might want to verify membership here
    return await prisma.message.findMany({
        where: { roomId },
        include: {
            user: {
                select: { name: true },
            },
        },
        orderBy: { createdAt: "asc" },
    });
}
