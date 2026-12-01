// Feature switches.
// The dedication page is hidden everywhere (no links, the route redirects to the story).
// Set to true to bring it back.
export const SHOW_DEDICATION = false

// Postcards with Vanda's autograph.
// The reader collects cards in a little "postcard bag" and sends the order by e-mail
// (the mail opens ready-made in the reader's own mail app; nothing is paid in the app).
// Fill in orderEmail with Vanda's address, or shopUrl with a link to her online shop;
// with shopUrl set, the order button opens the shop instead of an e-mail.
export const POSTCARDS = {
  enabled: true,
  orderEmail: '',
  shopUrl: '',
  // shown next to the cards when set, for example '6 лв. / картичка'
  price: ''
}
