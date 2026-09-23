import type { Category } from '../types'
import { CategoryIcon } from './CategoryIcon'

interface CategoryBadgeProps {
  category?: Category
}

/** Pastille discrète : icône + nom de catégorie, teintée de sa couleur. */
export function CategoryBadge({ category }: CategoryBadgeProps) {
  if (!category) {
    return <span className="text-sm text-stone-400 dark:text-stone-500">—</span>
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-stone-700 dark:text-stone-300">
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md"
        style={{ backgroundColor: `${category.color}1f`, color: category.color }}
      >
        <CategoryIcon icon={category.icon} color={category.color} size={13} />
      </span>
      {category.name}
    </span>
  )
}
