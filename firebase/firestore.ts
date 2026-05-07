import { CollectionPath, SubcollectionPath } from '@/constants/firestoreEnums'
import {
  APIAccount,
  APIExpense,
  APIMovement,
  APIProperty,
  APIRent,
  APIUser,
} from '@/shared/types/api'
import {
  collection,
  CollectionReference,
  doc,
  DocumentReference,
} from '@react-native-firebase/firestore'
import { db } from './config'

export const collections = {
  users: collection(db, CollectionPath.USERS) as CollectionReference<APIUser>,
  properties: collection(
    db,
    CollectionPath.PROPERTIES,
  ) as CollectionReference<APIProperty>,
}

export const subcollections = {
  accounts: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.ACCOUNTS}`,
    ) as CollectionReference<APIAccount>,
  movements: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.MOVEMENTS}`,
    ) as CollectionReference<APIMovement>,
  expenses: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.EXPENSES}`,
    ) as CollectionReference<APIExpense>,
  rents: (propertyId: string) =>
    collection(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.RENTS}`,
    ) as CollectionReference<APIRent>,
}

export const docs = {
  user: (userId: string) =>
    doc(db, CollectionPath.USERS, userId) as DocumentReference<APIUser>,
  property: (propertyId: string) =>
    doc(
      db,
      CollectionPath.PROPERTIES,
      propertyId,
    ) as DocumentReference<APIProperty>,
}

export const subdocs = {
  account: (propertyId: string, accountId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.ACCOUNTS}/${accountId}`,
    ) as DocumentReference<APIAccount>,
  movement: (propertyId: string, movementId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.MOVEMENTS}/${movementId}`,
    ) as DocumentReference<APIMovement>,
  expense: (propertyId: string, expenseId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.EXPENSES}/${expenseId}`,
    ) as DocumentReference<APIExpense>,
  rent: (propertyId: string, rentId: string) =>
    doc(
      db,
      `${CollectionPath.PROPERTIES}/${propertyId}/${SubcollectionPath.RENTS}/${rentId}`,
    ) as DocumentReference<APIRent>,
}
