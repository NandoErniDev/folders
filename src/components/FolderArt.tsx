import type { Ref } from 'react'
import { FOLDER_GEOMETRY, SUBJECT_BASE_SIZE, type Palette } from '../lib/folder'
import type { Adjust } from '../hooks/useProjectState'
import type { Subject } from '../lib/subject'

export type FolderArtProps = {
  palette: Palette
  subject: Subject | null
  href: string | null
  adjust: Adjust
  uid: string
  svgRef?: Ref<SVGSVGElement>
  className?: string
  title: string
}

function subjectBox(aspect: number, scale: number) {
  const longest = SUBJECT_BASE_SIZE * scale
  return aspect >= 1
    ? { width: longest, height: longest / aspect }
    : { width: longest * aspect, height: longest }
}

/**
 * One vector scene is the single source of truth for both the on-screen
 * preview and every exported file: export serialises this exact <svg>.
 */
export function FolderArt({
  palette,
  subject,
  href,
  adjust,
  uid,
  svgRef,
  className,
  title,
}: FolderArtProps) {
  const { back, front, frontTop, frontBottom, backTop, stage } = FOLDER_GEOMETRY
  const box = subject ? subjectBox(subject.aspect, adjust.scale) : null
  const centerX = stage.x + adjust.x
  const centerY = stage.y + adjust.y
  const transform = `translate(${centerX} ${centerY}) rotate(${adjust.rotation})`
  const showSubject = Boolean(subject && href && box)

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1024 1024"
      className={className}
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient
          id={`${uid}-front`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontTop}
          x2="0"
          y2={frontBottom}
        >
          <stop offset="0" stopColor={palette.frontTop} />
          <stop offset="0.015" stopColor={palette.frontSheen} />
          <stop offset="0.07" stopColor={palette.frontMid} />
          <stop offset="0.72" stopColor={palette.frontMid} />
          <stop offset="0.86" stopColor={palette.frontLower} />
          <stop offset="1" stopColor={palette.frontBottom} />
        </linearGradient>

        {/* The back is lit from above: bright at the tab, deepest where the
            paper face meets it. */}
        <linearGradient
          id={`${uid}-back`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={backTop}
          x2="0"
          y2={frontTop}
        >
          <stop offset="0" stopColor={palette.backTop} />
          <stop offset="0.55" stopColor={palette.backUpper} />
          <stop offset="1" stopColor={palette.backBottom} />
        </linearGradient>

        <linearGradient
          id={`${uid}-topRim`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontTop}
          x2="0"
          y2={frontTop + 58}
        >
          <stop offset="0" stopColor={palette.frontTop} stopOpacity="1" />
          <stop offset="0.14" stopColor={palette.frontTop} stopOpacity="0.85" />
          <stop offset="1" stopColor={palette.frontTop} stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id={`${uid}-topGlow`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontTop}
          x2="0"
          y2={frontTop + 16}
        >
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={palette.rim * 0.5} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id={`${uid}-inner`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontTop + 5}
          x2="0"
          y2={frontTop + 33}
        >
          <stop offset="0" stopColor={palette.backBottom} stopOpacity={palette.inner} />
          <stop offset="1" stopColor={palette.backBottom} stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id={`${uid}-side`}
          gradientUnits="userSpaceOnUse"
          x1="42"
          y1="0"
          x2="982"
          y2="0"
        >
          <stop offset="0" stopColor={palette.backBottom} stopOpacity={palette.side} />
          <stop offset="0.075" stopColor={palette.backBottom} stopOpacity="0" />
          <stop offset="0.925" stopColor={palette.backBottom} stopOpacity="0" />
          <stop offset="1" stopColor={palette.backBottom} stopOpacity={palette.side} />
        </linearGradient>

        <linearGradient
          id={`${uid}-lip`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontBottom - 40}
          x2="0"
          y2={frontBottom}
        >
          <stop offset="0" stopColor={palette.backBottom} stopOpacity="0" />
          <stop offset="1" stopColor={palette.backBottom} stopOpacity="0.08" />
        </linearGradient>

        <linearGradient
          id={`${uid}-backRim`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={backTop}
          x2="0"
          y2={backTop + 90}
        >
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <filter id={`${uid}-iconShadow`} x="-14%" y="-12%" width="128%" height="132%">
          <feDropShadow dx="0" dy="11" stdDeviation="11" floodColor="#000000" floodOpacity="0.18" />
        </filter>

        <filter id={`${uid}-subjectShadow`} x="-45%" y="-45%" width="190%" height="190%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000000" floodOpacity="0.18" />
        </filter>

        <clipPath id={`${uid}-frontClip`}>
          <path d={front} />
        </clipPath>
        <clipPath id={`${uid}-backClip`}>
          <path d={back} />
        </clipPath>
      </defs>

      <g filter={`url(#${uid}-iconShadow)`}>
        <path d={back} fill={`url(#${uid}-back)`} />
        <g clipPath={`url(#${uid}-backClip)`}>
          <path d={back} fill="none" stroke={`url(#${uid}-backRim)`} strokeWidth="8" />
        </g>

        <path d={front} fill={`url(#${uid}-front)`} />

        <g clipPath={`url(#${uid}-frontClip)`}>
          <rect x="0" y={frontTop} width="1024" height="22" fill={`url(#${uid}-topGlow)`} />
          <path d={front} fill="none" stroke={`url(#${uid}-topRim)`} strokeWidth="11" />
          <rect x="0" y={frontTop + 5} width="1024" height="28" fill={`url(#${uid}-inner)`} />
          <rect x="0" y="0" width="1024" height="1024" fill={`url(#${uid}-side)`} />
          <rect x="0" y={frontBottom - 44} width="1024" height="44" fill={`url(#${uid}-lip)`} />

          {adjust.layer === 'behind' && showSubject && box ? (
            <g filter={adjust.shadow ? `url(#${uid}-subjectShadow)` : undefined}>
              <image
                href={href ?? undefined}
                x={-box.width / 2}
                y={-box.height / 2}
                width={box.width}
                height={box.height}
                transform={transform}
                preserveAspectRatio="xMidYMid meet"
              />
            </g>
          ) : null}
        </g>
      </g>

      {adjust.layer === 'above' && showSubject && box ? (
        <g filter={adjust.shadow ? `url(#${uid}-subjectShadow)` : undefined}>
          <image
            href={href ?? undefined}
            x={-box.width / 2}
            y={-box.height / 2}
            width={box.width}
            height={box.height}
            transform={transform}
            preserveAspectRatio="xMidYMid meet"
          />
        </g>
      ) : null}
    </svg>
  )
}
