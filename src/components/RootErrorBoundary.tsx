import { Component, type ErrorInfo, type ReactNode } from "react";

interface State { hasError: boolean; message: string; }

export class RootErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || "Unexpected render error" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("App error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#070d1b] text-[#faf4ea] p-6 text-center">
          <h1 className="font-serif-editorial text-3xl mb-2">Our Story</h1>
          <p className="text-sm opacity-75 max-w-sm mb-4">Something tripped while rendering ({this.state.message}).</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2 rounded-full border border-white/25 text-xs uppercase tracking-widest"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
