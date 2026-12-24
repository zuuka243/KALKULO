export type FlagCode = 'FR' | 'CH' | 'QC' | 'BE';

/** Drapeaux ronds dessinés : Windows n'affiche pas les émojis drapeaux. */
const ART: Record<FlagCode, React.ReactNode> = {
  FR: <><path fill="#fff" d="M0 0h20v20H0z" /><path fill="#1d3f94" d="M0 0h6.7v20H0z" /><path fill="#e1373f" d="M13.3 0H20v20h-6.7z" /></>,
  CH: <><path fill="#da291c" d="M0 0h20v20H0z" /><path fill="#fff" d="M8.2 4.5h3.6v3.7h3.7v3.6h-3.7v3.7H8.2v-3.7H4.5V8.2h3.7z" /></>,
  BE: <><path fill="#fdda24" d="M0 0h20v20H0z" /><path fill="#111" d="M0 0h6.7v20H0z" /><path fill="#ef3340" d="M13.3 0H20v20h-6.7z" /></>,
  QC: (
    <>
      <path fill="#1f4aa8" d="M0 0h20v20H0z" />
      <path fill="#fff" d="M8.4 0h3.2v8.4H20v3.2h-8.4V20H8.4v-8.4H0V8.4h8.4z" />
      <path fill="#fff" d="m5.2 3.2.9 1.7-.9 1.7-.9-1.7zM14.8 3.2l.9 1.7-.9 1.7-.9-1.7zM5.2 13.4l.9 1.7-.9 1.7-.9-1.7zM14.8 13.4l.9 1.7-.9 1.7-.9-1.7z" />
    </>
  ),
};

export function Flag({ code }: { code: FlagCode }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5 shrink-0 overflow-hidden rounded-full">
      {ART[code]}
    </svg>
  );
}
