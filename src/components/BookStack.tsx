// Icon chồng sách nhỏ cho thẻ cấp HSK (theo màu từng cấp)
export function BookStack({ color, dark, size = 34 }: { color: string; dark: string; size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 40 32" aria-hidden>
      <rect x="4" y="18" width="32" height="10" rx="2.5" fill={color} stroke={dark} strokeWidth="1.6" />
      <rect x="8" y="20.5" width="24" height="5" rx="1" fill="#fff" opacity=".85" />
      <rect x="2" y="6" width="32" height="11" rx="2.5" fill={color} stroke={dark} strokeWidth="1.6" transform="rotate(-6 18 11)" />
      <rect x="6" y="8.5" width="24" height="5.5" rx="1" fill="#fff" opacity=".85" transform="rotate(-6 18 11)" />
      <path d="M28 4v8l2.5-2 2.5 2V4z" fill="#f9a51a" transform="rotate(-6 18 11)" />
    </svg>
  );
}
