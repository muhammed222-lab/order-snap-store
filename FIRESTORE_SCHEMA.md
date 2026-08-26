# Marketing for a Minimart Store — Firestore Schema
# Project: shoroye-53ae0

---

## Auth Method
Firebase Email/Password (built-in).
- Customers: register with name, email, password, address
- Admin: single email/password account created manually in Firebase Console

---

## Collections

### `products`
| Field       | Type      | Notes                      |
|-------------|-----------|----------------------------|
| name        | string    |                            |
| price       | number    | Naira                      |
| image       | string    | Full URL                   |
| category    | string    |                            |
| description | string    |                            |
| inStock     | boolean   |                            |
| createdAt   | timestamp | auto                       |
| updatedAt   | timestamp | auto                       |

### `orders`
| Field           | Type      | Notes                                |
|-----------------|-----------|--------------------------------------|
| customerName    | string    |                                      |
| customerEmail   | string    |                                      |
| customerAddress | string    |                                      |
| userId          | string    | Firebase Auth UID (empty for guest)  |
| items           | array     | [{id,name,price,image,qty,...}]       |
| total           | number    | Naira                                |
| status          | string    | pending/confirmed/out_for_delivery/delivered/completed |
| paymentMethod   | string    | pay_on_delivery / pay_now            |
| paymentStatus   | string    | unpaid / paid                        |
| feedback        | map       | {rating,comment,submittedAt}         |
| createdAt       | timestamp | auto                                 |
| updatedAt       | timestamp | auto                                 |

### `users`
| Field     | Type      | Notes              |
|-----------|-----------|--------------------|
| name      | string    |                    |
| email     | string    |                    |
| address   | string    |                    |
| updatedAt | timestamp | auto               |

Document ID = Firebase Auth UID

### `feedback`
Mirrors the feedback embedded in orders for easy admin queries.
| Field       | Type      |
|-------------|-----------|
| orderId     | string    |
| rating      | number    |
| comment     | string    |
| submittedAt | timestamp |

---

## Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{id} {
      allow read: if true;
      allow write: if request.auth.token.email == 'admin@shoroye.store';
    }
    match /orders/{id} {
      allow create: if true;
      allow read:   if true;
      allow update: if request.auth != null &&
        (request.auth.token.email == 'admin@shoroye.store' ||
         request.auth.uid == resource.data.userId);
      allow delete: if request.auth.token.email == 'admin@shoroye.store';
    }
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    match /feedback/{id} {
      allow create: if true;
      allow read:   if request.auth.token.email == 'admin@shoroye.store';
    }
  }
}
```

---

## Firebase Auth Setup (one-time)
1. Console → Authentication → Sign-in method → Enable Email/Password
2. Console → Authentication → Users → Add user:
   - Email: admin@shoroye.store
   - Password: (set a strong password — this is your admin login)
