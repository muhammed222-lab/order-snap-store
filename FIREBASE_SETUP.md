# Firebase Setup Checklist
# Project: shoroye-53ae0
# Fix all three errors in order

---

## Step 1 — Enable Email/Password Auth
(Fixes: 400 on signIn/signUp)

1. Go to: https://console.firebase.google.com/project/shoroye-53ae0/authentication/providers
2. Click "Email/Password"
3. Toggle "Enable" ON
4. Click Save

---

## Step 2 — Create Admin User
1. Go to: https://console.firebase.google.com/project/shoroye-53ae0/authentication/users
2. Click "Add user"
3. Email:    admin@shoroye.store
4. Password: (choose a strong one — this is your admin panel login)
5. Click Add user

---

## Step 3 — Fix Firestore Rules
(Fixes: permission-denied error)

1. Go to: https://console.firebase.google.com/project/shoroye-53ae0/firestore/rules
2. Replace ALL content with this:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Products — anyone can read, only admin can write
    match /products/{id} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.token.email == 'admin@shoroye.store';
    }

    // Orders — anyone can create/read, admin or owner can update
    match /orders/{id} {
      allow create: if true;
      allow read:   if true;
      allow update: if request.auth != null
                    && (request.auth.token.email == 'admin@shoroye.store'
                        || request.auth.uid == resource.data.userId);
      allow delete: if request.auth != null
                    && request.auth.token.email == 'admin@shoroye.store';
    }

    // Users — each user reads/writes their own doc
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
      allow read: if request.auth != null
                  && request.auth.token.email == 'admin@shoroye.store';
    }

    // Feedback — anyone can create, admin reads all
    match /feedback/{id} {
      allow create: if true;
      allow read:   if request.auth != null
                    && request.auth.token.email == 'admin@shoroye.store';
    }
  }
}
```

3. Click "Publish"

---

## Step 4 — Seed Products (20 products)

After completing Step 3, run this in your terminal:

```bash
cd /Users/apple/Documents/order-snap-store
node scripts/seed-rest.mjs
```

You should see:
  [1/20] Engineering Notebook A4
  [2/20] Ballpoint Pens — Pack of 10
  ...
  Done. 20 products seeded into shoroye-53ae0/products

---

## Step 5 — Enable Firestore Database
If you haven't created the Firestore database yet:

1. Go to: https://console.firebase.google.com/project/shoroye-53ae0/firestore
2. Click "Create database"
3. Choose "Start in production mode" (rules from Step 3 will apply)
4. Select a region close to you (e.g. europe-west1 or us-central1)
5. Click Enable

---

That's it. After these 5 steps the app will work fully.
