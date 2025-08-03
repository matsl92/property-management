import { CollectionPath } from '@/constants/firestoreEnums'
import { APIAccount, APIProperty, APIUser, User } from '@/shared/types/models'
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
  accounts: collection(
    db,
    CollectionPath.ACCOUNTS,
  ) as FirebaseFirestoreTypes.CollectionReference<APIAccount>,
  properties: collection(
    db,
    CollectionPath.PROPERTIES,
  ) as FirebaseFirestoreTypes.CollectionReference<APIProperty>,
}

export const docs = {
  user: (userId: string) =>
    doc(
      db,
      CollectionPath.USERS,
      userId,
    ) as FirebaseFirestoreTypes.DocumentReference<APIUser>,
  account: (accountId: string) =>
    doc(
      db,
      CollectionPath.ACCOUNTS,
      accountId,
    ) as FirebaseFirestoreTypes.DocumentReference<APIAccount>,
  property: (propertyId: string) =>
    doc(
      db,
      CollectionPath.PROPERTIES,
      propertyId,
    ) as FirebaseFirestoreTypes.DocumentReference<APIProperty>,
}
