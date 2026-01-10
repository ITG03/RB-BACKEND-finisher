# Modern shadcn/ui Design System

## Overview
Complete UI redesign implementing modern shadcn/ui design principles throughout the entire system. All components now feature opacity-based visual hierarchy, smooth transitions, and consistent styling across forms, cards, banners, menus, and more.

---

## 🎨 Color & Opacity System

### Opacity-Based Hierarchy
Modern design uses opacity for visual priority rather than multiple colors:

**Primary (Full Color)**: 100% opacity
- Active states, CTAs, important content

**Secondary (70-80% opacity)**: User interactions
- Hover states, secondary text, interactive elements

**Tertiary (50-60% opacity)**: Subtle elements
- Disabled states, icons, faded text

**Quaternary (3-10% opacity)**: Backgrounds
- Subtle backgrounds, borders, dividers

### Dark & Light Mode Colors
- **Dark Mode**: `brand-black` + `brand-white` + `brand-orange` accents
- **Light Mode**: `brand-white` + `brand-black` + `brand-orange` accents
- **Accent**: `brand-orange` consistent throughout
- **Semantic**: Red for destructive, Green for success, Blue for info

---

## 📦 Components Library

### 1. **Button Component**
Modern button with multiple variants and sizes.

**Variants:**
- `default`: Solid gradient button (primary action)
- `ghost`: Transparent with hover background (secondary)
- `outline`: Bordered button (tertiary)
- `destructive`: Red tinted (dangerous actions)
- `link`: Text with underline (inline links)

**Sizes:**
- `sm`: Small (px-3, py-1.5, text-xs)
- `md`: Medium (px-4, py-2, text-sm) - Default
- `lg`: Large (px-6, py-3, text-base)

**Features:**
```tsx
<Button variant="default" size="md">
  Click me
</Button>

<Button variant="ghost" size="sm">
  Secondary action
</Button>

<Button variant="destructive">
  Delete
</Button>
```

### 2. **Card Component**
Container component for content grouping.

**Features:**
- `hover` prop enables hover shadow effect (default: true)
- Backdrop blur for glassmorphism effect
- Subtle borders with theme awareness
- `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` subcomponents

**Usage:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Subtitle</CardDescription>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
  <CardFooter>
    Footer actions
  </CardFooter>
</Card>
```

### 3. **Input Component**
Modern text input with label and error support.

**Features:**
- Uppercase label with tracking
- Placeholder with opacity
- Smooth border transitions on hover
- Focus ring with orange accent
- Error state with red styling
- Full dark/light mode support

**Props:**
- `label`: Input label text
- `error`: Error message display
- `placeholder`: Input placeholder

**Usage:**
```tsx
<Input 
  label="Email Address"
  type="email"
  placeholder="user@example.com"
  error={error && "Invalid email"}
/>
```

### 4. **Form Component**
Form wrapper with field spacing.

**Features:**
- `Form`: Main form container (space-y-5)
- `FormField`: Field wrapper with label, children, and error
- `FormGroup`: Grouped fields (space-y-3)

**Props:**
- `label`: Field label
- `error`: Error message
- `helperText`: Helper text below field
- `required`: Show required asterisk

**Usage:**
```tsx
<Form onSubmit={handleSubmit}>
  <FormField label="Name" required error={errors.name}>
    <Input type="text" />
  </FormField>
  <FormField label="Bio" helperText="Max 500 characters">
    <Textarea maxLength={500} showCharCount />
  </FormField>
</Form>
```

### 5. **Textarea Component**
Enhanced textarea with character counting.

**Features:**
- Same styling as Input
- Optional character count display
- Visual warning when near limit
- Disabled resize (no-resize)
- Error state support

**Props:**
- `label`: Textarea label
- `error`: Error message
- `maxLength`: Maximum characters
- `showCharCount`: Display character counter

**Usage:**
```tsx
<Textarea 
  label="Description"
  maxLength={500}
  showCharCount
  placeholder="Type something..."
