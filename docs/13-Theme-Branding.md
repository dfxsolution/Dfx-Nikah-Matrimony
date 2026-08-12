# 13-Theme-Branding

## Design Token Structure
Branding changes map directly to CSS custom properties defined in `:root`.

```css
:root {
  --color-primary: #0d9488;
  --color-gold: #d97706;
  --color-background: #f8fafc;
  --color-surface: #ffffff;
}
```

Components consume these variables directly, allowing dynamic white-label styling without compiling new CSS bundles.
