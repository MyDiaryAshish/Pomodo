import * as Tabs from '@radix-ui/react-tabs'
import { cn } from '../lib/utils'

interface Item {
  value: string
  label: string
}

interface SegmentedControlProps {
  value: string
  onValueChange(value: string): void
  items: Item[]
  className?: string
}

export function SegmentedControl({
  value,
  onValueChange,
  items,
  className,
}: SegmentedControlProps) {
  return (
    <Tabs.Root value={value} onValueChange={onValueChange}>
      <Tabs.List
        className={cn(
          'inline-flex w-full rounded-full border border-app-panel-border/80 bg-app-surface p-1',
          className,
        )}
      >
        {items.map((item) => (
          <Tabs.Trigger
            key={item.value}
            value={item.value}
            className="flex-1 rounded-full px-3 py-2 text-sm font-medium text-app-text-soft transition data-[state=active]:bg-app-accent data-[state=active]:text-white"
          >
            {item.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
    </Tabs.Root>
  )
}
