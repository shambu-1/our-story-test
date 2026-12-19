import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class RootErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Kept silent in production UI
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#070d1b] text-[#faf4ea] p-6 text-center">
            <h1 className="font-serif-editorial text-3xl mb-3">Our Story</h1>
            <p className="text-sm text-[#faf4ea]/70 max-w-xs">
              Something glitched while loading the experience. Please refresh the page.
            </p>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
