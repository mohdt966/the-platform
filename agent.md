# Agent Context: Hospital Patient Coordination and Handover Platform

## 1. Project Overview
An internally hosted web application designed to improve patient overview, clinical communication, task coordination, and handover quality within a hospital department. It functions as a lightweight organizational layer to support daily clinical workflows, ward rounds, shift handovers, and discharge preparation.

## 2. Core Design Principles
- **Simplicity:** Focus on essential clinical coordination workflow.
- **Speed:** Quick to add, edit, review, and print.
- **Information Density:** Display 30-50 active patients clearly without visual clutter.
- **Printability:** Core feature. Must generate a clean A4 handover sheet with two patient columns.
- **Collaboration:** Shared real-time overview for all users.
- **Clinical Practicality:** Reflect real hospital workflows (active patients, discharge decisions, tasks, responsibility).

## 3. Application Structure
The application consists of two main pages:
1. **Dashboard:** Main workspace (morning handover, ward rounds, daily planning). 2-column layout (digital & print). Compact cards with core data, rich-text field (summary, plan, tasks), and status indicators (e.g., ⚠, ↺, ✓, 📞, 🏥).
2. **Entlassungen / Nachlauf:** Manages discharged patients with pending tasks (e.g., pending letters, labs, imaging). Compact table layout, expandable to show original patient card.

## 4. Key Workflows
- **Discharge Option 1 (Remove):** Patient removed completely (no remaining tasks).
- **Discharge Option 2 (Entlassungen):** Patient moved to Entlassungen. Requires responsible user and remaining task/note.
- **Printing:** Dedicated print view (`/print`), A4 portrait, 2 columns, compact cards, black-and-white compatible, no UI clutter.
- **Completion:** Entlassungen tasks completed -> Patient moved to archive.

## 5. Technology Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Tiptap rich-text editor.
- **Backend/DB:** Supabase, PostgreSQL (Supabase Auth).
- **Hosting:** Internal hospital server (Docker if needed).

## 6. Database Schema Overview
- `users`: id, name, role, created_at
- `patients`: id, name, birth_date, room, responsible_user_id, status, rich_text_html, rich_text_json, created_at, updated_at
- `follow_up`: id, patient_id, responsible_user_id, remaining_tasks_text, completed, created_at, completed_at
- `audit_log`: id, user_id, action, patient_id, created_at

## 7. User Roles
- **Standard User:** Add/view/edit patients, add/view follow-up. Cannot remove patients completely, change responsible users after assignment, or manage users.
- **Administrator:** Full access, including removing patients, changing responsibilities, managing users, restoring archived patients, system settings.

## 8. Success Criteria
Improves handover quality, reduces forgotten tasks, provides clear overview, makes follow-up reliable, prints cleanly on A4, faster than current paper/Excel workflows.
