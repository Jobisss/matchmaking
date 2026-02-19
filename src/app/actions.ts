"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export async function createRoom(formData: FormData) {
    const title = formData.get("title") as string;
    const activityType = formData.get("activityType") as string;
    const category = formData.get("category") as string;
    const minPeople = parseInt(formData.get("minPeople") as string);
    const maxPeople = parseInt(formData.get("maxPeople") as string);
    const isPublic = formData.get("isPublic") === "on";
    const password = formData.get("password") as string | null;

    const session = await auth();
    if (!session?.user?.id) {
        throw new Error("Not authenticated");
    }
    const userId = Number(session.user.id);

    const room = await prisma.room.create({
        data: {
            title,
            activityType,
            category,
            minPeople,
            maxPeople,
            isPublic,
            password: isPublic ? null : password,
            hostId: userId,
        },
    });

    // Automatically add the host as a member
    await prisma.membership.create({
        data: {
            userId: userId,
            roomId: room.id,
        },
    });

    redirect("/lobby");
}
