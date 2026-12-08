export default function AuthLayout({ children }) {
  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <div className="auth-brand">FixNear</div>
        {children}
      </section>
    </main>
  );
}
