import {
  REVENUES,
  EXPENSES,
  type RevenueCategory,
  type ExpenseCategory,
  type SubCategory,
  formatMiliardsEuros,
} from '@/constants/budget'

export interface SubCategoryAdjustment {
  id: string
  adjustment: number
}

export interface BudgetAdjustments {
  revenus: Record<RevenueCategory, number>
  depenses: Record<ExpenseCategory, number>
  subCategories: Record<string, number> // id -> adjustment percentage
}

export interface SubCategoryResult {
  id: string
  nom: string
  baseline: number
  adjustment: number
  adjusted: number
}

export interface CategoryResult {
  id: RevenueCategory | ExpenseCategory
  nom: string
  baseline: number
  adjustment: number
  adjusted: number
  subCategories?: SubCategoryResult[]
}

export interface BudgetResult {
  revenus: {
    categories: CategoryResult[]
    total: number
  }
  depenses: {
    categories: CategoryResult[]
    total: number
  }
  solde: number
  deficit: number
  isBalanced: boolean
}

// Default adjustments (no changes)
export const DEFAULT_ADJUSTMENTS: BudgetAdjustments = {
  revenus: {
    tva: 0,
    impot_revenu: 0,
    impot_societes: 0,
    ticpe: 0,
    autres_recettes: 0,
  },
  depenses: {
    charge_dette: 0,
    regalien: 0,
    social: 0,
    education: 0,
    sante: 0,
    ecologie: 0,
    autres: 0,
  },
  subCategories: {},
}

// Calculate a category's adjusted value from its sub-categories
function calculateFromSubCategories(
  category: { baselineValue: number; subCategories?: SubCategory[] },
  mainAdjustment: number,
  subCategoryAdjustments: Record<string, number>
): { total: number; subResults: SubCategoryResult[] } {
  if (!category.subCategories || category.subCategories.length === 0) {
    const adjusted = category.baselineValue * (1 + mainAdjustment / 100)
    return { total: adjusted, subResults: [] }
  }

  const subResults: SubCategoryResult[] = []
  let total = 0

  for (const sub of category.subCategories) {
    // Use sub-category adjustment if set, otherwise use main category adjustment
    const adjustment = subCategoryAdjustments[sub.id] ?? mainAdjustment
    const adjusted = sub.baselineValue * (1 + adjustment / 100)
    total += adjusted
    subResults.push({
      id: sub.id,
      nom: sub.nom,
      baseline: sub.baselineValue,
      adjustment,
      adjusted,
    })
  }

  return { total, subResults }
}

// Calculate budget with adjustments
export function calculateBudget(adjustments: BudgetAdjustments): BudgetResult {
  // Calculate revenues
  const revenusCategories: CategoryResult[] = Object.entries(REVENUES).map(([id, cat]) => {
    const mainAdjustment = adjustments.revenus[id as RevenueCategory] || 0
    const { total, subResults } = calculateFromSubCategories(
      cat,
      mainAdjustment,
      adjustments.subCategories
    )

    return {
      id: id as RevenueCategory,
      nom: cat.nom,
      baseline: cat.baselineValue,
      adjustment: mainAdjustment,
      adjusted: total,
      subCategories: subResults.length > 0 ? subResults : undefined,
    }
  })

  const totalRevenus = revenusCategories.reduce((sum, c) => sum + c.adjusted, 0)

  // Calculate expenses
  const depensesCategories: CategoryResult[] = Object.entries(EXPENSES).map(([id, cat]) => {
    const mainAdjustment = adjustments.depenses[id as ExpenseCategory] || 0
    const { total, subResults } = calculateFromSubCategories(
      cat,
      mainAdjustment,
      adjustments.subCategories
    )

    return {
      id: id as ExpenseCategory,
      nom: cat.nom,
      baseline: cat.baselineValue,
      adjustment: mainAdjustment,
      adjusted: total,
      subCategories: subResults.length > 0 ? subResults : undefined,
    }
  })

  const totalDepenses = depensesCategories.reduce((sum, c) => sum + c.adjusted, 0)

  // Calculate balance
  const solde = totalRevenus - totalDepenses
  const deficit = solde < 0 ? Math.abs(solde) : 0
  const isBalanced = Math.abs(solde) < 0.5 // Consider balanced if within 0.5 Md€

  return {
    revenus: {
      categories: revenusCategories,
      total: totalRevenus,
    },
    depenses: {
      categories: depensesCategories,
      total: totalDepenses,
    },
    solde,
    deficit,
    isBalanced,
  }
}

// Apply questionnaire impacts to adjustments
export function applyQuestionnaireImpacts(
  baseAdjustments: BudgetAdjustments,
  impacts: {
    type: 'revenu' | 'depense'
    category: RevenueCategory | ExpenseCategory
    direction: 'increase' | 'decrease'
    magnitude: number
  }[]
): BudgetAdjustments {
  const newAdjustments = {
    revenus: { ...baseAdjustments.revenus },
    depenses: { ...baseAdjustments.depenses },
    subCategories: { ...baseAdjustments.subCategories },
  }

  for (const impact of impacts) {
    const value = impact.direction === 'increase' ? impact.magnitude : -impact.magnitude

    if (impact.type === 'revenu') {
      const cat = impact.category as RevenueCategory
      newAdjustments.revenus[cat] = (newAdjustments.revenus[cat] || 0) + value
    } else {
      const cat = impact.category as ExpenseCategory
      newAdjustments.depenses[cat] = (newAdjustments.depenses[cat] || 0) + value
    }
  }

  return newAdjustments
}

// Format the balance status
export function getBalanceStatus(solde: number): {
  status: 'balanced' | 'surplus' | 'deficit'
  label: string
  color: string
} {
  if (Math.abs(solde) < 0.5) {
    return {
      status: 'balanced',
      label: 'Budget équilibré',
      color: 'text-green-400',
    }
  }
  if (solde > 0) {
    return {
      status: 'surplus',
      label: `Excédent de ${formatMiliardsEuros(solde)}`,
      color: 'text-green-400',
    }
  }
  return {
    status: 'deficit',
    label: `Déficit de ${formatMiliardsEuros(Math.abs(solde))}`,
    color: 'text-rouge-400',
  }
}

// Get budget state for AI
export function getBudgetStateForAI(adjustments: BudgetAdjustments, budget: BudgetResult) {
  const revenus: Record<string, number> = {}
  const depenses: Record<string, number> = {}

  for (const cat of budget.revenus.categories) {
    revenus[cat.id] = cat.adjusted
    if (cat.subCategories) {
      for (const sub of cat.subCategories) {
        revenus[sub.id] = sub.adjusted
      }
    }
  }

  for (const cat of budget.depenses.categories) {
    depenses[cat.id] = cat.adjusted
    if (cat.subCategories) {
      for (const sub of cat.subCategories) {
        depenses[sub.id] = sub.adjusted
      }
    }
  }

  return {
    revenus,
    depenses,
    totalRevenus: budget.revenus.total,
    totalDepenses: budget.depenses.total,
    solde: budget.solde,
  }
}
