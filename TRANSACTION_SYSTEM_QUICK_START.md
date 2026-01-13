# Financial Transaction System - Quick Start Guide

## For Admins

### Viewing All Transactions
1. Navigate to Admin > Finances
2. Use the tabs to filter by type:
   - **Applications**: New service requests
   - **Payouts**: Already disbursed funds
   - **Cancellations**: Cancelled requests
   - **Rejections**: Rejected applications

### Processing Applications

**To Approve & Disburse:**
1. Go to Finances > Applications tab
2. Find pending application
3. Click green checkmark (✓)
4. A modal will appear asking for:
   - **Receipt Photo URL**: Link to your bank/payment receipt
   - **Transaction Code**: The unique code from the payment (e.g., bank reference number)
   - **Notes**: Any additional details (optional)
5. Click "Mark as Paid Out"
6. Transaction now appears in "Payouts" tab
7. Client receives notification (if email integration enabled)

**To Reject:**
1. Go to Finances > Applications tab
2. Find pending application
3. Click red X (✗)
4. Enter rejection reason in prompt
5. Click confirm
6. Transaction moves to "Rejections" tab
7. Client is notified of rejection

### Managing User Accounts

**Quick View of User Finances:**
1. Go to Admin > Users
2. Look at "Transactions" column
3. Shows: Total transactions, pending (yellow), paid out (green)
4. Click "View" button to see detailed transaction history

**To View User's Complete Transaction History:**
1. Go to Admin > Users
2. Find user and click "View" button
3. Scroll to "Financial Transactions" section
4. See all transactions grouped by type
5. View details of each transaction and its status

## For Clients

### Submitting a Loan Repayment

1. Go to My Finances > Loans
2. Find the loan you're repaying
3. Click "Submit Repayment"
4. Provide:
   - **Repayment Amount**: How much you're paying
   - **Receipt Photo**: Take or upload photo of your payment receipt
   - **Transaction Code**: The unique code from your payment
   - **Notes**: Any additional information
5. Click "Submit"
6. Status changes to "Submitted"
7. Wait for admin confirmation

### Checking Payout Status

1. Go to My Finances > Accounts
2. See list of applications and their status:
   - **Pending**: Waiting for admin approval
   - **Paid Out**: Successfully disbursed (receipt verified)
   - **Rejected**: Application was declined
3. Click on any transaction to see details
4. For paid out transactions, see the transaction code confirming disbursal

### Viewing Repayment Confirmations

1. Go to My Finances > Loans
2. Look at loan repayment history
3. When admin confirms, status changes to "Confirmed"
4. See confirmation details and admin notes

## Dashboard Summary

**Admins can see:**
- Total number of transactions
- How many are pending (awaiting action)
- How many have been paid out
- Total amount paid out
- Total pending amount awaiting disbursal

**Clients can see:**
- Status of their applications (pending/paid/rejected)
- Status of their loan repayments (submitted/confirmed)
- Transaction codes for verification

## Common Actions

### Admin Marking Payment as Complete
1. Disburse funds through bank
2. Get payment receipt and transaction ID
3. Go to Finances > Applications
4. Click checkmark on application
5. Paste receipt URL and transaction code
6. Click "Mark as Paid Out"
7. ✓ Done! Payout is recorded and client can see it

### Client Confirming Loan Repayment
1. Make loan repayment through bank
2. Keep receipt and note transaction ID
3. Go to Loans
4. Click "Submit Repayment"
5. Upload receipt, paste transaction code
6. Click "Submit"
7. Wait for admin to confirm receipt

## Status Meanings

### For Applications
- **Pending**: Application submitted, waiting for admin to process
- **Paid Out**: Admin has confirmed payment with receipt and code
- **Rejected**: Application was declined

### For Loan Repayments
- **Submitted**: Client has submitted repayment, awaiting admin confirmation
- **Confirmed**: Admin has verified repayment receipt

## Receipt and Codes

### Why We Need Them
- **Receipt Photos**: Proof that payment was actually made
- **Transaction Codes**: Unique identifier to prevent duplicate processing and enable auditing

### Examples
- Bank transfer receipt: Contains transaction reference number
- Payment gateway receipt: Contains transaction ID
- Check payment: Check number and bank reference
- Wire transfer: SWIFT reference number

### Security
All receipts and codes are stored in the system to create an audit trail. Only admins and the relevant user can see their own transaction receipts.

## Troubleshooting

**Can't see my transactions?**
- Refresh the page (Ctrl+R)
- Check if you're logged in to correct account
- Contact admin if still not visible

**Payout is still pending?**
- Admin may be reviewing it
- Check email for any rejection notifications
- Contact admin directly for status

**Receipt won't upload?**
- Must be valid image URL or file path
- Check file size isn't too large
- Try different image format if needed

**Transaction code rejected?**
- Verify the code is correct (copy from receipt)
- Ensure no extra spaces
- Contact admin if code format is incorrect

## Support

For questions about the transaction system:
1. Check your transaction details page
2. Look at timestamps and status changes
3. Review admin notes if any
4. Contact your account admin directly
