// Keep visitor feedback aligned with delivery confirmed by the API.
export function contactReceipt(data) {
  if (data?.delivery?.emailed === true) return {
    heading: 'Message sent.',
    text: data.delivery.stored === true
      ? 'Thank you. Your message was saved in my inbox and an email notification was sent.'
      : 'Thank you. Your message was sent by email.',
  };
  if (data?.delivery?.stored === true) return {
    heading: 'Message received.',
    text: 'Thank you. Your message was saved in my Studio inbox. I can read and respond to it there.',
  };
  return { heading: 'Message received.', text: 'Thank you. Your message has been received.' };
}
