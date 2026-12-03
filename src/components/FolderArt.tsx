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
  const { back, front, frontTop, frontBottom, shoulder, stage } = FOLDER_GEOMETRY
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
          <stop offset="0.04" stopColor={palette.frontSheen} />
          <stop offset="0.16" stopColor={palette.frontMid} />
          <stop offset="0.93" stopColor={palette.frontMid} />
          <stop offset="0.975" stopColor={palette.frontLower} />
          <stop offset="1" stopColor={palette.frontBottom} />
        </linearGradient>

        <linearGradient
          id={`${uid}-back`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={FOLDER_GEOMETRY.backTop}
          x2="0"
          y2="910"
        >
          <stop offset="0" stopColor={palette.backTop} />
          <stop offset="0.045" stopColor={palette.backUpper} />
          <stop offset="0.17" stopColor={palette.backBottom} />
          <stop offset="1" stopColor={palette.backBottom} />
        </linearGradient>

        <linearGradient
          id={`${uid}-rim`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontTop}
          x2="0"
          y2={frontBottom}
        >
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={palette.rim} />
          <stop offset="0.07" stopColor="#FFFFFF" stopOpacity={palette.rim * 0.32} />
          <stop offset="0.6" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="0.965" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0.24" />
        </linearGradient>

        <linearGradient
          id={`${uid}-backRim`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={FOLDER_GEOMETRY.backTop}
          x2="0"
          y2={shoulder}
        >
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={palette.rim * 0.55} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id={`${uid}-inner`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontTop}
          x2="0"
          y2={frontTop + 74}
        >
          <stop offset="0" stopColor="#000000" stopOpacity={palette.inner} />
          <stop offset="0.55" stopColor="#000000" stopOpacity={palette.inner * 0.4} />
          <stop offset="1" stopColor="#000000" stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id={`${uid}-side`}
          gradientUnits="userSpaceOnUse"
          x1="56"
          y1="0"
          x2="968"
          y2="0"
        >
          <stop offset="0" stopColor="#000000" stopOpacity={palette.side} />
          <stop offset="0.1" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.9" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity={palette.side} />
        </linearGradient>

        <linearGradient
          id={`${uid}-lip`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={frontBottom - 62}
          x2="0"
          y2={frontBottom}
        >
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.03" />
          <stop offset="0.3" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.06" />
        </linearGradient>

        <filter id={`${uid}-iconShadow`} x="-12%" y="-12%" width="124%" height="130%">
          <feDropShadow dx="0" dy="12" stdDeviation="14" floodColor="#000000" floodOpacity="0.2" />
        </filter>

        <filter id={`${uid}-contact`} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="11" />
        </filter>

        <filter id={`${uid}-subjectShadow`} x="-45%" y="-45%" width="190%" height="190%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#000000" floodOpacity="0.18" />
        </filter>

        <clipPath id={`${uid}-backClip`}>
          <path d={back} />
        </clipPath>
        <clipPath id={`${uid}-frontClip`}>
          <path d={front} />
        </clipPath>
      </defs>

      <g filter={`url(#${uid}-iconShadow)`}>
        <path d={back} fill={`url(#${uid}-back)`} />
        <path d={back} fill="none" stroke={`url(#${uid}-backRim)`} strokeWidth="2" />

        {adjust.layer === 'behind' ? (
          <g clipPath={`url(#${uid}-backClip)`}>
            {showSubject && box ? (
              <image
                href={href ?? undefined}
                x={-box.width / 2}
                y={-box.height / 2}
                width={box.width}
                height={box.height}
                transform={transform}
                preserveAspectRatio="xMidYMid meet"
              />
            ) : null}
          </g>
        ) : null}

        {/* Contact shadow cast by the front flap onto the back panel. */}
        <g clipPath={`url(#${uid}-backClip)`}>
          <path
            d={front}
            fill="#000000"
            opacity="0.4"
            filter={`url(#${uid}-contact)`}
            transform="translate(0 -7)"
          />
        </g>

        <path d={front} fill={`url(#${uid}-front)`} />

        <g clipPath={`url(#${uid}-frontClip)`}>
          <rect x="0" y={frontTop} width="1024" height="82" fill={`url(#${uid}-inner)`} />
          <rect x="0" y="0" width="1024" height="1024" fill={`url(#${uid}-side)`} />
          {/* Folded edge near the bottom of the flap. */}
          <rect x="0" y={frontBottom - 62} width="1024" height="62" fill={`url(#${uid}-lip)`} />
        </g>

        <path d={front} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth="2.4" />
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
