# Users Page - Quick Start & Verification Guide

## Current Status ✅

Both frontend and backend have been successfully updated with complete multi-organization user management features.

**Backend:** Running on `http://localhost:3000`
**Frontend:** Running on `http://localhost:5175`

## What You Should See on the Users Page

Navigate to: `http://localhost:5175/users`

### 1. Page Header
```
User Management
Manage users, roles, and organization memberships
```

### 2. Your Preferences Section
A card at the top showing:
- **Region Dropdown** with options:
  - US (United States)
  - EU (Europe)
  - ASIA (Asia Pacific)
  - LATAM (Latin America)
  - AFRICA (Africa)
  - MIDDLE_EAST (Middle East)
  
- **Language Dropdown** with options:
  - en (English)
  - es (Spanish)
  - fr (French)
  - de (German)
  - it (Italian)
  - pt (Portuguese)
  - ja (Japanese)
  - zh (Chinese)
  - ru (Russian)
  - ar (Arabic)

- **Save Preferences Button** (primary blue button)

### 3. Controls Section
Three controls in a row:
1. **Select Organization Dropdown**
   - Shows all organizations you belong to
   - Format: "Organization Name (Your Role)"
   - Example: "Acme Corp (ADMIN)"

2. **Filter by Status Dropdown**
   - ALL
   - ACTIVE
   - INACTIVE
   - SUSPENDED
   - DELETED (Recoverable)

3. **+ Add User Button** (green)
   - Only appears after selecting an organization

### 4. Statistics Cards
After selecting an organization, you'll see stat cards:
- **Total Users** - Count of all users in the organization
- **ACTIVE** - Count of active users
- **INACTIVE** - Count of inactive users
- **SUSPENDED** - Count of suspended users
- **DELETED** - Count of deleted/recoverable users

### 5. User Management Table
Shows:
| Email | Name | Role | Status | Organizations | Region | Language | Actions |
|-------|------|------|--------|---------------|-|----------|---------|

**Actions Column includes:**
- **Edit Role** button (blue) - Opens modal to change user role
- **Status Dropdown** - Quick change status (Active/Inactive/Suspended)
- **Delete** button (orange) - Soft-deletes user
- **Recover** button (cyan) - For deleted users only
- **Remove** button (red) - Removes user from organization

## Features to Test

### 1. Save Regional Preferences
```
1. Select a region from dropdown
2. Select a language from dropdown
3. Click "Save Preferences"
4. Success message should appear
```

### 2. Select Organization & Load Users
```
1. Click "Select Organization" dropdown
2. Choose an organization
3. Table should populate with users
4. Statistics should update
```

### 3. Filter Users by Status
```
1. Select an organization
2. Click "Filter by Status" dropdown
3. Select different status
4. Table should filter immediately
```

### 4. Add User to Organization
```
1. Select organization
2. Click "+ Add User" button
3. Modal opens with:
   - Email input field
   - Role dropdown (USER, STAFF, ADMIN)
   - Add User button
4. Enter email and select role
5. Click "Add User"
6. Success message appears
7. User appears in table
```

### 5. Change User Role
```
1. Click "Edit Role" on any user
2. Modal opens showing user info
3. Select new role from dropdown
4. Click "Update Role"
5. Role updates in table
```

### 6. Change User Status
```
1. Click status dropdown in user row
2. Select new status
3. Status badge updates immediately
```

### 7. Delete User (Soft Delete)
```
1. Click "Delete" button
2. Confirmation dialog appears
3. Confirm deletion
4. User status changes to DELETED
5. Success message shows recovery token
```

### 8. Recover Deleted User
```
1. Filter by status = DELETED
2. Click "Recover" button on deleted user
3. Modal opens asking for recovery token
4. Paste the recovery token from deletion message
5. Click "Recover Account"
6. User status changes to ACTIVE
```

### 9. Remove User from Organization
```
1. Click "Remove" button
2. Confirmation dialog appears
3. User removed from organization list
```

## API Endpoints Created

### Public (No Auth)
```
GET /api/users/settings/regions
GET /api/users/settings/languages
```

### Protected (Auth Required)
```
GET /api/users/my-organizations
GET /api/users/:userId/organizations
PUT /api/users/preferences
DELETE /api/users/:userId
POST /api/users/:userId/recover
```

### Admin Only
```
GET /api/users/organization/:organizationId
GET /api/users/organization/:organizationId/stats
POST /api/users/:userId/organizations/:organizationId
DELETE /api/users/:userId/organizations/:organizationId
PUT /api/users/:userId/organizations/:organizationId/role
PUT /api/users/:userId/status
```

## Database Changes

### New Table: UserOrganization
- Enables users to belong to multiple organizations
- Stores per-organization role and status
- Links users to organizations with metadata

### User Model Enhancements
- Added 8 new fields: region, language, status, phoneNumber, avatar, bio, deletedAt, recoveryToken
- New relations: userOrganizations, auditLogs
- UserStatus enum with 4 values: ACTIVE, INACTIVE, DELETED, SUSPENDED

### AuditLog Model Update
- Added relation to User model for tracking who performed actions

## Troubleshooting

### Dropdowns are empty
**Solution:**
1. Check browser console (F12)
2. Verify backend is running: `http://localhost:3000`
3. Check Network tab to see if API calls are working
4. Verify apiClient imports in userManagementService.js

### "No users found" message appears
**Causes:**
1. Organization has no users assigned yet
2. All users are filtered to a different status
3. Use "+ Add User" to add users

### Modal won't close
**Solution:**
- Click the × button or click outside the modal
- Check browser console for errors

### API errors in console
**Solution:**
1. Verify token is being sent in Authorization header
2. Check backend logs for detailed error messages
3. Verify user has ADMIN role for admin endpoints

## Verification Checklist

- [ ] Backend running on port 3000
- [ ] Frontend running on port 5175
- [ ] Users page loads without errors
- [ ] Preferences section visible with dropdowns
- [ ] Organization dropdown shows at least one org
- [ ] Status filter dropdown works
- [ ] Add User button appears after org selection
- [ ] User table displays with correct columns
- [ ] Statistics cards appear
- [ ] Add User modal works
- [ ] Edit Role modal works
- [ ] Status dropdown works
- [ ] Delete button shows confirmation
- [ ] Recover button appears for deleted users
- [ ] Remove button works
- [ ] Success/error messages appear

## Command Reference

```bash
# Start Backend
cd Backend
node server.js

# Start Frontend
cd Frontend
npm run dev

# Test Public API (no auth needed)
curl http://localhost:3000/api/users/settings/regions
curl http://localhost:3000/api/users/settings/languages

# Access Users Page
http://localhost:5175/users
```

## Support Quick Tips

1. **Clear Cache** - Press Ctrl+Shift+Delete in browser
2. **Reload Page** - Ctrl+R or Cmd+R
3. **Developer Tools** - F12 to open console
4. **Network Tab** - Check API requests and responses
5. **Disable Cache** - DevTools → Network → Disable cache (while open)

---

**Status:** ✅ Complete and Ready for Testing
**Last Updated:** February 18, 2026
