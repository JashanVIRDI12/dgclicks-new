import styles from "./assistant.module.css";

/* The site robot's visor (see components/site-loader.tsx): the same
   glossy dark dome and the same split, rounded eyes. The eyes take
   their offset from --ex / --ey, set by whoever owns the pointer. */

function eye(cx: number) {
  const top = `M${cx - 25} -5 L${cx - 25} -15 Q${cx - 25} -35 ${cx - 5} -35 L${cx + 5} -35 Q${cx + 25} -35 ${cx + 25} -15 L${cx + 25} -5`;
  const bottom = `M${cx - 25} 5 L${cx - 25} 15 Q${cx - 25} 35 ${cx - 5} 35 L${cx + 5} 35 Q${cx + 25} 35 ${cx + 25} 15 L${cx + 25} 5`;
  return [top, bottom];
}
const [LT, LB] = eye(-70);
const [RT, RB] = eye(70);

export default function RobotFace({
  size = 44,
  thinking = false,
  className = "",
}: {
  size?: number;
  thinking?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`${styles.visor} ${thinking ? styles.thinking : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg className={styles.eyes} viewBox="-110 -45 220 90">
        <g className={styles.eyesInner}>
          <path d={LT} />
          <path d={LB} />
          <path d={RT} />
          <path d={RB} />
        </g>
      </svg>
    </span>
  );
}
