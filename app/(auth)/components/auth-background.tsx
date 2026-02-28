import { ReactNode } from "react";

interface AuthBackgroundProps {
  children: ReactNode;
}

export default function AuthBackground({ children }: AuthBackgroundProps) {
  return (
    <div className="relative w-full min-h-screen overflow-y-auto overflow-x-hidden">
      {/* Background Layer - full width */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900" />

      {/* Animated gradient overlay */}
      <div className="fixed inset-0 bg-[length:400%_400%] animate-gradient opacity-50" />

      {/* Large flowing blobs */}
      <div
        className="fixed w-[600px] h-[600px] rounded-full blur-[80px] opacity-40 animate-blob1"
        style={{
          background:
            "radial-gradient(circle, rgba(99, 102, 241, 0.6), transparent 70%)",
          top: "-200px",
          left: "-200px",
        }}
      />
      <div
        className="fixed w-[500px] h-[500px] rounded-full blur-[80px] opacity-35 animate-blob2"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.6), transparent 70%)",
          top: "50%",
          right: "-150px",
        }}
      />
      <div
        className="fixed w-[400px] h-[400px] rounded-full blur-[80px] opacity-30 animate-blob3"
        style={{
          background:
            "radial-gradient(circle, rgba(59, 130, 246, 0.5), transparent 70%)",
          bottom: "-100px",
          left: "30%",
        }}
      />
      <div
        className="fixed w-[300px] h-[300px] rounded-full blur-[80px] opacity-25 animate-blob4"
        style={{
          background:
            "radial-gradient(circle, rgba(236, 72, 153, 0.5), transparent 70%)",
          top: "20%",
          left: "40%",
        }}
      />

      {/* Small floating orbs */}
      <div className="fixed top-[20%] left-[10%] w-5 h-5 rounded-full bg-white/10 animate-float1" />
      <div className="fixed bottom-[30%] right-[15%] w-4 h-4 rounded-full bg-white/8 animate-float2" />
      <div className="fixed top-[60%] left-[20%] w-3 h-3 rounded-full bg-white/12 animate-float3" />
      <div className="fixed top-[15%] right-[20%] w-6 h-6 rounded-full bg-white/8 animate-float4" />
      <div className="fixed bottom-[40%] left-[10%] w-3 h-3 rounded-full bg-white/10 animate-float5" />
      <div className="fixed top-[70%] right-[30%] w-4 h-4 rounded-full bg-white/6 animate-float6" />

      {/* Content - scrollable */}
      <div className="relative z-10 w-full min-h-screen">{children}</div>
    </div>
  );
}
