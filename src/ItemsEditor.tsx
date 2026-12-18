import { BUTTON, FIELDSET, LEGEND } from './Field.tsx'
import { createItem, type Item } from './invoice.ts'
import { ItemFields } from './ItemFields.tsx'

type ItemsEditorProps = {
  items: readonly Item[]
  currency: string
  onChange: (items: Item[]) => void
}

export function ItemsEditor({ items, currency, onChange }: ItemsEditorProps) {
  const replace = (next: Item) => onChange(items.map((item) => (item.id === next.id ? next : item)))
  const remove = (id: string) => onChange(items.filter((item) => item.id !== id))

  return (
    <fieldset className={FIELDSET}>
      <legend className={LEGEND}>Items</legend>
      {items.map((item, index) => (
        <ItemFields
          key={item.id}
          item={item}
          label={`Item ${index + 1}`}
          currency={currency}
          onChange={replace}
          onRemove={() => remove(item.id)}
        />
      ))}
      <div>
        <button type="button" className={BUTTON} onClick={() => onChange([...items, createItem()])}>
          Add item
        </button>
      </div>
    </fieldset>
  )
}
