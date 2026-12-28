import { useState } from 'react'

import { GlassPagination } from '@/components/neoteric/glass-pagination'

export default function PaginationDemo() {
  const [page, setPage] = useState(4)
  return <GlassPagination page={page} pages={12} onChange={setPage} />
}
