# 02-Architecture

## Core Design Pattern
DFX Nikah implements a strict unidirectional data flow:
`UI Component → Repository → Service → Zustand Store → UI View`

```mermaid
graph TD
  UI[UI Components] --> Repo[Repositories]
  Repo --> Serv[Services / Adapters]
  Serv --> Store[Zustand Stores]
  Store --> UI
```

### 1. Repositories
Repositories isolate UI components from physical data access. If data shifts from Mock to REST/GraphQL APIs, only repository files are modified.

### 2. Services
Services hold core business logic, validation parameters, and tenant isolation context.

### 3. Stores
Zustand stores manage client state and trigger reactive re-renders across the viewport.
