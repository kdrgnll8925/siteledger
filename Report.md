# SiteLedger – Project Report

**Course:** Modern Approaches to Software Development
**Group:** 11 · **Members:** Abdülkadir Gönüllü (220254065), Yusuf Yemez (220254078)

## 1. Introduction

In many apartment sites, monthly dues (*aidat*) are still tracked with notebooks, Excel files and WhatsApp messages. The manager checks every bank transfer by hand, residents only see a total at the yearly meeting, and lists of debtors are sometimes posted on the wall, which exposes private information.

SiteLedger is a web application for one apartment site with two roles:

- **Site manager (görevli):** manages blocks, flats, residents and dues amounts, approves or rejects payment claims, and records expenses and shared costs.
- **Resident (sakin):** sees their own debts and payment history, claims a payment by uploading a bank receipt, sees whether other flats have paid (without amounts) and sees all expenses with their receipts.

Our goal is a simple system that makes dues **fair, transparent and private**.

## 2. Related work

| App | What it does well | Where it falls short for us |
|---|---|---|
| Apsiyon | Complete platform: dues, collection, reports, resident app | Designed for professional management companies and large sites; users complain about the fee on online payments |
| Yönetimcell (Aidat Takip Sistemi) | Debt status, reports, announcements, card payment | Only for buildings that buy its service; card payment depends on the manager’s POS contract |
| Management company apps (Akıncı, Han Yapı, MD Yönetim) | Online payment and income/expense tracking | Only for their own members |
| VT Site Yönetim, APPartman Mobil | Simple, modern apps with reminders and roles | New, few reviews; some features are paid |

**Our difference:** a free system for a small, self-managed site, with privacy by design (amounts are never sent to other residents), a receipt for every expense, a claim-and-approve flow without card fees, and fair splitting of shared costs.

## 3. Requirements and scope

### Functional requirements (must-have)

1. Login with two roles: manager and resident.
2. The manager manages blocks, flats (with a monthly dues amount) and users.
3. A dues period is created automatically on the 1st of every month (due on the 10th).
4. A resident claims a payment (“I paid”) and uploads a receipt; the manager approves or rejects it. Only approved payments count.
5. The manager records expenses with a receipt photo and a category; residents see all expenses.
6. Shared one-off costs are split equally between the flats occupied when the cost is created.
7. Resident panel: my debts, my payment history, other flats’ paid / not paid status, expenses.

### Non-functional requirements

- **Privacy:** the backend sends other residents only “paid / not paid”, never amounts.
- **Security:** passwords are hashed with bcrypt; every API request is checked with a JWT and the user’s role.
- **Traceability:** critical actions are saved in an audit log (`islem_gecmisi`).
- **Usability:** works in the browser on a computer and on a phone.

### Scope

| In scope | Out of scope (possible extensions) |
|---|---|
| One site, two roles, dues, payments, expenses, shared costs | Online card payment |
| Receipt uploads (JPG, PNG, WebP, PDF, max 5 MB) | SMS / e-mail reminders (nice-to-have) |
| Automatic monthly dues periods | Several sites in one system (nice-to-have) |
| | PDF / Excel reports, announcements (nice-to-have) |

## 4. Design

### Architecture

```mermaid
flowchart LR
  U[Manager / Resident<br>browser] --> F[Frontend<br>React + Vite]
  F -- REST API, JWT --> B[Backend<br>Node.js + Express]
  B --> D[(MySQL<br>apartman_aidat)]
  B --> S[uploads/<br>receipt files]
  C[node-cron<br>1st of each month] --> B
```

- The **frontend** has a login page and two protected panels (`GorevliPaneli`, `SakinPaneli`). A user is sent only to the panel of their role.
- The **backend** has one route file per resource (`routes/`). Two middleware functions protect the routes: `tokenDogrula` (valid JWT) and `sadeceGorevli` (manager only). `auditKaydet` writes critical actions to the audit log.

### Database

```mermaid
erDiagram
  bloklar ||--o{ daireler : has
  daireler ||--o| kullanicilar : "resident of"
  daireler ||--o{ aidat_odemeleri : pays
  aidat_donemleri ||--o{ aidat_odemeleri : "for period"
  kullanicilar ||--o{ harcamalar : enters
  harcamalar ||--o| ek_giderler : "linked to"
  ek_giderler ||--o{ ek_gider_daireler : "split between"
  ek_giderler ||--o{ ek_gider_odemeleri : "paid by"
  daireler ||--o{ ek_gider_odemeleri : pays
  kullanicilar ||--o{ islem_gecmisi : "logged action"
```

The full schema is in `database/schema.sql` (11 tables). `ek_gelirler` (extra income) is not connected to other tables.

### Main flow: payment claim and approval

1. The resident opens “Borçlarım” (my debts). The backend calculates the remaining debt; the resident does not type the amount.
2. The resident uploads the bank receipt and sends the claim → status `beklemede` (pending). A second claim for the same flat and period is rejected while one is pending.
3. The manager sees all pending claims (dues and shared costs) on one screen and approves or rejects them. Only a pending claim can be approved or rejected.
4. A period counts as paid when the total of approved payments covers the flat’s dues amount.

### API overview

| Route | Used for | Manager only |
|---|---|---|
| `POST /api/login` | Login, returns a JWT | – |
| `/api/bloklar`, `/api/daireler`, `/api/kullanicilar` | Blocks, flats, users | Changes |
| `/api/donemler` | Monthly dues periods | Changes |
| `/api/odemeler` | Dues payment claims, approval, debts, paid / not paid status | Approve, reject, list all |
| `/api/harcamalar` | Expenses and category summary | Changes |
| `/api/ek-giderler`, `/api/ek-gider-odemeleri` | Shared costs and their payments | Create, delete, approve |
| `/api/ek-gelirler` | Extra income | Changes |
| `/api/upload` | Receipt and invoice upload | – |

## 5. Team contributions

*To be completed by 12 January.*

## 6. Testing

*To be completed by 12 January.*

## 7. AI usage

*To be completed by 12 January.*

## 8. Conclusion

*To be completed by 12 January.*
