import { CreateRoomForm } from "@/components/rooms/CreateRoomForm";

export default function CreateRoomPage() {
    return (
        <div className="container mx-auto px-4 py-10 flex justify-center">
            <div className="w-full max-w-md space-y-6">
                <div className="space-y-2 text-center">
                    <h1 className="text-3xl font-bold text-foreground">Create a Room</h1>
                    <p className="text-muted-foreground">Start a new activity and invite others to join.</p>
                </div>
                <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm p-6">
                    <CreateRoomForm />
                </div>
            </div>
        </div>
    );
}
