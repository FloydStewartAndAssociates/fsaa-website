const enquiry = document.querySelector('#enquiry-form');
const status = document.querySelector('#enquiry-status');
const marketingInbox = 'marketing@floydstewartandassociates.co.uk';

enquiry.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = new FormData(enquiry);
  const name = fields.get('name').trim();
  const email = fields.get('email').trim();
  const topic = fields.get('topic');
  const message = fields.get('message').trim();

  if (!name || !message) {
    status.textContent = 'Enter your name and message to prepare the draft.';
    enquiry.elements[name ? 'message' : 'name'].focus();
    return;
  }

  const subject = encodeURIComponent(`FSaA enquiry - ${topic}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nEnquiry: ${topic}\n\nMessage:\n${message}`);
  status.textContent = 'Review your draft in your email app before sending.';
  window.location.href = `mailto:${marketingInbox}?subject=${subject}&body=${body}`;
});

const feedback = document.querySelector('#feedback');
document.querySelector('#open-feedback').addEventListener('click', () => feedback.showModal());
feedback.addEventListener('close', () => feedback.querySelector('form').reset());
