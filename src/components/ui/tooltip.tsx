import * as React from 'react'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

import { cn } from '#/lib/utils'

function TooltipProvider({
  delay = 100,
  closeDelay = 0,
  ...props
}: React.ComponentProps<typeof BaseTooltip.Provider>) {
  return (
    <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} {...props} />
  )
}

const Tooltip = BaseTooltip.Root
const TooltipTrigger = BaseTooltip.Trigger

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof BaseTooltip.Popup>,
  React.ComponentPropsWithoutRef<typeof BaseTooltip.Popup> & {
    sideOffset?: number
  }
>(({ className, sideOffset = 2, children, ...props }, ref) => (
  <BaseTooltip.Portal>
    <BaseTooltip.Positioner side="top" sideOffset={sideOffset}>
      <BaseTooltip.Popup
        ref={ref}
        className={cn(
          'z-50 bg-blue-700 px-2 py-1 text-[0.65rem] uppercase tracking-wide text-white',
          className,
        )}
        {...props}
      >
        {children}
      </BaseTooltip.Popup>
    </BaseTooltip.Positioner>
  </BaseTooltip.Portal>
))

TooltipContent.displayName = 'TooltipContent'

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
