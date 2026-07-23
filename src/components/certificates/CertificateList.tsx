import { useState } from 'react'
import { Award, Lock, Printer } from 'lucide-react'
import type { Account, Certificate, Level } from '@/types'
import { LEVELS_ASCENDING, levelColor, pointsForLevel } from '@/lib/impact'
import { formatDateShort, formatNumber } from '@/lib/format'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { CertificateSheet } from './CertificateSheet'
import styles from './Certificates.module.css'

/**
 * Los cuatro niveles del programa: los alcanzados abren su certificado,
 * los pendientes muestran cuántos puntos faltan.
 */
export function CertificateList({ account }: { account: Account }) {
  const [selected, setSelected] = useState<Certificate | null>(null)

  const earnedByLevel = new Map<Level, Certificate>(
    account.certificates.map((c) => [c.level, c]),
  )

  return (
    <>
      <div className={styles.list}>
        {LEVELS_ASCENDING.map((level) => {
          const certificate = earnedByLevel.get(level)
          const missing = pointsForLevel(level) - account.lifetimePoints

          if (!certificate) {
            return (
              <div key={level} className={`${styles.item} ${styles.locked}`}>
                <span className={`${styles.medal} ${styles.lockedMedal}`}>
                  <Lock size={17} aria-hidden />
                </span>
                <div>
                  <p className={styles.level}>{level}</p>
                  <p className={styles.meta}>
                    Faltan {formatNumber(Math.max(missing, 0))} pts
                  </p>
                </div>
              </div>
            )
          }

          return (
            <button
              key={level}
              type="button"
              className={`${styles.item} ${styles.earned}`}
              onClick={() => setSelected(certificate)}
            >
              <span
                className={styles.medal}
                style={{ background: levelColor(level) }}
              >
                <Award size={19} aria-hidden />
              </span>
              <div>
                <p className={styles.level}>{level}</p>
                <p className={styles.meta}>
                  Obtenido {formatDateShort(certificate.date)}
                </p>
              </div>
            </button>
          )
        })}
      </div>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={`Certificado Nivel ${selected?.level ?? ''}`}
        subtitle="Puedes imprimirlo o guardarlo como PDF."
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Cerrar
            </Button>
            <Button
              onClick={() => window.print()}
              icon={<Printer size={17} />}
            >
              Imprimir
            </Button>
          </>
        }
      >
        {selected ? (
          <CertificateSheet certificate={selected} account={account} />
        ) : null}
      </Modal>
    </>
  )
}
