// environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  // true  = checkout keeps orders in this browser only and shows a "test mode" note.
  // Set to false only once orders are sent to the backend and a payment gateway is connected.
  demoCheckout: true,
};
