import { Component, type ReactNode } from 'react';

/** Si una parte de la pantalla falla, la oculta (o muestra un aviso) en vez de tumbar toda la app. */
export class Safe extends Component<{ children: ReactNode; fallback?: ReactNode; name?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.error(`[Taro] ${this.props.name || 'sección'} falló`, e); }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children; }
}

export function AppCrash() {
  return (
    <div className="splash">
      <p style={{ fontSize: 48, margin: 0 }} aria-hidden="true">🌙</p>
      <p>Las cartas se enredaron un momento.</p>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Recargar Taro</button>
    </div>
  );
}
