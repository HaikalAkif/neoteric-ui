'use client'

import type { CSSProperties } from 'react'

const TEN = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9'

/** A number whose digits roll to their new place. Screen readers get it as one text. */
export function Roll({ children: text }: { children: string }) {
  const signs = [...text]
  return (
    <span className="glass-roll">
      <span className="glass-unseen">{text}</span>
      {signs.map((sign, i) => {
        // Counted from the end, so that the ones stay the ones when a digit is added in front.
        const key = signs.length - i
        return /\d/.test(sign) ? (
          <span key={key} data-digit="" style={{ '--digit': Number(sign) } as CSSProperties} aria-hidden="true">
            <i>{TEN}</i>
          </span>
        ) : (
          <span key={key} aria-hidden="true">
            {sign}
          </span>
        )
      })}
    </span>
  )
}
