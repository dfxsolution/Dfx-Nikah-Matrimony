# 15-API-Contracts

## API Versioning (v1, v2)
All repository endpoints anticipate standard semantic REST versioning:

### `GET /api/v1/master-data/countries`
**Response**:
```json
[
  { "id": "c-1", "code": "IN", "label": "India", "isActive": true }
]
```

### `POST /api/v1/verification/submit`
**Request**:
```json
{
  "documentTypeCode": "PASSPORT",
  "documentNumber": "Z92014902",
  "frontImageUrl": "string"
}
```
**Response**:
```json
{
  "id": "vdoc-mock-1",
  "status": "PENDING"
}
```
