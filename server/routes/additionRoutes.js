// ─────────────────────────────────────────────
// ROUTES — paste these into your router files
// ─────────────────────────────────────────────

// ── 1. In your user routes file (user.js) ────
// Step a) add getAllUsers to the import:
import { RegisterUser, LogIn, getMe, updateProfile, getAllUsers } from '../controllers/User.js';

// Step b) add the route:
router.get('/all', protect, getAllUsers);
// → GET /api/users/all


// ── 2. In your teams routes file (teams.js) ──
// Step a) add addMemberToTeam to the import:
import { createTeam, getMyTeams, getTeamById, updateTeam, deleteTeam, removeMember, changeMemberRole, addMemberToTeam } from '../controllers/Team.js';

// Step b) add the route (put it with the other /:id/members routes):
router.post('/:id/members', protect, addMemberToTeam);
// → POST /api/teams/:id/members  body: { userId }