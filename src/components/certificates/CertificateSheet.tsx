import { Award } from 'lucide-react'
import type { Account, Certificate } from '@/types'
import { levelColor, pointsForLevel } from '@/lib/impact'
import { cityName } from '@/data/cities'
import { formatDateLong, formatLiters, formatNumber } from '@/lib/format'
import styles from './Certificates.module.css'

interface CertificateSheetProps {
  certificate: Certificate
  account: Account
}

/**
 * Certificado imprimible. Mantiene fondo claro a propósito: se imprime,
 * y un certificado en tema oscuro gasta tinta y se ve mal.
 */
export function CertificateSheet({
  certificate,
  account,
}: CertificateSheetProps) {
  const color = levelColor(certificate.level)

  return (
    <div className={styles.sheet}>
      <div className={styles.sheetInner}>
        <span className={styles.sheetSeal} style={{ background: color }}>
          <Award size={32} aria-hidden />
        </span>

        <p className={styles.sheetEyebrow}>Programa GreenOil</p>
        <h3 className={styles.sheetTitle}>
          Certificado Nivel {certificate.level}
        </h3>

        <p className={styles.sheetAwarded}>Otorgado a</p>
        <p className={styles.sheetName}>{account.name}</p>

        <p className={styles.sheetBody}>
          Por su compromiso con la gestión responsable del aceite vegetal
          usado y su aporte a la protección de las fuentes hídricas de{' '}
          {cityName(account.cityId)}.
        </p>

        <div className={styles.sheetStats}>
          <div>
            <p className={styles.sheetStatValue}>
              {formatLiters(account.liters)}
            </p>
            <p className={styles.sheetStatLabel}>Aceite reciclado</p>
          </div>
          <div>
            <p className={styles.sheetStatValue}>
              {formatNumber(account.liters * 1000)} L
            </p>
            <p className={styles.sheetStatLabel}>Agua protegida</p>
          </div>
          <div>
            <p className={styles.sheetStatValue}>
              {formatNumber(pointsForLevel(certificate.level))}
            </p>
            <p className={styles.sheetStatLabel}>Puntos del nivel</p>
          </div>
        </div>

        <div className={styles.sheetFooter}>
          <span>Emitido el {formatDateLong(certificate.date)}</span>
          <span className={styles.sheetSignature}>
            <span className={styles.sheetSignatureLine} />
            Dirección de Ambiente
          </span>
        </div>
      </div>
    </div>
  )
}
