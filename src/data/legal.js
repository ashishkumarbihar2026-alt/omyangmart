// Fill in your real shop details below before going live.
export const SHOP = {
  name: 'OMYangmart',
  owner: 'YOUR NAME',
  address: 'YOUR SHOP ADDRESS, CITY, STATE, PIN',
  phone: 'YOUR PHONE NUMBER',
  email: 'YOUR EMAIL',
  fssai: 'YOUR FSSAI LICENCE NUMBER',
  city: 'YOUR CITY',
}

export const LEGAL_UPDATED = 'December 2026'

export const LEGAL = {
  privacy: {
    title: 'Privacy Policy 🔒',
    sections: [
      { h: 'Who we are', p: [`${SHOP.name} is a local grocery delivery service operated by ${SHOP.owner}, ${SHOP.address}.`] },
      { h: 'Information we collect', p: [
        'Your name, phone number and delivery address when you place an order.',
        'Your email address when you log in or register.',
        'Your order details (items, amounts, date and time).',
        'We do not store your card or UPI details. Online payments, when available, will be handled by a third-party payment provider.',
      ] },
      { h: 'How we use your information', p: [
        'To accept, pack and deliver your orders.',
        'To contact you about your order or a delivery problem.',
        'To give support and to improve our service.',
        'To follow the law and keep our accounts.',
        'We do not sell your personal data.',
      ] },
      { h: 'Data saved on your phone', p: ['Your cart, wishlist, saved address, recent searches and order history are saved in your phone or browser storage. If you clear your browser data, they will be removed.'] },
      { h: 'Who we share it with', p: [
        'Our delivery staff, only what is needed to deliver your order.',
        'Service providers that run the app, such as login and hosting services (for example Google Firebase and Vercel).',
        'Government or legal authorities, if the law requires it.',
      ] },
      { h: 'How long we keep it', p: ['We keep your information as long as needed for orders, support, accounts and legal requirements. You can ask us to delete your data, except where we must keep it by law.'] },
      { h: 'Your choices', p: [
        'You can ask to see, correct or delete your personal data by contacting us.',
        'You can log out and clear the data saved on your phone at any time.',
      ] },
      { h: 'Security', p: ['We take reasonable steps to protect your information. No online service can be 100% secure, so please keep your login details safe.'] },
      { h: 'Children', p: ['This app is meant for adults. If you are under 18, please use it with a parent or guardian.'] },
      { h: 'Changes to this policy', p: ['We may update this policy from time to time. The latest version will always be in the app.'] },
      { h: 'Contact us', p: [`${SHOP.name}, ${SHOP.address}`, `Phone: ${SHOP.phone}`, `Email: ${SHOP.email}`] },
    ],
  },

  terms: {
    title: 'Terms & Conditions 📄',
    sections: [
      { h: 'Using this app', p: [`By using ${SHOP.name} you agree to these terms. If you do not agree, please do not use the app.`] },
      { h: 'Who can order', p: ['You must be 18 or older, or order with a parent or guardian. Please give correct name, phone number and address so we can deliver.'] },
      { h: 'Products and prices', p: [
        'All prices are in Indian Rupees (₹).',
        'We try to keep prices, offers and stock accurate, but mistakes can happen. If a price or item is wrong, we may contact you or cancel that item or order.',
        'Product photos are for reference. Fresh produce may vary slightly in size, shape and weight.',
      ] },
      { h: 'Placing an order', p: [
        'Placing an order is a request to buy. We may refuse or cancel an order if an item is out of stock, the address is outside our delivery area, or the order looks unusual.',
        'We will contact you on the phone number you give if we need to confirm anything.',
      ] },
      { h: 'Delivery', p: [
        'We deliver only within our service area.',
        'A delivery fee of ₹20 applies to orders below ₹299. Orders of ₹299 and above get free delivery.',
        'Delivery times shown (such as 10–15 minutes) are estimates and may change due to rush hours, weather or traffic.',
        'Someone should be available at the address to receive the order.',
      ] },
      { h: 'Payment', p: ['Right now you can pay by Cash on Delivery. Please keep the exact amount ready. UPI, card and wallet payments will be added later.'] },
      { h: 'Cancellation and refunds', p: ['Please see our Refund & Delivery Policy.'] },
      { h: 'Proper use', p: ['Please do not misuse the app, place fake orders, or try to harm or break the service. We may block users who do.'] },
      { h: 'Our responsibility', p: ['We will do our best to deliver good quality products on time. To the extent the law allows, we are not responsible for indirect or special losses, and our responsibility for any order is limited to the value of that order. This does not affect your rights as a consumer under Indian law.'] },
      { h: 'Governing law', p: [`These terms are governed by the laws of India. Any dispute will be handled by the courts at ${SHOP.city}.`] },
      { h: 'Changes', p: ['We may update these terms from time to time. The latest version will always be in the app.'] },
      { h: 'Contact us', p: [`${SHOP.name}, ${SHOP.address}`, `Phone: ${SHOP.phone}`, `Email: ${SHOP.email}`] },
    ],
  },

  refund: {
    title: 'Refund & Delivery Policy 🔁',
    sections: [
      { h: 'Cancelling an order', p: ['You can cancel an order before it is packed or sent out. Please call us as soon as possible. Once the order is out for delivery, it may not be possible to cancel.'] },
      { h: 'Wrong, damaged, expired or spoilt items', p: [
        'Please tell us within 24 hours of delivery. For fresh vegetables, fruits, milk, bread and eggs, please tell us on the same day.',
        'Share your order number and a clear photo of the item.',
        'After we check, we will replace the item or refund its price.',
      ] },
      { h: 'Missing items', p: ['If an item you paid for is missing from your order, we will deliver it or refund its price.'] },
      { h: 'What we cannot take back', p: [
        'Packaged items that are opened or used, unless they are defective.',
        'Items damaged after delivery.',
        'Fresh and perishable items, if you simply change your mind.',
      ] },
      { h: 'How refunds are made', p: ['Since orders are paid on delivery, we will refund in cash on the next delivery or by UPI to your phone number, usually within 2 to 3 working days after we confirm the issue.'] },
      { h: 'Delivery charges and time', p: [
        'Free delivery on orders of ₹299 and above. A ₹20 delivery fee applies below that.',
        'Estimated delivery time is 10–15 minutes. This is an estimate, not a promise, and may take longer in rush hours or bad weather.',
        'If we cannot reach you or no one is available at the address, the order may be cancelled.',
      ] },
      { h: 'Contact us', p: [`Phone: ${SHOP.phone}`, `Email: ${SHOP.email}`] },
    ],
  },

  about: {
    title: 'About & Contact ℹ️',
    sections: [
      { h: 'About us', p: [`${SHOP.name} brings fresh vegetables, fruits, dairy and daily grocery items from our local shop to your doorstep.`] },
      { h: 'Seller details', p: [
        `Shop name: ${SHOP.name}`,
        `Owner: ${SHOP.owner}`,
        `Address: ${SHOP.address}`,
        `Phone: ${SHOP.phone}`,
        `Email: ${SHOP.email}`,
        `FSSAI licence no: ${SHOP.fssai}`,
      ] },
      { h: 'Complaints and feedback', p: [`If you have a problem or a complaint, please contact us on ${SHOP.phone} or ${SHOP.email}. We will acknowledge your complaint within 48 hours and try to resolve it within one month.`] },
    ],
  },
}
