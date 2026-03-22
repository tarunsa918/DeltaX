import { customAlphabet } from "nanoid";
import { v4 as uuidv4 } from "uuid";

// Short readable code like BF-X9K2A3
const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 6);

export const generateInviteCode = () => `BF-${nanoid()}`;

// Long unique token for secure links
export const generateToken = () => uuidv4();

// Expiry date — default 7 days
export const getExpiry = (days = 7) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};