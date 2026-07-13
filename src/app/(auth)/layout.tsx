export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Premium Light Mode Background Ambient Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-300/40 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-300/40 rounded-full blur-[140px] pointer-events-none" />
      
      {/* Floating abstract decorative shapes */}
      <div className="absolute top-[20%] right-[15%] w-32 h-32 bg-gradient-to-tr from-purple-400 to-blue-300 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-blob pointer-events-none" />
      <div className="absolute bottom-[20%] left-[15%] w-40 h-40 bg-gradient-to-tr from-blue-400 to-teal-300 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-blob animation-delay-2000 pointer-events-none" />

      <main className="w-full max-w-md p-6 z-10">
        {children}
      </main>
    </div>
  );
}
