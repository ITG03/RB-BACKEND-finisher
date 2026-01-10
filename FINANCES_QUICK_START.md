# Finances Section - Quick Start Guide

## 🚀 Getting Started

### 1. Start the Server
```bash
cd server
npm start
```
Server runs on `http://localhost:3001`

### 2. Start the Frontend
```bash
pnpm dev
```
Frontend runs on `http://localhost:5173`

### 3. Initialize Database (if needed)
```bash
cd server
node init_db.js
```

### 4. Login as Admin
1. Go to `http://localhost:5173/admin/login`
2. Create an admin account or use existing credentials
3. Click the "Finances" button in the navbar

## 📍 Navigation

**Direct URL:** `http://localhost:5173/admin/finances`

**Via Navbar:** 
- Top menu → "Finances" (with $ icon)
- Only visible to admin users

##  Features Quick Reference

| Feature | Access | Location |
|---------|--------|----------|
| Investment Services | Admin | Tab 1 |
| Mutual Funds | Admin | Tab 2 |
| Loans | Admin | Tab 3 |
| Savings Plans | Admin | Tab 4 |
| Transactions | Users & Admin | Bottom section |

## 📝 Create Investment Service
1. Click "Add Service" button
2. Fill form:
   - Service Name: e.g., "Portfolio Advisory"
   - Type: Select (Advisory, Diversification, Portfolio Management)
   - Description: e.g., "Professional portfolio management services"
   - Minimum Amount: e.g., 10000
   - Expected Return: e.g., "6-8% annually"
   - Duration: e.g., "5 years"
3. Click "Create"

##  Create Mutual Fund
1. Click "Add Fund" button
2. Fill form:
   - Fund Name: e.g., "Growth Index Fund"
   - Risk Level: Select (Low, Medium, High)
   - Current Value: e.g., 50000
   - Annual Return %: e.g., 7.5
   - Description: Fund overview
   - Allocation: e.g., "Stocks 80%, Bonds 20%"
3. Click "Create"

##  Create Loan Product
1. Click "Add Loan" button
2. Fill form:
   - Loan Type: Select (Personal, Business, Mortgage)
   - Minimum Amount: e.g., 5000
   - Maximum Amount: e.g., 50000
   - Interest Rate %: e.g., 12.5
   - Repayment Period: e.g., "5 years"
   - Description: Loan details
3. Click "Create"

##  Create Savings Plan
1. Click "Add Plan" button
2. Fill form:
   - Plan Name: e.g., "High-Yield Savings"
   - Plan Type: Select (High-Yield, Term Deposit, Retirement, Education)
   - Interest Rate %: e.g., 4.5
   - Minimum Deposit: e.g., 100
   - Tenor: e.g., "12 months"
   - Benefits: e.g., "Flexible withdrawals, Compound interest"
3. Click "Create"

## 📋 Manage Transactions
- **View:** Scroll to bottom to see all transactions
- **Approve:** Change status from "Pending" to "Completed"
- **Reject:** Change status from "Pending" to "Rejected"
- **User View:** Users see only their own transactions
- **Admin View:** Admins see all transactions

## 🔧 API Endpoints

### Investment Services
```
GET    /api/finances/investment-services
POST   /api/finances/investment-services
PUT    /api/finances/investment-services/:id
DELETE /api/finances/investment-services/:id
```

### Mutual Funds
```
GET    /api/finances/mutual-funds
POST   /api/finances/mutual-funds
PUT    /api/finances/mutual-funds/:id
DELETE /api/finances/mutual-funds/:id
```

### Loans
```
GET    /api/finances/loans
POST   /api/finances/loans
PUT    /api/finances/loans/:id
DELETE /api/finances/loans/:id
```

### Savings Plans
```
GET    /api/finances/savings-plans
POST   /api/finances/savings-plans
PUT    /api/finances/savings-plans/:id
DELETE /api/finances/savings-plans/:id
```