/>
```

### 6. **Select Component**
Dropdown select field.

**Features:**
- Same modern styling as Input
- Option grouping support
- Helper text support
- Error state
- Cursor pointer for accessibility

**Props:**
- `label`: Select label
- `error`: Error message
- `helperText`: Helper text
- `options`: Array of {value, label} objects

**Usage:**
```tsx
<Select 
  label="Category"
  options={[
    { value: 'cat1', label: 'Category 1' },
    { value: 'cat2', label: 'Category 2' }
  ]}
  error={errors.category}
/>
```

### 7. **Alert Component**
Notification/message component with icon and color variants.

**Variants:**
- `default`: Blue info alert
- `destructive`: Red error alert
- `success`: Green success alert
- `warning`: Orange warning alert
- `info`: Blue info alert

**Features:**
- Automatic icon based on variant
- Optional title
- Optional close button
- Smooth transitions

**Usage:**
```tsx
<Alert variant="success" title="Success!">
  Your changes have been saved.
</Alert>

<Alert variant="destructive" onClose={() => setError(null)}>
  An error occurred. Please try again.
</Alert>
```

### 8. **Badge Component**
Inline label/tag component.

**Variants:**
- `default`: Prussian/Orange (primary)
- `secondary`: Black/White (neutral)
- `destructive`: Red (error)
- `success`: Green (positive)
- `warning`: Orange (caution)
- `info`: Blue (information)
- `outline`: Border only

**Sizes:**
- `sm`: Small (px-2.5, py-0.5) - Default
- `md`: Medium (px-3, py-1)

**Usage:**
```tsx
<Badge variant="success">Active</Badge>
<Badge variant="destructive" size="md">Error</Badge>
<Badge variant="outline">Draft</Badge>
```

### 9. **Dropdown Component**
Menu dropdown with smooth animations.

**Features:**
- Animated chevron icon
- Theme-aware styling
- Click-outside detection
- Align left or right
- Smooth transitions

**Props:**
- `label`: Button label (can include elements)
- `align`: 'left' | 'right' (default: 'right')
- `className`: Custom wrapper class

**Usage:**
```tsx
<Dropdown label="Menu">
  <button className="w-full text-left px-4 py-2">
    Option 1
  </button>
  <button className="w-full text-left px-4 py-2">
    Option 2
  </button>
</Dropdown>
```

### 10. **Table Components**
Complete table styling system.

**Components:**
- `Table`: Wrapper with border and rounded corners
- `TableHeader`: Header section
- `TableHead`: Individual header cell (th)
- `TableBody`: Body section
- `TableRow`: Table row (tr)
- `TableCell`: Table cell (td)
- `TableFooter`: Footer section

**Features:**
- Subtle hover states on rows
- Semi-transparent header background
- Opacity-based borders
- Smooth color transitions

**Usage:**
```tsx
<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Email</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow>
      <TableCell>John Doe</TableCell>
      <TableCell>john@example.com</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

---

##  Design Principles

### 1. **Opacity-Based Hierarchy**
- Uses opacity variations instead of multiple colors
- Creates subtle visual distinction
- Reduces color complexity
- Improves accessibility

### 2. **Smooth Transitions**
- All interactions use `transition-all duration-200`
- Provides fluid, polished feel
- No abrupt state changes
- Better user perception

### 3. **Consistent Spacing**
- Grid-based padding system
- Predictable gaps and margins
- Professional alignment
- Mobile-friendly scaling

### 4. **Dark Mode First**
- Both modes equally supported
- Proper contrast ratios
- Semantic color usage
- No hardcoded colors

### 5. **Accessibility**
- Proper focus states with ring
- Semantic HTML structure
- ARIA-friendly patterns
- Keyboard navigation support

### 6. **Modern Aesthetics**
- Rounded corners (lg, xl)
- Subtle borders with opacity
- Glassmorphism effects
- Gradient accents

---

## 📐 Spacing & Typography

### Padding System
- **xs**: 0.5rem (8px)
- **sm**: 0.75rem (12px)
- **md**: 1rem (16px)
- **lg**: 1.5rem (24px)
- **xl**: 2rem (32px)

### Typography Scales
- **Headings**: `text-lg` to `text-3xl`, `font-bold`
- **Labels**: `text-xs`, `font-semibold`, `uppercase`, `tracking-wider`
- **Body**: `text-sm`, `text-brand-black/80`
- **Helper**: `text-xs`, `text-brand-black/50`
- **Errors**: `text-xs`, `text-red-600`

