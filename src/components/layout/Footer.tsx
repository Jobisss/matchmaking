export function Footer() {
    return (
        <footer className="border-t border-border bg-card py-8 mt-auto">
            <div className="container mx-auto px-4 text-center text-muted-foreground">
                <p>© {new Date().getFullYear()} MatchMaker. All rights reserved.</p>
                <p className="text-sm mt-2">Connect, Play, Compete.</p>
            </div>
        </footer>
    );
}
