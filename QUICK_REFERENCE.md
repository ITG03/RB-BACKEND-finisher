# 🎨 Quick Reference - Modern UI Components

## Button Variants Quick Reference

```tsx
<Button variant="default">Primary Action</Button>
<Button variant="ghost">Secondary Action</Button>
<Button variant="outline">Tertiary Action</Button>
<Button variant="destructive">Dangerous Action</Button>
<Button variant="link">Text Link</Button>
```

## Input Fields

```tsx
<Input label="Text" type="text" />
<Input label="Email" type="email" />
<Input label="Password" type="password" />
<Input label="With Error" error="This field is required" />
```

## Form with Fields

```tsx
<Form onSubmit={handleSubmit}>
  <FormField label="Name" required>
    <Input type="text" />
  </FormField>
  <FormField label="Bio" helperText="Max 500 chars">
    <Textarea maxLength={500} showCharCount />
  </FormField>
  <FormField label="Category" error={errors.category}>
    <Select options={categories} />
  </FormField>
  <Button type="submit">Submit</Button>
</Form>
```

## Cards

```tsx
<Card hover={true}>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Subtitle</CardDescription>
  </CardHeader>
  <CardContent>Content</CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

## Alerts

```tsx
<Alert variant="success" title="Success!">
  Operation completed successfully.
</Alert>

<Alert variant="destructive" onClose={() => setError(null)}>
  An error occurred. Please try again.
</Alert>
```

## Badges

```tsx
<Badge variant="default">Default</Badge>
<Badge variant="success">Active</Badge>
<Badge variant="destructive">Error</Badge>
<Badge variant="outline" size="md">Draft</Badge>
```

## Tables

```tsx
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {users.map(user => (
      <TableRow key={user.id}>
        <TableCell>{user.name}</TableCell>
        <TableCell>{user.email}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

## Dropdowns

```tsx
<Dropdown label="Menu" align="right">
  <button className="w-full text-left px-4 py-2">Option 1</button>
  <button className="w-full text-left px-4 py-2">Option 2</button>
</Dropdown>
```

---

## Color System

### Primary Actions
- Light: `brand-prussian` → `text-white`
- Dark: `brand-orange` → `text-black`

### Accents
- All modes: `brand-orange`
- Success: `green-500`
- Danger: `red-500`
- Warning: `brand-orange`
- Info: `blue-500`

---

## Typography Quick Reference

| Usage | Class |
|-------|-------|
| Labels | `text-xs font-semibold uppercase tracking-wider` |
| Body Text | `text-sm text-black/80 dark:text-white/80` |
| Headings | `text-lg font-bold` |
| Helper Text | `text-xs text-black/50 dark:text-white/50` |
| Errors | `text-xs text-red-600 dark:text-red-400` |

---

## Spacing Quick Reference

| Size | Value | Usage |
|------|-------|-------|
| xs | 0.5rem | Tight spacing |
| sm | 0.75rem | Small gaps |
| md | 1rem | Standard gaps |
| lg | 1.5rem | Large spacing |
| xl | 2rem | Extra large |

---

## Dark Mode Pattern

Every component uses this pattern:

```tsx
className={clsx(
  'bg-brand-white/95 dark:bg-brand-black/30',
  'border-brand-black/10 dark:border-brand-white/10',
  'text-brand-black dark:text-brand-white'
)}
```

---

## Common Props

### All Form Components
- `label`: string - Field label
- `error`: string - Error message
- `placeholder`: string - Placeholder text

### Input/Textarea/Select
- `type`: string - Input type
- `required`: boolean - Required field
- `disabled`: boolean - Disabled state
- `onChange`: function - Change handler

### Card
- `hover`: boolean - Enable hover effect (default: true)
- `className`: string - Custom classes

### Alert
- `variant`: 'default' | 'success' | 'destructive' | 'warning' | 'info'
- `title`: string - Alert title
- `onClose`: function - Close handler

### Badge
- `variant`: 'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info' | 'outline'
- `size`: 'sm' | 'md' (default: 'sm')

---

## Focus States

All inputs automatically have:
```
focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange/50
```

With error:
```
focus:ring-red-500/50 focus:border-red-500/50
```

---

## Transitions

All interactive elements have:
```
transition-all duration-200
```

This provides smooth 200ms animations for:
- Color changes
- Background changes
- Border changes
- Opacity changes
- Shadow changes

---

## Production Checklist

When building pages with these components:

✅ Wrap inputs in `<FormField>`
✅ Provide labels for all inputs
✅ Show error messages clearly
✅ Use appropriate button variants
✅ Use alert variants for notifications
✅ Test in dark mode
✅ Test on mobile devices
✅ Test keyboard navigation
✅ Verify focus states are visible
✅ Check color contrast ratios

---

## Common Patterns

### Disabled State
```tsx
<Button disabled>Disabled</Button>
<Input disabled />
```

### Loading State
```tsx
<Button disabled>
  {loading ? 'Saving...' : 'Save'}
</Button>
```

### Required Fields
```tsx
<FormField label="Name" required>
  <Input type="text" />
</FormField>
```

### Error with Recovery
```tsx
<Alert variant="destructive" onClose={() => setError(null)}>
  Something went wrong. Try again or contact support.
</Alert>
```

---

## Need More?

See full documentation:
- `UI_DESIGN_SYSTEM.md` - Complete reference
- `UI_MODERNIZATION_COMPLETE.md` - Detailed breakdown
- `NAVBAR_MODERNIZATION.md` - Navbar specifics

---

Last Updated: January 9, 2026
