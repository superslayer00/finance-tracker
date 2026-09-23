import { useState } from 'react'
import type { FormEvent } from 'react'
import { useFinance } from '../context/FinanceContext'
import { useToast } from '../context/ToastContext'
import { PageHeader } from '../components/PageHeader'
import { Card, CardHeader } from '../components/Card'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { SelectField, TextField } from '../components/Field'
import { CategoryIcon, availableIcons } from '../components/CategoryIcon'
import type { Category, CategoryScope, CurrencyCode, Theme } from '../types'

/**
 * Page Paramètres : thème, devise, gestion simple des catégories
 * et réinitialisation des données (avec confirmation).
 */
export function SettingsPage() {
  const { settings, updateSettings, categories, addCategory, updateCategory, deleteCategory, resetAllData } = useFinance()
  const { showToast } = useToast()

  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [catForm, setCatForm] = useState({ name: '', icon: 'tag', color: '#0d5c60', type: 'expense' })
  const [catError, setCatError] = useState<string | null>(null)

  const [resetOpen, setResetOpen] = useState(false)

  const openCategoryModal = (category: Category | null) => {
    setEditingCategory(category)
    setCatForm(
      category
        ? { name: category.name, icon: category.icon, color: category.color, type: category.type }
        : { name: '', icon: 'tag', color: '#0d5c60', type: 'expense' },
    )
    setCatError(null)
    setCategoryModalOpen(true)
  }

  const handleCategorySubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!catForm.name.trim()) {
      setCatError('Le nom est obligatoire.')
      return
    }
    const duplicate = categories.find((c) => c.name.toLowerCase() === catForm.name.trim().toLowerCase() && c.id !== editingCategory?.id)
    if (duplicate) {
      setCatError('Une catégorie porte déjà ce nom.')
      return
    }
    if (editingCategory) {
      updateCategory({ ...editingCategory, ...catForm, type: catForm.type as CategoryScope, name: catForm.name.trim() })
      showToast('Catégorie modifiée')
    } else {
      addCategory({ ...catForm, type: catForm.type as CategoryScope, name: catForm.name.trim() })
      showToast('Catégorie ajoutée')
    }
    setCategoryModalOpen(false)
  }

  const handleDeleteCategory = (category: Category) => {
    const error = deleteCategory(category.id)
    if (error) {
      showToast(error)
    } else {
      showToast('Catégorie supprimée')
    }
  }

  const handleReset = () => {
    resetAllData()
    setResetOpen(false)
    showToast('Données réinitialisées')
  }

  return (
    <>
      <PageHeader title="Paramètres" description="Préférences d'affichage et gestion des données." />

      <div className="space-y-4">
        {/* Apparence */}
        <Card>
          <CardHeader title="Apparence" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <span className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300">Thème</span>
              <div role="radiogroup" aria-label="Thème" className="inline-flex w-fit rounded-md border border-stone-300 bg-white dark:border-stone-600 dark:bg-stone-800">
                {(['light', 'dark'] as Theme[]).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    role="radio"
                    aria-checked={settings.theme === theme}
                    onClick={() => updateSettings({ theme })}
                    className={`px-4 py-2 text-sm font-medium transition-colors first:rounded-l-md last:rounded-r-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
                      settings.theme === theme
                        ? 'bg-teal-800/10 text-teal-900 dark:bg-teal-400/10 dark:text-teal-300'
                        : 'text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-700'
                    }`}
                  >
                    {theme === 'light' ? 'Clair' : 'Sombre'}
                  </button>
                ))}
              </div>
            </div>
            <div className="w-full sm:w-40">
              <SelectField
                id="settings-currency"
                label="Devise"
                value={settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value as CurrencyCode })}
              >
                <option value="EUR">Euro (€)</option>
                <option value="USD">Dollar US ($)</option>
                <option value="CHF">Franc suisse (CHF)</option>
                <option value="GBP">Livre sterling (£)</option>
              </SelectField>
            </div>
          </div>
        </Card>

        {/* Catégories */}
        <Card>
          <CardHeader
            title="Catégories"
            subtitle="Elles servent aux transactions et aux budgets."
            action={
              <Button size="sm" variant="secondary" onClick={() => openCategoryModal(null)}>
                + Catégorie
              </Button>
            }
          />
          <ul className="grid gap-2 sm:grid-cols-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center justify-between gap-2 rounded-md border border-stone-200 px-3 py-2 dark:border-stone-700"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                    style={{ backgroundColor: `${category.color}1f`, color: category.color }}
                  >
                    <CategoryIcon icon={category.icon} color={category.color} size={14} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900 dark:text-stone-100">{category.name}</p>
                    <p className="text-xs text-stone-400 dark:text-stone-500">
                      {category.type === 'income' ? 'Revenus' : category.type === 'both' ? 'Revenus et dépenses' : 'Dépenses'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openCategoryModal(category)}
                    aria-label={`Modifier la catégorie ${category.name}`}
                    className="rounded-md p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-2 dark:hover:bg-stone-700 dark:hover:text-stone-200"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                      <path d="m14.5 5.5 4 4L8 20H4v-4L14.5 5.5Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(category)}
                    aria-label={`Supprimer la catégorie ${category.name}`}
                    className="rounded-md p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                      <path d="M4 7h16M9 7V5h6v2m-8 0 1 13h8l1-13" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        {/* Données */}
        <Card>
          <CardHeader title="Données" subtitle="Vos données sont stockées uniquement dans ce navigateur (localStorage)." />
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="danger" onClick={() => setResetOpen(true)}>
              Réinitialiser les données
            </Button>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              Restaure les données de démonstration et efface vos modifications.
            </p>
          </div>
        </Card>
      </div>

      {/* Modale catégorie */}
      <Modal open={categoryModalOpen} title={editingCategory ? 'Modifier la catégorie' : 'Nouvelle catégorie'} onClose={() => setCategoryModalOpen(false)}>
        <form onSubmit={handleCategorySubmit} noValidate className="flex flex-col gap-4">
          <TextField
            id="cat-name"
            label="Nom"
            placeholder="Ex. Abonnements"
            value={catForm.name}
            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
            error={catError ?? undefined}
          />
          <SelectField
            id="cat-type"
            label="Utilisable pour"
            value={catForm.type}
            onChange={(e) => setCatForm({ ...catForm, type: e.target.value as CategoryScope })}
          >
            <option value="expense">Dépenses</option>
            <option value="income">Revenus</option>
            <option value="both">Les deux</option>
          </SelectField>
          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-stone-700 dark:text-stone-300">Icône</legend>
            <div className="flex flex-wrap gap-1.5">
              {availableIcons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setCatForm({ ...catForm, icon })}
                  aria-label={`Icône ${icon}`}
                  aria-pressed={catForm.icon === icon}
                  className={`rounded-md border p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
                    catForm.icon === icon
                      ? 'border-teal-700 bg-teal-700/10'
                      : 'border-stone-200 hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800'
                  }`}
                >
                  <CategoryIcon icon={icon} color={catForm.icon === icon ? '#0d5c60' : 'currentColor'} size={16} />
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <span className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300">Couleur</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setCatForm({ ...catForm, color })}
                  aria-label={`Couleur ${color}`}
                  aria-pressed={catForm.color === color}
                  className={`h-7 w-7 rounded-full border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800 ${
                    catForm.color === color ? 'border-stone-800 dark:border-stone-100' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCategoryModalOpen(false)}>
              Annuler
            </Button>
            <Button type="submit">{editingCategory ? 'Enregistrer' : 'Ajouter'}</Button>
          </div>
        </form>
      </Modal>

      {/* Confirmation réinitialisation */}
      <ConfirmDialog
        open={resetOpen}
        title="Réinitialiser les données"
        message="Toutes vos transactions, budgets et objectifs seront remplacés par les données de démonstration. Cette action est définitive."
        confirmLabel="Réinitialiser"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </>
  )
}

const CATEGORY_COLORS = [
  '#0d5c60', '#2f7d6d', '#3b6ea5', '#6b4fa0', '#a83a5e', '#b3543f',
  '#c9722e', '#8a6d3b', '#5a7d2a', '#416b8f', '#57534e', '#1c1917',
]
