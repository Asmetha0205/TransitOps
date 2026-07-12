# API Documentation

Base URL: `http://localhost:5000/api`

## Trips (Member 4)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/trips` | List trips (`?status=`, `?search=`) |
| GET | `/trips/:id` | Get trip by ID |
| POST | `/trips` | Create draft trip |
| PUT | `/trips/:id` | Update draft trip |
| DELETE | `/trips/:id` | Delete draft trip |
| POST | `/trips/:id/dispatch` | Dispatch trip (validates vehicle/driver) |
| POST | `/trips/:id/complete` | Complete dispatched trip |
| POST | `/trips/:id/cancel` | Cancel draft/dispatched trip |

### Trip payload

```json
{
  "source": "Mumbai",
  "destination": "Pune",
  "vehicle_id": 1,
  "driver_id": 1,
  "cargo_weight": 500,
  "planned_distance": 150
}
```

### Trip status values

`draft`, `dispatched`, `completed`, `cancelled`

## Expenses (Member 4)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/expenses` | List expenses (`?category=`, `?trip_id=`, `?search=`) |
| GET | `/expenses/summary` | Total operational cost |
| GET | `/expenses/categories` | Expense category list |
| GET | `/expenses/:id` | Get expense by ID |
| POST | `/expenses` | Create expense |
| PUT | `/expenses/:id` | Update expense |
| DELETE | `/expenses/:id` | Delete expense |

### Expense categories

`toll`, `parking`, `insurance`, `maintenance_expense`, `miscellaneous`

### Expense payload

```json
{
  "category": "toll",
  "amount": 250,
  "expense_date": "2026-07-12",
  "trip_id": 1,
  "description": "Highway toll"
}
```

## Drivers (Member 3)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/drivers` | List drivers (`?status=`, `?search=`) |
| GET | `/drivers/:id` | Get driver by ID |
| POST | `/drivers` | Create driver |
| PUT | `/drivers/:id` | Update driver |
| DELETE | `/drivers/:id` | Delete driver |

### Driver payload

```json
{
  "name": "Raj Kumar",
  "license_number": "DL-2024-001",
  "license_category": "HMV",
  "license_expiry_date": "2027-12-31",
  "contact_number": "9876543210",
  "safety_score": 95.5,
  "status": "available"
}
```

### Driver status values

`available`, `on_trip`, `off_duty`, `suspended`

## Maintenance (Member 4 / Member 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/maintenance` | List maintenance records (`?vehicle_id=`, `?status=`) |
| GET | `/maintenance/:id` | Get maintenance record by ID |
| POST | `/maintenance` | Create a maintenance record (Vehicle -> In Shop) |
| POST | `/maintenance/:id/complete` | Complete maintenance (Vehicle -> Available unless Retired) |
| DELETE | `/maintenance/:id` | Delete a maintenance record |

### Maintenance payload

```json
{
  "vehicle_id": 1,
  "maintenance_type": "Preventive",
  "description": "Oil filter and engine check",
  "date": "2026-07-12"
}
```

## Fuel Management (Member 4 / Member 1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fuel` | List fuel logs (`?vehicle_id=`) |
| POST | `/fuel` | Create a fuel log (Calculates Fuel Cost & Fuel Consumption) |
| DELETE | `/fuel/:id` | Delete a fuel log |

### Fuel payload

```json
{
  "vehicle_id": 1,
  "liters": 50.0,
  "cost": 1.5,
  "odometer": 12000,
  "date": "2026-07-12"
}
```

## Planned Modules (other members)

- Authentication — Member 1
- Vehicles — Member 2 (Complete)
- Reports — Member 1

### Vehicle/Driver status values for trip integration

Member 2/3 should use these DB status values:

- Vehicle: `available`, `on_trip`, `in_shop`, `retired`
- Driver: `available`, `on_trip`, `off_duty`, `suspended`
