# Digital NeoBank - Premium Modern Banking System

Digital NeoBank is a full-stack, enterprise-grade banking platform featuring a modern client dashboard, comprehensive administrative panel, and a robust security command center.

## 🚀 Technologies
- **Backend:** Django 6.0, Django REST Framework, SimpleJWT
- **Frontend:** Next.js 15, React, Tailwind CSS, Recharts, Lucide Icons
- **Database:** SQLite (ready for PostgreSQL)
- **Security:** Automated Fraud Detection, Audit Logging, Role-Based Access Control (RBAC)

## ✨ Key Features
- **Smart Analytics:** Spending breakdown, Financial Health Score, and predictive spending logic.
- **Advanced Fraud Detection:** Real-time transaction monitoring with scoring based on amount, frequency, and time.
- **Modern Banking Ops:** Account management, card freezing, atomic transfers, and loan processing.
- **Multi-Role System:**
  - **Client:** Dashboard, transfers, cards, savings goals.
  - **Employee:** KYC verification, loan approvals.
  - **Security:** Fraud monitoring, system audit logs.
  - **Admin:** Full system management.

---

## 🛠️ Setup Instructions

### 1. Backend Setup
```bash
cd backend
pip install -r requirements.txt  # Or manual install of: django djangorestframework djangorestframework-simplejwt django-cors-headers drf-spectacular django-filter Pillow requests
python manage.py migrate
python manage.py seed_db  # IMPORTANT: Creates all demo data
python manage.py runserver
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Test Credentials
Use the following accounts to explore different roles (Password for all: `client123` / `admin123` etc.):

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `admin123` |
| **Security Officer** | `security` | `security123` |
| **Bank Employee** | `employee` | `employee123` |
| **Client** | `john` | `client123` |
| **Client** | `alice` | `client123` |

---

## 📡 API Endpoints
- **Auth:** `/api/token/`, `/api/token/refresh/`
- **Users:** `/api/users/profile/`, `/api/users/kyc/`
- **Banking:** `/api/banking/accounts/`, `/api/banking/cards/`, `/api/banking/savings/`
- **Operations:** `/api/operations/transfers/`, `/api/operations/transactions/`, `/api/operations/loans/`
- **Security:** `/api/security/fraud/`, `/api/security/audit/`, `/api/security/analytics/dashboard_summary/`
- **Documentation:** `/api/docs/` (Swagger)

---

## 🧠 Smart Features
- **Financial Health Score:** Calculated based on balance/spending ratios (visible on Client Dashboard).
- **Fraud Rules:**
  - Amounts > $5,000 flagged as High Risk.
  - Transactions between 00:00 and 05:00 flagged as Suspicious.
  - High-frequency transactions (>3 in 5 mins) trigger Critical Alerts.