### Letter Spacing
- **Uppercase**: `tracking-wider` (0.05em)
- **Normal**: `tracking-normal`

---

## 🌓 Dark & Light Mode

### Implementation
Uses Tailwind's `dark:` variant for all components.

**Example:**
```tsx
className={clsx(
  'bg-brand-white/80 dark:bg-brand-black/30',
  'border-brand-black/10 dark:border-brand-white/10',
  'text-brand-black dark:text-brand-white'
)}
```

### Colors by Context
- **Background**: White (light) / Black (dark)
- **Text**: Black (light) / White (dark)
- **Borders**: Black opacity (light) / White opacity (dark)
- **Accent**: Orange (both modes)

---

##  Special Effects

### Glassmorphism
```tsx
className="backdrop-blur-sm bg-brand-white/95"
```

### Gradient Buttons
```tsx
className="bg-gradient-to-r from-brand-prussian to-brand-prussian/90"
```

### Subtle Shadows
```tsx
className="hover:shadow-md hover:shadow-brand-orange/20"
```

### Focus States
```tsx
className="focus:ring-2 focus:ring-brand-orange/50 focus:border-brand-orange/50"
```

---

## 📱 Responsive Design

All components are fully responsive:
- Mobile-first approach
- Breakpoint-aware sizing
- Touch-friendly paddings
- Flexible layouts

---

## 🔧 Usage Examples

### Complete Login Form
```tsx
import { Form, FormField, Button, Input, Card } from '../components/ui'

export function LoginForm() {
  const [errors, setErrors] = useState({})

  return (
    <Card>
      <Form onSubmit={handleSubmit}>
        <FormField 
          label="Email" 
          required 
          error={errors.email}
        >
          <Input type="email" placeholder="you@example.com" />
        </FormField>

        <FormField 
          label="Password" 
          required 
          error={errors.password}
        >
          <Input type="password" placeholder="••••••••" />
        </FormField>

        <Button type="submit" className="w-full">
          Sign In
        </Button>
      </Form>
    </Card>
  )
}
```

### Data Display Table
```tsx
import { Table, TableHeader, TableHead, TableBody, TableRow, TableCell, Badge } from '../components/ui'

export function UsersTable({ users }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map(user => (
          <TableRow key={user.id}>
            <TableCell>{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>
              <Badge variant={user.active ? 'success' : 'secondary'}>
                {user.active ? 'Active' : 'Inactive'}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

---

## 🚀 Performance

- **CSS-Based**: No JavaScript animations for performance
- **Optimized Transitions**: 200ms duration for smooth but quick interactions
- **No Excessive Shadows**: Minimal blur/glow effects
- **Efficient DOM**: Minimal component nesting
- **Tree-Shakeable**: Import only what you use

---

## 🎓 Best Practices

1. **Use semantic variants** - Choose the right variant for the action
2. **Provide labels** - Always include labels for inputs
3. **Show errors clearly** - Use error prop and messages
4. **Test accessibility** - Use keyboard navigation
5. **Maintain consistency** - Use the same components across pages
6. **Dark mode ready** - Always consider dark mode styling
7. **Responsive design** - Test on mobile devices
8. **Keep it simple** - Don't over-customize components

---

##  Component Status

✅ **Fully Implemented:**
- Button (5 variants, 3 sizes)
- Input (with labels and errors)
- Textarea (with character count)
- Select (with options)
- Card (with subcomponents)
- Form (with field grouping)
- Alert (5 variants with icons)
- Badge (7 variants, 2 sizes)
- Dropdown (with animations)
- Table (complete styling system)

**Features Completed:**
✅ Modern shadcn/ui styling
✅ Opacity-based hierarchy
✅ Smooth 200ms transitions
✅ Dark/light mode support
✅ Focus states with rings
✅ Error handling
✅ Helper text support
✅ Semantic HTML
✅ Accessibility features
✅ Zero compilation errors

---

## 🔄 Version History

**v1.0 - January 9, 2026**
- Complete UI redesign
- All components modernized
- shadcn/ui styling applied
- Dark/light mode fully supported
- Production ready

---

**Status**: ✅ Complete & Production Ready
**Last Updated**: January 9, 2026
