import { Component, type ReactNode } from "react";

/**
 * Error boundary wrapping the lazy Showcase chunk so a transient network drop
 * mid-deploy simply closes the window instead of unmounting the home page.
 */
export class ShowcaseBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default ShowcaseBoundary;
