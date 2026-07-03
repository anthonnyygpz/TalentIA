interface BadgeProps {
  riesgo: string;
}

const Badge = ({ riesgo }: BadgeProps) => {
  const config: Record<string, { bg: string; text: string; dot: string }> = {
    Alto: {
      bg: '#fef2f2',
      text: '#b91c1c',
      dot: '#ef4444',
    },
    Medio: {
      bg: '#fffbeb',
      text: '#92400e',
      dot: '#f59e0b',
    },
    Bajo: {
      bg: '#f0fdf4',
      text: '#166534',
      dot: '#22c55e',
    },
  };

  const style = config[riesgo] ?? {
    bg: '#f3f4f6',
    text: '#6b7280',
    dot: '#9ca3af',
  };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        borderRadius: '9999px',
        fontSize: '12px',
        fontWeight: 500,
        background: style.bg,
        color: style.text,
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: '5px',
          height: '5px',
          borderRadius: '50%',
          background: style.dot,
          flexShrink: 0,
        }}
      />
      {riesgo}
    </span>
  );
};

export default Badge;
