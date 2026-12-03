function createContactHandler({ db, notify, allow }) {
  return async (req, res) => {
    const { name, email, message } = req.body || {};
    if (![name, email, message].every(value => typeof value === 'string' && value.trim()) || name.length > 120 || email.length > 254 || message.length > 10000 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: 'Enter your name, a valid email address, and your message.' });
    if (allow) {
      const decision = allow(req);
      if (decision?.ok === false) {
        res.setHeader('Retry-After', String(decision.retryAfter || 60));
        return res.status(429).json({ message: 'Too many messages from this connection. Please wait a little while, or email seniashetu@gmail.com directly.' });
      }
    }
    let stored = false;
    try {
      const [result] = await db.query('INSERT INTO messages (name, email, message) VALUES (?, ?, ?)', [name.trim(), email.trim(), message.trim()]);
      stored = Boolean(result.insertId);
    } catch (err) { console.error('Contact storage unavailable:', err.code); }
    let emailed = false;
    if (stored) {
      // Serverless runtimes may freeze work scheduled after the response is sent.
      try { emailed = Boolean(await notify(name, email, message)); }
      catch (err) { console.error('Contact email unavailable:', err.code || 'MAIL_ERROR'); }
      return res.status(201).json({ message: emailed ? 'Your message was saved and an email notification was sent.' : 'Your message was saved in my inbox.', delivery: { stored: true, emailed } });
    }
    try {
      if (await notify(name, email, message)) return res.status(201).json({ message: 'Your message has been emailed.', delivery: { stored: false, emailed: true } });
    } catch (err) { console.error('Contact delivery unavailable:', err.code || 'MAIL_ERROR'); }
    return res.status(503).json({ message: 'Your message could not be delivered. Please email seniashetu@gmail.com directly.' });
  };
}
module.exports = { createContactHandler };