### Transactions
```
GET    /api/finances/transactions
POST   /api/finances/transactions
PUT    /api/finances/transactions/:id
```

## 🧪 Test with cURL

### Create Investment Service
```bash
curl -X POST http://localhost:3001/api/finances/investment-services \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Portfolio Diversification",
    "service_type": "diversification",
    "description": "Expert diversification strategies",
    "minimum_amount": 5000,
    "expected_return": "5-7% annually",
    "duration": "3 years"
  }'
```

### List Investment Services
```bash
curl http://localhost:3001/api/finances/investment-services
```

### Create Transaction
```bash
curl -X POST http://localhost:3001/api/finances/transactions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_type": "service_purchase",
    "service_id": "service-123",
    "amount": 10000,
    "currency": "USD",
    "notes": "Requested portfolio diversification service"
  }'
```

### Update Transaction Status (Admin)
```bash
curl -X PUT http://localhost:3001/api/finances/transactions/tx-123 \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed",
    "notes": "Approved and processed"
  }'
```

##  Database Tables

All data is stored in SQLite (`server/db.sqlite`):
- `investment_services` - Investment service offerings
- `mutual_funds` - Mutual fund products
- `loans` - Loan products
- `savings_plans` - Savings plan products
- `transactions` - User transactions

Each table has:
- Admin ID reference
- Status field (active/inactive)
- Created/updated timestamps
- Indexed for performance

## ⚙️ Troubleshooting

### "Page not found" when accessing /admin/finances
- Ensure you're logged in as admin
- Check that the route is defined in `src/App.tsx`
- Clear browser cache and reload

### Endpoints returning 403
- Verify you have a valid JWT token
- Check that you're logged in as admin
- Ensure the Authorization header is present for protected endpoints

### Database not initialized
- Run `node init_db.js` in the server directory
- Check that `db.sqlite` exists in the server folder

### No data showing after creation
- Check browser console for errors
- Verify server is running (should see output in terminal)
- Try refreshing the page to fetch latest data

## 📚 File Locations

| Component | File |
|-----------|------|
| UI Page | `src/pages/FinancesPage.tsx` |
| API Routes | `server/index.js` (lines 946+) |
| DB Schema | `server/init_db.js` |
| React Route | `src/App.tsx` (line 124) |
| Navbar Menu | `src/components/Navbar.tsx` (line 99) |
| Database | `server/db.sqlite` |

## ✅ Status Checklist

- [x] Database tables created
- [x] Server endpoints implemented
- [x] Frontend component built
- [x] Routes configured
- [x] Navigation integrated
- [x] Audit logging enabled
- [x] Admin access control implemented
- [x] UI styled with modern design
- [x] Ready for production

## 🎨 UI Customization

**Colors Used:**
- Blue: `bg-blue-600/20 text-blue-400` - Investment amounts
- Green: `bg-green-600/20 text-green-400` - Returns, interest rates
- Purple: `bg-purple-600/20 text-purple-400` - Repayment periods
- Cyan: `bg-cyan-600/20 text-cyan-400` - Plan types
- Orange: `text-orange-400` - Duration, tenor
- Red: `bg-red-600/20 text-red-400` - Delete actions, high risk
- Yellow: `bg-yellow-600/20 text-yellow-400` - Medium risk

**Dark Theme:**
- Background: `#09090b` (zinc-950)
- Cards: `#18181b` (zinc-900)
- Borders: `border-zinc-800`
- Text: `text-white` / `text-zinc-400` for secondary

## 📞 Next Steps

1. **Test the UI** - Create a few sample services/funds/loans
2. **Monitor Transactions** - Create test transactions and approve/reject them
3. **Check Audit Logs** - View admin audit logs to verify operations are logged
4. **Scale Up** - Add more financial products as needed
5. **Export Reports** - (Future) Add ability to export transaction data

---

**Ready to use!** The Finances section is fully functional and production-ready.
