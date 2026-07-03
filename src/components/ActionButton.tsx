
interface ActionButtonProps {
  onClick: () => void;
  disabled?: boolean;
  icon: React.ReactNode;
  label: string;
  variant: "default" | "success" | "danger" | "accent";
}

const variantStyles: Record<
  string,
  { bg: string; hoverBg: string; text: string; border: string }
> = {
  default: {
    bg: "#ffffff",
    hoverBg: "#f3f4f6",
    text: "#374151",
    border: "#e5e7eb",
  },
  success: {
    bg: "#f0fdf4",
    hoverBg: "#dcfce7",
    text: "#166534",
    border: "#bbf7d0",
  },
  danger: {
    bg: "#fef2f2",
    hoverBg: "#fee2e2",
    text: "#b91c1c",
    border: "#fecaca",
  },
  accent: {
    bg: "#f5f3ff",
    hoverBg: "#ede9fe",
    text: "#5b21b6",
    border: "#ddd6fe",
  },
};

export const ActionButton = ({
  onClick,
  disabled = false,
  icon,
  label,
  variant,
}: ActionButtonProps) => {
  const s = variantStyles[variant];

  return (
    <button
      id={`btn-${label.toLowerCase().replace(/\s+/g, "-")}`}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
      style={{
        background: s.bg,
        color: s.text,
        border: `1px solid ${s.border}`,
      }}
      onMouseEnter={(e) => {
        if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = s.hoverBg;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = s.bg;
      }}
    >
      <span className="w-4 h-4 shrink-0">{icon}</span>
      {label}
    </button>
  );
};
