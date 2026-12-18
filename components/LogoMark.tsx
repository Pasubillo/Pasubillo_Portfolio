type LogoMarkProps = {
  className?: string;
  title?: string;
};

export function LogoMark({ className = "", title }: LogoMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path className="logo-r-main" d="M12 10h10v44H12zM20 10h20v9H20zM20 28h18v9H20zM36 17h9v13h-9zM28 35h11l14 19H41z" />
      <path className="logo-r-cyan" d="M36 10h9v9h-9z" />
      <path className="logo-r-acid" d="M49 10h5v5h-5z" />
    </svg>
  );
}
