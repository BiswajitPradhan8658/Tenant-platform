# Users Page - Testing & Setup Guide

## Prerequisites
- Node.js v20+ installed
- PostgreSQL running with SaaS database
- Backend and Frontend dependencies installed

## Database Setup

### Apply Schema Changes
```bash
cd Backend
npx prisma db push
```

**What this does:**
- Creates `user_organizations` table (join table for many-to-many relationships)
- Adds new fields to `users` table: region, language, status, phoneNumber, avatar, bio, deletedAt, recoveryToken, recoveryExpiresAt
- Creates UserStatus enum in PostgreSQL
- Adds indexes on userId, organizationId, status fields

### Verify Schema
```bash
npx prisma studio
```

This opens Prisma Studio to inspect the database structure.

## Backend Testing

### 1. Start Backend Server
```bash
cd Backend
npm run dev  # or: node server.js
```

Expected output:
```
[dotenv] injecting env
Server is running on port 3000
DB Connected
```

### 2. Test Region Endpoint
```bash
curl http://localhost:3000/api/users/settings/regions
```

Expected response:
```json
{
  "success": true,
  "data": [
    { "code": "US", "name": "United States" },
    { "code": "EU", "name": "Europe" },
    ...
  ]
}
```

### 3. Test Language Endpoint
```bash
curl http://localhost:3000/api/users/settings/languages
```

Expected response:
```json
{
  "success": true,
  "data": [
    { "code": "en", "name": "English" },
    { "code": "es", "name": "Spanish" },
    ...
  ]
}
```

### 4. Test Protected Endpoints (Requires Auth Token)

Get auth token first:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password"}'
```

Then use the token in headers:
```bash
curl http://localhost:3000/api/users/my-organizations \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. Test Organization Users Endpoint
```bash
curl "http://localhost:3000/api/users/organization/ORG_UUID" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Expected response:
```json
{
  "success": true,
  "data": [
    {
      "id": "user-uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "region": "US",
      "language": "en",
      "status": "ACTIVE",
      "role": "ADMIN",
      "userOrganizations": [ ... ],
      ...
    }
  ]
}
```

## Frontend Testing

### 1. Start Frontend Server
```bash
cd Frontend
npm run dev
```

Expected: App runs on `http://localhost:5174`

### 2. Navigate to Users Page
1. Go to `http://localhost:5174`
2. Log in with valid credentials
3. Navigate to "Users" or check routing

### 3. Test Preferences Section
1. Look for "Your Preferences" section at top
2. Select different region from dropdown
3. Select different language from dropdown
4. Click "Save Preferences"
5. Expected: Success message appears

### 4. Test Organization Selection
1. Look for "Select Organization" dropdown
2. Dropdown should show all organizations user belongs to
3. Select different organization
4. Users table should update with different users
5. Statistics should update based on selected org

### 5. Test Status Filter
1. Select organization first
2. Look for "Filter by Status" dropdown
3. Select different statuses (ACTIVE, INACTIVE, SUSPENDED, DELETED)
4. Table should filter accordingly
5. User count should match statistics

### 6. Test Add User Modal
1. Click "+ Add User" button (only visible after org selection)
2. Modal should appear with:
   - Email input field
   - Role dropdown (USER, STAFF, ADMIN)
   - Add User and Cancel buttons
3. Enter test email and select role
4. Click "Add User"
5. Expected: Success message and table updates

### 7. Test Role Change Modal
1. Click "Edit Role" button on any user in table
2. Modal should appear with:
   - User email and name displayed
   - Role dropdown showing current role
   - Update Role and Cancel buttons
3. Select new role
4. Click "Update Role"
5. Expected: Role updates in table

### 8. Test Status Change
1. Look at "Status" column (has colored badge)
2. Click dropdown under Status column for any user
3. Select new status (ACTIVE, INACTIVE, SUSPENDED)
4. Expected: Status badge updates immediately

### 9. Test User Deletion
1. Click "Delete" button on any active user
2. Confirmation dialog appears
3. Click confirm
4. Expected: Success message with recovery token
5. User status changes to DELETED in table

### 10. Test User Recovery
1. Filter by status = DELETED
2. Click "Recover" button on deleted user
3. Modal appears asking for recovery token
4. Error if token not provided
5. Paste recovery token from deletion message
6. Click "Recover Account"
7. Expected: User recovers and status becomes ACTIVE

### 11. Test Responsive Design
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Test on mobile sizes:
   - iPhone 375px
   - Tablet 768px
   - Desktop 1024px
