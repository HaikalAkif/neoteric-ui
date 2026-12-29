import { useState } from 'react'

import { GlassChecklist } from '@/components/neoteric/glass-checklist'

export default function ChecklistDemo() {
  const [tasks, setTasks] = useState([
    { id: 'boat', label: 'Book the boat', done: true },
    { id: 'pass', label: 'Pay for the marine park', detail: 'RM 30, at the jetty or here.', done: true },
    { id: 'sun', label: 'Pack sunscreen that spares the reef', done: false },
    { id: 'cash', label: 'Take cash', detail: 'The only machine is in Tekek.', done: false },
  ])
  return <GlassChecklist label="Before you go" tasks={tasks} onChange={(id, done) => setTasks(tasks.map((task) => (task.id === id ? { ...task, done } : task)))} finished="You are ready to go" />
}
