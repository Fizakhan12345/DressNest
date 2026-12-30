# TrendyOutfits Dress Nest: storefront

Angular 17 shop, used together with the dressnestbackend project: products, search and filters, cart, wishlist, checkout, order tracking, profile, help pages and an admin form for adding products.

## Setup

1. `npm install`
2. Start the backend on port 5000, or change `apiUrl` in `src/app/core/config/environment.ts`
3. `npm start`, then open `http://localhost:4200/`

The online build (`npm run build`) uses the address in `src/app/core/config/environment.prod.ts`.

## Pages

- Shop: `/`, `/products`, `/collections`, `/cart`, `/check-out`, `/profile`, `/help/track-order`
- Owner: `/admin` shows orders, stock per size and contact messages

Payment is cash on delivery. Card and UPI are shown as "Coming soon" until a payment gateway is connected to the backend.

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 17.3.17.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
