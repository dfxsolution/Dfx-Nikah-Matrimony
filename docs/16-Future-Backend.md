# 16-Future-Backend

## Repository Swapping Strategy
To integrate a real backend, only the files inside `src/repositories/` require updates.

```mermaid
graph TD
  OldRepo[Mock Repository] -- Swap Out --> NewRepo[REST/GraphQL API Repository]
  NewRepo --> UIComponent[UI Components remain completely unchanged]
```

This ensures backend integration has zero impact on UI code, validation logic, stores, or layout styles.
