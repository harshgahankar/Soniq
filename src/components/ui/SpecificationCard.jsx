/** Bento cell. The figure carries the size; the label stays quiet. */
export function SpecificationCard({ label, className = '', children, note }) {
  return (
    <div className={`relative flex flex-col overflow-hidden bg-graphite p-6 md:p-8 ${className}`}>
      <p className="spec-cap">{label}</p>
      {children}
      {note && <p className="mt-auto max-w-[36ch] pt-6 text-[0.9375rem] leading-relaxed text-titanium">{note}</p>}
    </div>
  )
}
