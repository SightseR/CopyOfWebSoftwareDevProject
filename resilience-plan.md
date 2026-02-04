# WebCodex Resilience Plan

This plan describes how WebCodex detects, mitigates, and recovers from common system failures.

---

## 1. Failure: Database Crash

### Detection
How will we know the database is down?
- [x] `/ready` endpoint returns “Database unreachable”
- [x] Backend logs show connection errors

### Immediate Impact
- [x] API endpoints fail
- [x] Users cannot log in or update data

### Mitigation
- [x] Docker restart policy (`restart: always`)
- [x] Backend `/health` stays alive

### Recovery
- [x] Docker restarts DB automatically
- [x] Restore data with `pg_dump` and `psql`

---

## 2. Failure: Backend Crash

### Detection
- [x] `/health` endpoint stops responding
- [x] Logs show “💥 Simulating crash...”

### Immediate Impact
- [x] API unavailable
- [x] Frontend shows error messages

### Mitigation
- [x] Docker auto-restart policy
- [x] `/crash` endpoint for testing

### Recovery
- [x] Backend container restarts automatically
- [x] Verify with `/health` or `/ready`

---

## 3. Failure: Frontend Crash

### Detection
- [x] Browser shows “Site unavailable”
- [x] `docker ps` shows missing container

### Immediate Impact
- [x] UI unavailable (backend still runs)

### Mitigation
- [x] Docker restart policy

### Recovery
- [x] Auto-restart or run `docker compose up -d frontend`

---

## 4. Failure: VM / Server Crash

### Detection
- [x] SSH or ping fails
- [x] Host unreachable

### Immediate Impact
- [x] All containers go down

### Mitigation
- [x] Docker auto-start on boot
- [x] Containers use `restart: always`

### Recovery
- [x] Reboot server
- [x] Containers auto-recover (`docker ps`)

---

## 5. Failure: Data Loss

### Detection
- [x] Missing or corrupted records
- [x] Logs show query errors

### Immediate Impact
- [x] Users lose stored data

### Mitigation
- [x] Scheduled backups via `backup.sh` (every 12h)
- [x] Backups stored in `/home/kasun/db_backups`

### Recovery
- [x] Restore using latest dump file
- [x] Verify data integrity and `/ready` status

---

✅ **Last Updated:** 2025-10-29
📦 **Repository:** `course-project-webcodex`
