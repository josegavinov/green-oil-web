import { useEffect, useRef } from 'react'
import QRCodeLib from 'qrcode'
import styles from './QrCode.module.css'

interface QrCodeProps {
  /** Texto o URL a codificar. */
  value: string
  /** Lado del cuadrado en píxeles. */
  size?: number
}

/**
 * Código QR sobre fondo blanco fijo: los lectores necesitan contraste
 * alto, así que no sigue el tema oscuro a propósito.
 */
export function QrCode({ value, size = 220 }: QrCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return
    void QRCodeLib.toCanvas(canvasRef.current, value, {
      width: size,
      margin: 2,
      color: { dark: '#101828', light: '#ffffff' },
    })
  }, [value, size])

  return (
    <span className={styles.box}>
      <canvas ref={canvasRef} aria-label={`Código QR: ${value}`} />
    </span>
  )
}
