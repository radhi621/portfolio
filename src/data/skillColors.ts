import { profile } from './profile'

// Book / chip colour per skill category (shared by the bookshelf and the panel).

const CATEGORY_COLORS = ['#2563eb', '#dc2626', '#16a34a', '#9333ea', '#ea580c', '#0d9488', '#db2777']

export const skillCategories = [...new Set(profile.skills.map((s) => s.category))]

export const categoryColor = (category: string) =>
  CATEGORY_COLORS[skillCategories.indexOf(category) % CATEGORY_COLORS.length]
