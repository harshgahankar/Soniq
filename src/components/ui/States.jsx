import { Symbol } from './Logo'

export function LoadingState({ label = 'Loading', className = 'min-h-[70svh]' }) {
  return (
    <div className={`grid place-items-center ${className}`} role="status">
      <span className="vh">{label}</span>
      <Symbol className="size-10 animate-pulse text-titanium" />
    </div>
  )
}

/** Flat line that says why a list is empty and what to do next. */
export function EmptyState({ title, text, children }) {
  return (
    <div className="flex flex-col items-start border-y border-line py-16 md:py-24">
      <svg viewBox="0 0 400 40" className="mb-10 w-full max-w-md text-titanium" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M0 20h150l8-9 10 18 10-25 10 30 9-19 7 5h196" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <h2 className="h2">{title}</h2>
      <p className="lead mt-4 max-w-[48ch]">{text}</p>
      <div className="mt-8 flex flex-wrap gap-3">{children}</div>
    </div>
  )
}
