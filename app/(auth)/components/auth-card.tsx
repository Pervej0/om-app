import { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
}

export default function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 w-full">
      <div className="w-full max-w-lg sm:max-w-xl md:max-w-2xl lg:max-w-3xl xl:max-w-4xl animate-slide-up">
        {/* Glass card - wider */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-white/20 overflow-visible">
          {/* Form Content */}
          <div className="p-6 sm:p-8">{children}</div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 sm:mt-8">
          <p className="text-white/50 text-sm">
            © 2024 Office Manager. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
