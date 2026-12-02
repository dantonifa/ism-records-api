import User from '../models/User.js';
import { dbConnect } from './db.js';

export async function getRegisteredUserCount() {
  await dbConnect();
  return User.countDocuments();
}
