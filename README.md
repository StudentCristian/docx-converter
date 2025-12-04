Ejecutar servidor backend

```bash
npx ts-node-dev src/server.ts
```

Ejecutar frontend
```bash
pnpm dev
```

Instalar docx

```bash
npm unlink docx  
npm install ../test-list/docx

npm link docx
```

Estructura
```
.
├── backend
│   ├── package-lock.json
│   ├── package.json
│   ├── src
│   │   ├── middleware
│   │   ├── routes
│   │   │   ├── conversion.ts
│   │   │   ├── detect-placeholders.ts
│   │   │   └── generate-content.ts
│   │   ├── server.ts
│   │   ├── setup-jsdom.ts
│   │   └── utils
│   ├── template.docx
│   ├── test.docx
│   └── tsconfig.json
├── commands.md
├── formato.docx
└── frontend
    ├── app
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components
    │   ├── document-upload
    │   │   ├── document-upload.tsx
    │   │   ├── file-preview.tsx
    │   │   └── upload-zone.tsx
    │   ├── markdown-preview
    │   │   └── markdown-preview.tsx
    │   ├── placeholder-form
    │   │   ├── field-config.tsx
    │   │   ├── form-actions.tsx
    │   │   └── placeholder-form.tsx
    │   ├── theme-provider.tsx
    │   └── ui
    │       ├── accordion.tsx
    │       ├── alert-dialog.tsx
    │       ├── alert.tsx
    │       ├── aspect-ratio.tsx
    │       ├── avatar.tsx
    │       ├── badge.tsx
    │       ├── breadcrumb.tsx
    │       ├── button-group.tsx
    │       ├── button.tsx
    │       ├── calendar.tsx
    │       ├── card.tsx
    │       ├── carousel.tsx
    │       ├── chart.tsx
    │       ├── checkbox.tsx
    │       ├── collapsible.tsx
    │       ├── command.tsx
    │       ├── context-menu.tsx
    │       ├── dialog.tsx
    │       ├── drawer.tsx
    │       ├── dropdown-menu.tsx
    │       ├── empty.tsx
    │       ├── field.tsx
    │       ├── form.tsx
    │       ├── hover-card.tsx
    │       ├── input-group.tsx
    │       ├── input-otp.tsx
    │       ├── input.tsx
    │       ├── item.tsx
    │       ├── kbd.tsx
    │       ├── label.tsx
    │       ├── menubar.tsx
    │       ├── navigation-menu.tsx
    │       ├── pagination.tsx
    │       ├── popover.tsx
    │       ├── progress.tsx
    │       ├── radio-group.tsx
    │       ├── resizable.tsx
    │       ├── scroll-area.tsx
    │       ├── select.tsx
    │       ├── separator.tsx
    │       ├── sheet.tsx
    │       ├── sidebar.tsx
    │       ├── skeleton.tsx
    │       ├── slider.tsx
    │       ├── sonner.tsx
    │       ├── spinner.tsx
    │       ├── switch.tsx
    │       ├── table.tsx
    │       ├── tabs.tsx
    │       ├── textarea.tsx
    │       ├── toast.tsx
    │       ├── toaster.tsx
    │       ├── toggle-group.tsx
    │       ├── toggle.tsx
    │       ├── tooltip.tsx
    │       ├── use-mobile.tsx
    │       └── use-toast.ts
    ├── components.json
    ├── hooks
    │   ├── use-mobile.ts
    │   └── use-toast.ts
    ├── lib
    │   └── utils.ts
    ├── next-env.d.ts
    ├── next.config.mjs
    ├── package.json
    ├── pnpm-lock.yaml
    ├── postcss.config.mjs
    ├── public
    │   ├── apple-icon.png
    │   ├── icon-dark-32x32.png
    │   ├── icon-light-32x32.png
    │   ├── icon.svg
    │   ├── placeholder-logo.png
    │   ├── placeholder-logo.svg
    │   ├── placeholder-user.jpg
    │   ├── placeholder.jpg
    │   └── placeholder.svg
    ├── services
    │   └── backend-api.ts
    ├── stores
    │   └── document-store.ts
    ├── styles
    │   └── globals.css
    └── tsconfig.json

18 directories, 102 files
```