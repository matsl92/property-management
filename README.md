# Property Management

A mobile app for keeping track of rental properties: what comes in from rents, what goes out in expenses, and how much is left in each property's account.

I'm designing and building it end to end with React Native, Expo and Firebase, from the data model and security rules to the app itself. It's still in development and isn't in the app stores yet.

## What it does today

- **Phone sign-in** with a verification code (Firebase Auth). The user's profile is created on the first sign-in.
- **Properties:** create them, edit them and sort the list. Each property gets an operating account and an investment account.
- **Rents and expenses:** add and edit them from the property screen. Rents include the tenant, the dates and the platform (Booking or Airbnb).
- **Automatic balances:** saving a rent or an expense also updates the operating account.
- **Live data:** changes in Firestore show up in the app without refreshing.
- **Two roles per property:** managers can edit, investors can only read. Firestore security rules enforce it.
- **English and Spanish**, based on the phone's language, and **light and dark themes**.

## Not done yet

- Property statistics (the tab is there, but empty) and a real dashboard
- Property photos
- Inviting other people to a property. The data model and the rules support it, but there's no screen for it.
- Transfers between accounts and investments, which only exist as types for now
- Deleting records
- Automated tests

## Tech stack

| | |
|---|---|
| App | React Native 0.83, React 19, Expo SDK 55, TypeScript (strict) |
| Navigation | Expo Router with typed routes |
| Backend | Firebase Auth and Cloud Firestore through React Native Firebase |
| Translations | i18next, expo-localization, date-fns locales |
| State | React Context |

## How it works

### Data model

```
users/{userId}                  managedProperties[], investedProperties[]
properties/{propertyId}         managers[], investors[], operatingAccountId, investmentAccountId
├── accounts/{accountId}        balance, currency
├── movements/{movementId}      type, amount, from, to, date
├── rents/{rentId}              tenant, platform, start, end, movementId
└── expenses/{expenseId}        description, category, labels, movementId
```

A movement is the money part of a record: how much, from where and to where. Rents and expenses hold the details and point to their movement.

### Keeping balances right

Saving a rent or an expense touches three documents: the record, its movement and the account. All three are written in one Firestore transaction, so the balance can't end up out of step with the records if something fails halfway. When a record is edited, only the difference between the old and new amount is applied.

See [`RentAndMovementForm.tsx`](components/organisms/RentAndMovementForm.tsx) and [`ExpenseAndMovementForm.tsx`](components/organisms/ExpenseAndMovementForm.tsx).

### Live data

[`PropertyContext.tsx`](contexts/PropertyContext.tsx) listens to each property and its four subcollections, then joins everything into one nested object per property (property → accounts → movements). Screens read that object and don't query Firestore themselves.

### Permissions

[`firestore.rules`](firestore.rules) checks the `managers` and `investors` lists on the property. Subcollections look up their parent property, so the same roles apply to accounts, movements, rents and expenses.

### Types

Firestore stores dates as numbers and the app uses `Date`. The types in [`shared/types`](shared/types) are generic over the date type, so both versions come from one definition, and [`converters.ts`](shared/utils/converters.ts) translates between them.

## Running it

The app uses native Firebase modules, so it **doesn't run in Expo Go**. It needs a development build and your own Firebase project.

You'll need Node 20.19.4 or newer, Yarn, and Xcode (iOS) or Android Studio (Android).

1. Clone the repo and install the dependencies:

   ```bash
   git clone https://github.com/matsl92/property-management.git
   cd property-management
   yarn install
   ```

2. Create a project in the [Firebase console](https://console.firebase.google.com) and:
   - Add an iOS and/or Android app with the ID `com.msl.app.propertymanagement`, or change the ID in `app.json` to your own.
   - Download `GoogleService-Info.plist` (iOS) and `google-services.json` (Android) into the project root. Git ignores both.
   - Turn on **Phone** as a sign-in method. Adding a test phone number there lets you sign in without real text messages.
   - Create a Firestore database and paste the contents of `firestore.rules` into its Rules tab.

3. Build and run:

   ```bash
   yarn ios
   # or
   yarn android
   ```

After the first build, `yarn start` is enough unless native dependencies change.

To check the code:

```bash
yarn lint
yarn tsc --noEmit
```

## Project structure

```
app/                  Screens and navigation (Expo Router)
components/
├── atoms/            Button, InputField, Label...
├── molecules/        Cards, modals, tab selector...
├── organisms/        Forms and lists
├── pages/            Full screens, used by the routes in app/
└── ui/               Platform-specific pieces (icons, tab bar)
contexts/             User, properties and language
firebase/             Firebase setup and typed Firestore references
hooks/                useAuth, useTheme
shared/               Types, converters, formatters, type guards
assets/translations/  English and Spanish texts
firestore.rules       Security rules
theme.ts              Light and dark themes
```