4. Verify:
   - No horizontal scrolling
   - Buttons stack properly
   - Modal still usable on mobile

## Common Test Scenarios

### Scenario 1: New User Joins Multiple Organizations
```
1. User registers and creates Org A
2. Admin of Org B adds user to Org B
3. User logs in, goes to Users page
4. Dropdown shows both orgs
5. Can filter users for each org
6. Can have different roles in each org
```

### Scenario 2: User Account Recovery
```
1. Admin deletes user account
2. Recovery token is displayed
3. Admin stores recovery token securely
4. After 25 days, admin decides to recover
5. Filter by DELETED status
6. Click Recover and enter token
7. User account is restored as ACTIVE
```

### Scenario 3: Regional User Management
```
1. Admin needs to manage US-based users only
2. Filters by User.region = "US"
3. Updates region preference for bulk users
4. Can set default language for region
```

### Scenario 4: Multi-Org Role Assignment
```
1. User is ADMIN in Org A
2. User is USER in Org B
3. Select Org A - shows ADMIN role
4. Change role to STAFF - affects only Org A
5. Select Org B - shows USER role (unchanged)
```

## Troubleshooting

### Issue: "Database not in sync"
**Solution:**
```bash
cd Backend
npx prisma db push
```

### Issue: Region/Language dropdowns empty
**Solution:**
1. Check backend is running
2. Open browser DevTools → Network tab
3. Look for /api/users/settings/regions call
4. Verify it returns data

### Issue: "No users found" in empty organization
**Possible causes:**
1. Organization has no users
2. All users filtered to different status
3. Need to add users first

### Issue: Modal won't close
**Solution:**
- Click background/overlay to close
- Check browser console for errors (F12)

### Issue: "User already a member of organization"
**Solution:**
- User is already in that org
- Must remove first, then re-add if needed

## Performance Testing

### Load Testing (Optional)
```bash
# Test with sample users
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "test1000@example.com", ...}'
```

### Monitor Response Times
- Organization users list: Should be <500ms for 100 users
- Statistics: Should be <200ms
- Add/remove user: Should be <1000ms

## Security Checklist

✅ Authentication required for protected endpoints
✅ Authorization checks for organization access
✅ Role-based access control (ADMIN only for modifications)
✅ Recovery tokens are secure (32-byte hex strings)
✅ Soft deletes don't permanently remove data
✅ Audit logs created for all user modifications
✅ Recovery token expires after 30 days

## Browser Compatibility

Tested & supported:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## API Response Examples

### Get Organization Users
```json
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ADMIN",
      "status": "ACTIVE",
      "region": "US",
      "language": "en",
      "userOrganizations": [
        {
          "organizationId": "123e4567-e89b-12d3-a456-426614174000",
          "role": "ADMIN",
          "status": "ACTIVE",
          "isOwner": true,
          "joinedAt": "2025-02-13T10:30:00Z"
        }
      ],
      "createdAt": "2025-01-20T08:15:00Z",
      "updatedAt": "2025-02-13T14:45:00Z"
    }
  ]
}
```

### Get User Statistics
```json
{
  "success": true,
  "data": {
    "total": 25,
    "byStatus": {
      "ACTIVE": 20,
      "INACTIVE": 3,
      "SUSPENDED": 2,
      "DELETED": 0
    },
    "byRole": {
      "ADMIN": 2,
      "STAFF": 5,
      "USER": 18
    },
    "byRegion": {
      "US": 15,
      "EU": 10
    }
  }
}
```

### Delete User Response
```json
{
  "success": true,
  "message": "User account has been deleted. Account can be recovered within 30 days.",
  "recoveryToken": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6"
}
```

## Final Verification Checklist

Before deployment, verify:

- [ ] Database migrations applied successfully
- [ ] Backend server starts without errors
- [ ] All 18 API endpoints return correct responses
- [ ] Frontend loads without console errors
- [ ] Users page displays with all sections
- [ ] Organization dropdown populates
- [ ] Region/language dropdowns show all options
- [ ] Statistics calculate correctly
- [ ] Add user modal works
- [ ] Role change modal works
- [ ] User deletion creates recovery token
- [ ] User recovery works with token
- [ ] Status changes work
- [ ] Responsive design verified
- [ ] Error messages display properly
- [ ] Audit logs record all actions
- [ ] Authorization checks work (non-admins blocked from org endpoints)

## Support

For issues or questions:
1. Check browser console for errors (F12)
2. Check backend logs for API errors
3. Verify database is running and connected
4. Verify all schema migrations are applied
5. Clear browser cache and reload

