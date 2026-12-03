type IconProps = { className?: string; strokeWidth?: number }

function svgProps({ className, strokeWidth = 1.7 }: IconProps) {
  return {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: 'false' as const,
    className,
  }
}

export function UploadIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
      <path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  )
}

export function ClipboardIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="6" y="4.5" width="12" height="16" rx="2.5" />
      <path d="M9.5 4.5V3.8c0-.7.6-1.3 1.3-1.3h2.4c.7 0 1.3.6 1.3 1.3v.7" />
      <path d="M9.5 11h5M9.5 15h3.5" />
    </svg>
  )
}

export function SparkleIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 3.5c0 4.5-3 7.5-7.5 7.5 4.5 0 7.5 3 7.5 7.5 0-4.5 3-7.5 7.5-7.5-4.5 0-7.5-3-7.5-7.5Z" />
    </svg>
  )
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4.5 6.5h15M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5" />
      <path d="M6.5 6.5 7.4 19a1.5 1.5 0 0 0 1.5 1.4h6.2a1.5 1.5 0 0 0 1.5-1.4l.9-12.5" />
    </svg>
  )
}

export function ResetIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4 10a8 8 0 1 1 2.3 6.4" />
      <path d="M4 5v5h5" />
    </svg>
  )
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 4v11m0 0 4-4m-4 4-4-4" />
      <path d="M4.5 17.5V19a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-1.5" />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="8.5" y="8.5" width="11" height="12" rx="2.2" />
      <path d="M15.5 5.5v-.9a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8.9a2 2 0 0 0 2 2h1" />
    </svg>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m6 9.5 6 6 6-6" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  )
}

export function InfoIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.8v.4" />
    </svg>
  )
}

export function ImageIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m4.5 17 4.6-4.5a2 2 0 0 1 2.8 0l3 3M14 15l1.8-1.8a2 2 0 0 1 2.8 0l1.4 1.4" />
    </svg>
  )
}

export function DragIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M12 3.5v10m0 0 3.2-3.2M12 13.5 8.8 10.3" />
      <path d="M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3" />
    </svg>
  )
}

export function LayersIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="m12 4 8 4.2-8 4.2L4 8.2 12 4Z" />
      <path d="m4 12.2 8 4.2 8-4.2M4 16.2l8 4.2 8-4.2" />
    </svg>
  )
}

export function CommandIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z" />
    </svg>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M4.5 12h15m0 0-5.5-5.5M19.5 12 14 17.5" />
    </svg>
  )
}
