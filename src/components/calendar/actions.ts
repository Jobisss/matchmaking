"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function saveAvailability(timeSlots: object) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Not authenticated" };

    const userId = Number(session.user.id);

    try {
        console.log("Saving availability for user:", userId);
        console.log("Time slots data:", JSON.stringify(timeSlots, null, 2));

        // Check if schedule exists
        const existingSchedule = await prisma.schedule.findFirst({
            where: { userId }
        });

        if (existingSchedule) {
            await prisma.schedule.update({
                where: { id: existingSchedule.id },
                data: { timeSlots }
            });
        } else {
            await prisma.schedule.create({
                data: {
                    userId,
                    timeSlots
                }
            });
        }

        revalidatePath("/dashboard");
        return { success: true };
    } catch (error) {
        console.error(error);
        return { error: "Failed to save availability" };
    }
}

export async function createEvent(roomId: number, title: string, description: string, start: Date, end: Date) {
    const session = await auth();
    if (!session?.user?.id) return { error: "Not authenticated" };
    // Add validation: Only host can create event?

    try {
        await prisma.event.create({
            data: {
                roomId,
                title,
                description,
                startDateTime: start,
                endDateTime: end
            }
        });
        revalidatePath(`/rooms/${roomId}`);
        return { success: true };
    } catch (error) {
        console.error(error);
        return { error: "Failed to create event" };
    }
}
