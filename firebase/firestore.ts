import { CollectionPath, SubcollectionPath } from '@/constants/firestoreEnums'
import {
  APIAccount,
  APIExpense,
  APIMovement,
  APIProperty,
  APIRent,
  APIUser,
  User,
} from '@/shared/types/models'
import {
  collection,
  doc,
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore'
import { db } from './config'

export const collections = {
  users: collection(
    db,
    CollectionPath.USERS,
  ) as FirebaseFirestoreTypes.CollectionReference<User>,
  properties: collection(
    db,
    CollectionPath.PROPERTIES,
  ) as FirebaseFirestoreTypes.CollectionReference<APIProperty>,
}

export const subcollections = {
  accounts: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.ACCOUNTS}`,
    ) as FirebaseFirestoreTypes.CollectionReference<APIAccount>,
  movements: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.MOVEMENTS}`,
    ) as FirebaseFirestoreTypes.CollectionReference<APIMovement>,
  expenses: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.EXPENSES}`,
    ) as FirebaseFirestoreTypes.CollectionReference<APIExpense>,
  rents: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.RENTS}`,
    ) as FirebaseFirestoreTypes.CollectionReference<APIRent>,
}

export const docs = {
  user: (userId: string) =>
    doc(
      db,
      CollectionPath.USERS,
      userId,
    ) as FirebaseFirestoreTypes.DocumentReference<APIUser>,
  property: (propertyId: string) =>
    doc(
      db,
      CollectionPath.PROPERTIES,
      propertyId,
    ) as FirebaseFirestoreTypes.DocumentReference<APIProperty>,
}

export const subdocs = {
  account: (propertyId: string, accountId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.ACCOUNTS}/${accountId}`,
    ) as FirebaseFirestoreTypes.DocumentReference<APIAccount>,
  movement: (propertyId: string, movementId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.MOVEMENTS}/${movementId}`,
    ) as FirebaseFirestoreTypes.DocumentReference<APIMovement>,
  expense: (propertyId: string, expenseId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.EXPENSES}/${expenseId}`,
    ) as FirebaseFirestoreTypes.DocumentReference<APIExpense>,
  rent: (propertyId: string, rentId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.RENTS}/${rentId}`,
    ) as FirebaseFirestoreTypes.DocumentReference<APIRent>,
}
