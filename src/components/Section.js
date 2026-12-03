export default function Section({ id, title, subtitle, children, className = "" }) {
  return (
    <section
      id={id}
      className={`py-10 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto ${className}`}
    >
      <div className="text-center mb-8 sm:mb-12 md:mb-16">
        <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] mb-3 text-balance">
          {title}
        </h2>
        {subtitle && <p className="text-base text-foreground/65 max-w-2xl mx-auto">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}
