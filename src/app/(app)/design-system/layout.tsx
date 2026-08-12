export default function DesignSystemLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <h1 className="font-heading font-bold text-lg">DFX Design System</h1>
        </div>
      </header>
      <main className="flex-1 container max-w-screen-2xl py-6 md:py-10">
        {children}
      </main>
    </div>
  );
}
