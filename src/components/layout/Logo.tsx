export function TranscodeXLogo({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#18181b" stroke="#27272a" strokeWidth="1.5" />
      <path d="M7.5 8L12 12L7.5 16" stroke="#6366f1" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 8.5H16.5" stroke="#fafafa" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M13 12H16.5" stroke="#a1a1aa" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M13 15.5H16.5" stroke="#a1a1aa" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
