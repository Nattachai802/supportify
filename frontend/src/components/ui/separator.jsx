import * as React from "react"
import { cn } from "../../lib/utils"

const Separator = React.forwardRef(({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}, ref) => {
  const orientationClasses = {
    horizontal: "h-[1px] w-full",
    vertical: "h-full w-[1px]"
  }

  return (
    <div
      ref={ref}
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientationClasses[orientation],
        className
      )}
      {...props}
    />
  )
})

Separator.displayName = "Separator"

export { Separator }