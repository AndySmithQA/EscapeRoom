# Fact gate answers (facilitator / GM only)

**Spoilers:** These are the shift-puzzle solutions that unlock each room’s whiteboard. Do not share with players unless you are stuck.

Validation is implemented in `server/src/factGate.ts`. Below lists **typical correct inputs**; the server may accept small numeric tolerance or substring matches as noted.

| Fact ID           | Room              | Canonical answer | Notes |
| ----------------- | ----------------- | ---------------- | ----- |
| `impact_path`     | NOC               | **14.4**         | Minutes of error budget remaining (43.2 − 28.8). Accepts values within ~0.1 of 14.4; optional suffixes like “min” stripped. |
| `use_dependency`  | Server room       | **saturation**   | Also **s**, or any phrase containing “saturation” without “utilization”. |
| `culprit_release` | Dev office        | **v2.4.1**       | Also **2.4.1**, or strings containing **2.4.1** that do not contain **2.4.0**. |
| `alert_discipline`| On-call           | *(see below)*    | Answer accepted if normalized text includes **retry**, **noise**, **duplicate**, or **flap** (e.g. *retries*, *flapping*). |
| `customer_north_star` | Bridge        | **76**           | CSAT after 12-point drop from 88 (integer). |
| `automation_poster` | Reliability lab | **0.8**          | 2× steady burn 0.4/hr. Values within ~0.02 of 0.8; **.8** accepted. |

## After unlock

Players still use **Add to “What we know”** to copy clues to the team board. Rollback remains **`rollback v2.4.0`** after **`culprit_release`** is on the board.
