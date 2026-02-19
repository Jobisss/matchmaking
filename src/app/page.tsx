import Link from "next/link";
import { ArrowRight, Users, Calendar, Shield } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full py-20 md:py-32 bg-gradient-to-b from-background to-secondary/20">
        <div className="container mx-auto px-4 flex flex-col items-center text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
            Find Your Perfect <span className="text-primary">Match</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mb-10">
            Organize games, find teammates, and schedule matches effortlessly.
            The ultimate platform for gamers and communities.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/lobby"
              className="px-8 py-3 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:bg-primary/90 transition-all flex items-center gap-2"
            >
              Find a Room <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/rooms/create"
              className="px-8 py-3 bg-secondary text-secondary-foreground rounded-full font-semibold text-lg hover:bg-secondary/80 transition-all"
            >
              Create Room
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-20 bg-card">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16 text-foreground">Why MatchMaker?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Users className="w-10 h-10 text-primary" />}
              title="Community Driven"
              description="Connect with thousands of players who share your passion for gaming."
            />
            <FeatureCard
              icon={<Calendar className="w-10 h-10 text-primary" />}
              title="Easy Scheduling"
              description="Coordinate playtimes seamlessly with our integrated scheduling tools."
            />
            <FeatureCard
              icon={<Shield className="w-10 h-10 text-primary" />}
              title="Secure & Private"
              description="Create private rooms with password protection for your close group."
            />
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="p-6 rounded-2xl bg-background border border-border shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2 text-foreground">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
