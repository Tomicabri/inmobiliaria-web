export { app, auth, db, storage } from './config'
export { signIn, signUp, signOut, getCurrentUser, onAuthChange } from './auth'
export {
  getProperties,
  getFeaturedProperties,
  getRecentProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getAllProperties,
} from './firestore'
