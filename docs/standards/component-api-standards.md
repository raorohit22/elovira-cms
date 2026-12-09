# Component API Standards

## 1. React 19 Component & Props Signature

- Type DOM-wrapping primitives with `React.ComponentProps<"element">` or `React.ComponentProps<typeof RadixPrimitive.Root>`. React 19 passes `ref` directly as a standard prop, keeping signatures flat without verbose `forwardRef` boilerplate unless imperative DOM ref typing is explicitly needed.
- Always accept and merge `className?: string` via `cn(baseVariants(...), className)` so consumers extend styles cleanly without losing variant rules.
- Expose meaningful named prop interfaces for composed components (`ModalProps`, `StatusBadgeProps`, `DatePickerProps`, `TimePickerProps`). Never use `any` for props or configuration objects.

## 2. Structural Attributes (`data-slot` & `data-variant`)

Every exported `@elovira/ui` element should apply stable architectural markers matching shadcn/ui `new-york` conventions:
- `data-slot="<component-part>"` (e.g. `data-slot="button"`, `data-slot="card-header"`, `data-slot="badge"`)
- `data-variant="<variant>"` and `data-size="<size>"` when variants exist (enables deterministic parent/child styling selectors and clean testing hooks).

## 3. Variants (`class-variance-authority`)

- Define variant styling using `cva(...)` and export both the component and its `<name>Variants` helper (`buttonVariants`, `badgeVariants`, `tabsListVariants`).
- Always declare explicit `defaultVariants`.
- Standardized size tokens across interactive controls: `default`, `xs`, `sm`, `lg`, plus `icon` (`icon-xxs`, `icon-xs`, `icon-sm`, `icon-lg` on `Button`).
- Standardized variants on actionable/badge surfaces: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link` (plus semantic status variants `success`, `warning`, `info`, `danger`, `neutral` on `Badge` / `StatusBadge`).

## 4. Composition & `asChild`

- Prefer composition (`Card` -> `CardHeader` / `CardTitle` / `CardContent` / `CardFooter`, `Dialog` -> `DialogHeader` / `DialogTitle`) over monolithic configuration props.
- Action and navigation primitives (`Button`, `Badge`, `BreadcrumbLink`) support `asChild?: boolean` via Radix `Slot.Root` so router links (`<Link>`) inherit full button/badge styling seamlessly.

## 5. Controlled & Uncontrolled Patterns

- Interactive disclosure/selection widgets (`Modal`, `Dialog`, `Select`, `Switch`, `Checkbox`, `Tabs`, `Popover`, `Sheet`) must support standard Radix controlled/uncontrolled props (`open` / `onOpenChange`, `value` / `onValueChange`, `defaultValue`) cleanly.
- Legacy facade components (`Modal` using `isOpen` / `onClose`) must delegate directly to accessible Radix `Dialog` (`open={isOpen}`, `onOpenChange={onClose}`) rather than duplicating custom portals or `keydown` listeners.

## 6. States & Accessibility Requirements

- **Focus:** `focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none`
- **Invalid:** `aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40`
- **Disabled:** `disabled:pointer-events-none disabled:opacity-50`
- Avoid suppressing focus outlines cleanly; always maintain WCAG-compliant contrast across light and dark modes.
