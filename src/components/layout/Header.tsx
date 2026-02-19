import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2, Plus, Search, User } from 'lucide-react';
import { auth } from '@/auth';

export async function Header() {
    const session = await auth();

    return (
        <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-50">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary hover:opacity-90 transition-opacity">
                    <Image src="/logo.png" alt="Logo" width={200} height={100} />
                </Link>
                <nav className="flex items-center gap-6">
                    <Link href="/lobby" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                        <Search className="w-4 h-4" />
                        <span>Find Match</span>
                    </Link>

                    {session ? (
                        <div className="flex items-center gap-4">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <User className="w-4 h-4" />
                                <span>Dashboard</span>
                            </Link>
                            <Link
                                href="/rooms/create"
                                className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-full font-medium transition-all hover:scale-105"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Create Room</span>
                            </Link>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-full font-medium transition-all hover:scale-105"
                        >
                            <span>Sign In</span>
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
}
