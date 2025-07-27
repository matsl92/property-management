import { CollectionPath } from '@/constants/firestoreEnums'
import { APIAccount, APIUser, User } from '@/shared/types/models'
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
}
