const express = require('express');
const friendController = require('../controllers/friendController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/friends/requests', auth, friendController.sendRequest);
router.get('/friends/requests', auth, friendController.listPendingRequests);
router.post('/friends/requests/:id/accept', auth, friendController.acceptRequest);
router.post('/friends/requests/:id/reject', auth, friendController.rejectRequest);
router.get('/friends', auth, friendController.listFriends);
router.delete('/friends/:userId', auth, friendController.removeFriend);

module.exports = router;
