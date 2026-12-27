import {
  Fuel,
  HeartPulse,
  Landmark,
  ShoppingBasket,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from '../lib/categories'

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  health: HeartPulse,
  banks: Landmark,
  fuel: Fuel,
  food: ShoppingBasket,
}

interface CategoryIconProps {
  category: CategoryId
  className?: string
}

/** Icône Lucide associée à une catégorie de services (décorative). */
export function CategoryIcon({
  category,
  className = 'h-4 w-4',
}: CategoryIconProps) {
  const Icon = CATEGORY_ICONS[category]
  return (
    <Icon className={className} strokeWidth={1.8} aria-hidden="true" />
  )
}
