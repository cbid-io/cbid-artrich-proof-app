import styles from './index.module.css'

const RANK_VAR: Record<string, string> = {
  SSS: 'var(--rank-sss)',
  SS: 'var(--rank-ss)',
  S: 'var(--rank-s)',
  A: 'var(--rank-a)',
  B: 'var(--rank-b)',
}

/** 藏品评级角标（直接使用服务端 rareLevel） */
export function RankBadge({ rank }: { rank: string }) {
  const key = rank.trim().toUpperCase()

  return (
    <span className={styles.badge} style={{ background: RANK_VAR[key] ?? RANK_VAR.B }}>
      {rank}
    </span>
  )
}
