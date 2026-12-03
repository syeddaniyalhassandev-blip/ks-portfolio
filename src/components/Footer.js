"use client";

export default function Footer() {
  return (
    <footer className="py-10 border-t border-black/10 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col items-center gap-3 text-center">
        <p className="text-lg font-medium tracking-tight">
          Khubaib <span className="text-primary">Salman</span>
        </p>
        <p className="text-sm text-foreground/65">Mechatronics Engineer · Open to opportunities</p>
        <p className="font-mono text-xs text-foreground/65">
          © {new Date().getFullYear()} Khubaib Salman
        </p>
      </div>
    </footer>
  );
}
