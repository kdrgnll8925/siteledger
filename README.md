# SiteLedger – Apartment Dues and Expense Tracking

SiteLedger is a web application for a single apartment site. The **site manager** records monthly dues, payments and expenses. **Residents** see their own debts, pay by bank transfer and upload the receipt, and can see where the money is spent.

- Residents only see whether a neighbour has paid, never how much (privacy rule enforced in the backend).
- Every expense can have a photo of its receipt, visible to all residents.
- A resident presses “I paid” and uploads the bank receipt; the manager approves or rejects it.
- Shared one-off costs are split between the flats that are occupied at that time.

The user interface is in Turkish (“Site Yönetimi”).

**Course:** Modern Approaches to Software Development · **Group:** 11

| Member | Student ID |
|---|---|
| Abdülkadir Gönüllü | 220254065 |
| Yusuf Yemez | 220254078 |

![Manager panel: pending payment requests](docs/screenshot.png)

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios |
| Backend | Node.js, Express 5, JWT, bcrypt, Multer, node-cron |
| Database | MySQL 8 |

## Requirements

- [Node.js](https://nodejs.org/) **20.19 or newer** (22 LTS recommended)
- [MySQL Server 8](https://dev.mysql.com/downloads/mysql/) (MySQL Workbench is optional)
- Git

## Installation and running

### 1. Download the project

```bash
git clone https://github.com/kdrgnll8925/siteledger.git
cd siteledger
```

### 2. Create the database

This creates the `apartman_aidat` database with its tables and adds sample data.
**Warning:** if a database called `apartman_aidat` already exists, it is deleted.

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

If the `mysql` command is not found, open MySQL Workbench instead: **File → Open SQL Script**, open `database/schema.sql`, press the ⚡ (Execute) button, then do the same for `database/seed.sql`.

### 3. Start the backend

```bash
cd backend
npm install
```

Copy `.env.example` to a new file called `.env`:

```bash
copy .env.example .env      # Windows
cp .env.example .env        # macOS / Linux
```

Open `.env` and write your MySQL password in `DB_PASSWORD` (and your MySQL user in `DB_USER` if it is not `root`). Then start the server:

```bash
npm start
```

You should see `Sunucu http://localhost:5000 adresinde çalışıyor`. Keep this terminal open.

### 4. Start the frontend

Open a **second** terminal in the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### 5. Log in with a sample account

All sample accounts use the password **`test123`**.

| Username | Role | Flat |
|---|---|---|
| `gorevli1` | Site manager | – |
| `ali` | Resident | A-1 |
| `ayse` | Resident | A-2 |
| `mehmet` | Resident | B-1 |

### Using it on a phone (optional)

Connect the phone to the same Wi-Fi network as the computer. `npm run dev` prints a `Network:` address such as `http://192.168.1.20:5173`; open that address on the phone.

## Project structure

```
backend/      Express REST API (server.js, routes/, middleware/, cron/)
frontend/     React app (src/pages, src/components, src/api)
database/     schema.sql (tables) and seed.sql (sample data)
docs/         screenshots
presentations/ presentation slides
Report.md     project report
```
