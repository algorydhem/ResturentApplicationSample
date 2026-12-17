import { useState } from 'react'
import { cx } from '@/utils/format'

/**
 * Food photo with a graceful fallback so a blocked or offline image host never leaves a broken-image icon.
 */
export function SmartImage({
  src, alt, className, emoji = '🍽️', emojiClass = 'text-4xl',
}: { src: string; alt: string; className?: string; emoji?: string; emojiClass?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cx('grid place-items-center bg-gradient-to-br from-peach to-peach-2', emojiClass, className)}
      >
        <span>{emoji}</span>
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cx('object-cover', className)} />
}
