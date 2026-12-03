import { cn } from "cn";
import { useId } from "react";

import { LOGOMARK_HARD_ALPHA, LOGOMARK_TILE_PATH } from "#/shared/constants";

export function Logomark({ className }: { className?: string }) {
  const id = useId();
  const clip = `${id}clip`;
  const frame = `${id}frame`;
  const tile = `${id}tile`;
  const sheen = `${id}sheen`;
  const letter = `${id}letter`;
  const bowl = `${id}bowl`;
  const leg = `${id}leg`;
  const joint = `${id}joint`;
  const edge = `${id}edge`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 48 48"
      aria-hidden
      focusable="false"
      className={cn("shrink-0", className)}
    >
      <g clipPath={`url(#${clip})`} filter={`url(#${frame})`}>
        <mask
          id={tile}
          width="48"
          height="48"
          x="0"
          y="0"
          maskUnits="userSpaceOnUse"
          style={{ maskType: "luminance" }}
        >
          <path fill="#fff" d={LOGOMARK_TILE_PATH} />
        </mask>
        <g mask={`url(#${tile})`}>
          <path fill="#7e22ce" d={LOGOMARK_TILE_PATH} />
          <path fill={`url(#${sheen})`} d="M48 0H0v48h48z" />
          <g filter={`url(#${letter})`}>
            <path
              fill={`url(#${bowl})`}
              d="M26 29c5.5228 0 10-4.4772 10-10S31.5228 9 26 9H12v20z"
            />
            <path fill={`url(#${leg})`} d="m12 9 24 30H20l-8-10z" />
            <path
              fill={`url(#${joint})`}
              d="M27.8616 28.827C27.2585 28.9406 26.6362 29 26 29H12V9z"
            />
          </g>
        </g>
        <path
          stroke={`url(#${edge})`}
          strokeWidth="2"
          d="M12 1h24c6.0751 0 11 4.92487 11 11v24c0 6.0751-4.9249 11-11 11H12C5.92487 47 1 42.0751 1 36V12C1 5.92487 5.92487 1 12 1Z"
        />
      </g>
      <defs>
        <linearGradient
          id={sheen}
          x1="24"
          x2="26"
          y1="0"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".12" />
        </linearGradient>
        <linearGradient
          id={bowl}
          x1="24"
          x2="24"
          y1="9"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" stopOpacity=".8" />
          <stop offset="1" stopColor="#fff" stopOpacity=".5" />
        </linearGradient>
        <linearGradient
          id={leg}
          x1="24"
          x2="24"
          y1="9"
          y2="39"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" stopOpacity=".8" />
          <stop offset="1" stopColor="#fff" stopOpacity=".5" />
        </linearGradient>
        <linearGradient
          id={joint}
          x1="19.9308"
          x2="19.9308"
          y1="9"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" stopOpacity=".8" />
          <stop offset="1" stopColor="#fff" stopOpacity=".5" />
        </linearGradient>
        <linearGradient
          id={edge}
          x1="24"
          x2="24"
          y1="0"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter
          id={frame}
          width="48"
          height="54"
          x="0"
          y="-3"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values={LOGOMARK_HARD_ALPHA}
          />
          <feOffset dy="-3" />
          <feGaussianBlur stdDeviation="1.5" />
          <feComposite in2="hardAlpha" k2="-1" k3="1" operator="arithmetic" />
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0" />
          <feBlend in2="shape" result="innerShadow1" />
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values={LOGOMARK_HARD_ALPHA}
          />
          <feOffset dy="3" />
          <feGaussianBlur stdDeviation="1.5" />
          <feComposite in2="hardAlpha" k2="-1" k3="1" operator="arithmetic" />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.1 0" />
          <feBlend in2="innerShadow1" result="innerShadow2" />
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values={LOGOMARK_HARD_ALPHA}
          />
          <feOffset />
          <feGaussianBlur stdDeviation="2" />
          <feComposite in2="hardAlpha" k2="-1" k3="1" operator="arithmetic" />
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.2 0" />
          <feBlend in2="innerShadow2" />
        </filter>
        <filter
          id={letter}
          width="33"
          height="39"
          x="7.5"
          y="6.75"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values={LOGOMARK_HARD_ALPHA}
          />
          <feOffset dy="2.25" />
          <feGaussianBlur stdDeviation="2.25" />
          <feComposite in2="hardAlpha" operator="out" />
          <feColorMatrix values="0 0 0 0 0.141176 0 0 0 0 0.141176 0 0 0 0 0.141176 0 0 0 0.1 0" />
          <feBlend in2="BackgroundImageFix" result="dropShadow" />
          <feBlend in="SourceGraphic" in2="dropShadow" result="shape" />
        </filter>
        <clipPath id={clip}>
          <path fill="#fff" d="M0 0h48v48H0z" />
        </clipPath>
      </defs>
    </svg>
  );
}
