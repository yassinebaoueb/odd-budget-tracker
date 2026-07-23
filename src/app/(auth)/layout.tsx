import LanguageToggle from "@/components/LanguageToggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    /* 
      Clean Wrapper:
      - Removed 'h-screen' to prevent double-scrollbar conflicts with child pages.
      - Removed 'bg-slate-50' so child pages control their own background color.
      - Kept the beautiful floating blobs for mobile fallback and atmosphere.
    */
    <div className="w-full relative overflow-hidden flex flex-col items-center justify-center min-h-screen">
      <div className="fixed right-5 top-5 z-50">
        <LanguageToggle />
      </div>

      {/* 1. PREMIUM LIGHT MODE BACKGROUND AMBIENT GRADIENTS */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-300/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-300/40 rounded-full blur-[120px] pointer-events-none" />

      {/* 2. FLOATING ABSTRACT ANIMATED SHAPES */}
      <div className="absolute top-[15%] right-[10%] w-48 h-48 bg-gradient-to-tr from-purple-400 to-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-blob pointer-events-none" />
      <div className="absolute bottom-[15%] left-[10%] w-56 h-56 bg-gradient-to-tr from-blue-400 to-teal-300 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-blob animation-delay-2000 pointer-events-none" />

      {/* 3. MAIN CONTENT CONTAINER - Fullscreen, no padding to allow perfect 50/50 split */}
      <main className="relative z-10 w-full h-full flex items-center justify-center">
        {children}
      </main>

    </div>
  );
}
