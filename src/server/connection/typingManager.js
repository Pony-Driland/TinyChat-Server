import db from './sql';
import {
  accountNotDetected,
  canSpeakInRoom,
  noDataInfo,
  roomUsers,
  sendIncompleteDataInfo,
  userSession,
  userTypingIsRateLimited,
} from './values';

/** @typedef {import('tiny-server-essentials/proxy/client/onConnection').EmitTo} EmitTo */

/**
 * "User is typing" notifications of a room.
 *
 * The notification is intentionally stateless: nothing is stored, nothing is
 * remembered. The client sends `typing` while the reader types and the server
 * simply forwards it to the rest of the room, so a client that stops sending
 * (or disconnects) can never leave a stuck "is typing" badge behind.
 *
 * Only the accounts allowed to talk in the room may broadcast it, which keeps
 * read-only guests from using the room as a presence channel.
 *
 * @param {import('socket.io-client').Socket} socket
 * @param {EmitTo} socketTo
 */
export default function typingManager(socket, socketTo) {
  socket.on('typing', async (data, fn) => {
    if (noDataInfo(data, fn)) return;
    const { roomId } = data;
    // Validate values
    if (typeof roomId !== 'string') return sendIncompleteDataInfo(fn);

    // Get user
    const userId = userSession.getUserId(socket);
    if (!userId) return accountNotDetected(fn);

    // A typing notification is cosmetic: when the budget is over the event is
    // dropped silently instead of answering with an error.
    if (userTypingIsRateLimited(socket, () => undefined)) return fn({ success: false });

    // Check if the room exists
    const rooms = db.getTable('rooms');
    const room = await rooms.get(roomId);
    if (!room) return fn({ error: true, msg: 'Room not found.', code: 1 });

    // Check if the user is in the room
    const rUsers = roomUsers.get(roomId);
    if (!rUsers || !rUsers.get(userId))
      return fn({ error: true, code: 2, msg: 'You are not in this room.' });

    // Only the accounts allowed to write may announce that they are writing.
    if (!(await canSpeakInRoom(roomId, userId, room)))
      return fn({
        error: true,
        msg: 'You are in read-only mode. Wait for the room owner to allow you to send messages.',
        code: 3,
      });

    // The notification is fire and forget: the sender is not waiting for an
    // answer, so the acknowledgment is sent before the broadcast.
    fn({ success: true });

    socketTo(roomId, 'user-typing', {
      roomId,
      userId,
      nickname: userSession.getNickname(socket),
      date: Date.now(),
    });
  });
}
