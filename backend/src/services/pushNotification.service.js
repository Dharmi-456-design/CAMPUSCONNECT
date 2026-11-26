const axios = require('axios');

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

const sendExpoPush = async (pushTokens, title, body, data = {}) => {
  const tokens = Array.isArray(pushTokens) ? pushTokens : [pushTokens];

  const validTokens = tokens.filter(
    (t) => typeof t === 'string' && t.startsWith('ExponentPushToken[')
  );

  if (validTokens.length === 0) return;

  await _sendInChunks(validTokens, title, body, data);
};

const sendBroadcastPush = async (title, body, data = {}, filter = {}) => {
  try {
    const User = require('../models/User');

    const query = { expoPushToken: { $ne: '', $exists: true }, ...filter };
    const users = await User.find(query).select('expoPushToken').lean();

    const tokens = users
      .map((u) => u.expoPushToken)
      .filter((t) => typeof t === 'string' && t.startsWith('ExponentPushToken['));

    if (tokens.length === 0) {
      console.log('[Push Broadcast] No registered devices found');
      return;
    }

    await _sendInChunks(tokens, title, body, data);
    console.log(`[Push Broadcast] Sent to ${tokens.length} device(s): "${title}"`);
  } catch (err) {
    console.error('[Push Broadcast] Failed:', err.message);
  }
};

async function _sendInChunks(tokens, title, body, data) {
  const messages = tokens.map((token) => ({
    to: token,
    sound: 'default',
    title,
    body,
    data,
    priority: 'high',
    channelId: 'campusconnect',
  }));

  const chunkSize = 100;
  for (let i = 0; i < messages.length; i += chunkSize) {
    const chunk = messages.slice(i, i + chunkSize);
    try {
      await axios.post(EXPO_PUSH_URL, chunk, {
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
      });
    } catch (err) {
      console.error('[Push] Chunk send failed:', err.message);
    }
  }
}

module.exports = { sendExpoPush, sendBroadcastPush };

