/**
 * Bộ icon SVG nội tuyến — không thêm thư viện icon, không gọi mạng.
 * Mọi icon đều `aria-hidden`; nhãn truy cập đặt ở nút/link bao ngoài.
 */

function Svg({ className, children, filled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export function CoffeeBeanIcon({ className }) {
  return (
    <Svg className={className}>
      <g transform="rotate(25 12 12)">
        <ellipse cx="12" cy="12" rx="6.4" ry="9.4" />
        <path d="M12 2.8c-3.1 2.8-3.1 5.5 0 8.4s3.1 5.6 0 8.4" />
      </g>
    </Svg>
  );
}

export function MenuIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function CloseIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Svg>
  );
}

export function PhoneIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M6.6 3.5h-2A1.6 1.6 0 0 0 3 5.1c0 8.7 7.2 15.9 15.9 15.9a1.6 1.6 0 0 0 1.6-1.6v-2a1.4 1.4 0 0 0-1.1-1.4l-3.2-.7a1.4 1.4 0 0 0-1.4.5l-1 1.2a12.7 12.7 0 0 1-5.8-5.8l1.2-1a1.4 1.4 0 0 0 .5-1.4l-.7-3.2a1.4 1.4 0 0 0-1.4-1.1Z" />
    </Svg>
  );
}

export function MapPinIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M20 10.4c0 5.1-8 11.1-8 11.1s-8-6-8-11.1a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10.2" r="2.8" />
    </Svg>
  );
}

export function ClockIcon({ className }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Svg>
  );
}

export function MailIcon({ className }) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7 7.5 5.8L19.5 7" />
    </Svg>
  );
}

export function ChevronRightIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="m9 5 7 7-7 7" />
    </Svg>
  );
}

export function ArrowUpRightIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  );
}

export function ChatIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M20.5 11.5a8 8 0 0 1-11.7 7.2l-4.3 1.2 1.2-4.2A8 8 0 1 1 20.5 11.5Z" />
      <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth="2.4" />
    </Svg>
  );
}

export function FacebookIcon({ className }) {
  return (
    <Svg className={className} filled>
      <path d="M14 8.5V6.8c0-.8.5-1 1-1h2.3V2.1L14.2 2C11.1 2 10 3.9 10 6.4v2.1H7.5V12H10v10h4V12h2.8l.4-3.5H14Z" />
    </Svg>
  );
}
