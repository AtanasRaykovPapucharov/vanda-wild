// Състоянието на публикуването – за списъка, редактора и прозореца „Публикувай и свали“
export const VISIBILITY = [
  { key: 'private', icon: 'sym_r_lock' },
  { key: 'link', icon: 'sym_r_link' },
  { key: 'public', icon: 'sym_r_local_library' }
]

/** { key, icon, cls } – ключът е за builder.pub.status.<key> */
export function publishStatus(row) {
  if (!row || !row.published_at || row.visibility === 'private') return { key: 'draft', icon: 'sym_r_edit_note', cls: 'draft' }
  if (row.visibility === 'public' && row.review_status === 'pending') return { key: 'pending', icon: 'sym_r_hourglass_top', cls: 'pending' }
  if (row.review_status === 'rejected') return { key: 'rejected', icon: 'sym_r_block', cls: 'rejected' }
  if (row.visibility === 'public') return { key: 'public', icon: 'sym_r_local_library', cls: 'public' }
  return { key: 'link', icon: 'sym_r_link', cls: 'link' }
}

/** има ли промени след последното публикуване */
export const hasChanges = (row) => Boolean(row?.published_at && row?.updated_at && new Date(row.updated_at) > new Date(row.published_at))
