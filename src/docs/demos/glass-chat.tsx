import { useEffect, useRef, useState } from 'react'

import { GlassChat, type ChatMessage } from '@/components/neoteric/glass-chat'

// Written beforehand. In an app the words come from your own server, which asks the AI.
const ANSWERS = [
  'The first ferry to Tioman leaves Mersing at 7:00, and the last one at 16:30. Be at the jetty 45 minutes before, because the times move with the tide.',
  'Pack light: the jetties are long and there are few cars. Take a dry bag, reef-safe sunscreen, cash, and a torch for the walk back from dinner.',
  'Here is the trip as a list for your calendar:\n\n```\n14 Mar  10:30  Ferry to Tekek\n15 Mar  09:00  Snorkelling, Salang\n17 Mar  12:00  Ferry back\n```\n\nShall I add the hut in `Juara`?',
]

export default function ChatDemo() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  const turn = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])

  const stop = () => {
    clearInterval(timer.current)
    setBusy(false)
  }
  const answer = (before: ChatMessage[]) => {
    const asked = before.at(-1)!.text
    const pick = /pack/i.test(asked) ? 1 : /ferry|leave/i.test(asked) ? 0 : 2 - (turn.current++ % 3)
    const words = ANSWERS[pick].split(/(?<=\s)/)
    const id = crypto.randomUUID()
    let count = -12
    setMessages(before)
    setBusy(true)
    timer.current = window.setInterval(() => {
      if (++count > words.length) return stop()
      if (count > 0) setMessages([...before, { id, from: 'them', text: words.slice(0, count).join('') }])
    }, 60)
  }
  return (
    <GlassChat
      label="Trip helper"
      messages={messages}
      busy={busy}
      onSend={(text) => answer([...messages, { id: crypto.randomUUID(), from: 'me', text }])}
      onStop={stop}
      onRetry={() => answer(messages.slice(0, -1))}
      welcome={<strong style={{ fontSize: 22 }}>Where are you going?</strong>}
      suggestions={['When does the ferry leave?', 'What should I pack?']}
      placeholder="Ask about the trip"
    />
  )
}
