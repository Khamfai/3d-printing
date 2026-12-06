import type { Messages } from "../en";
import shared from "./shared.json";
import home from "./home.json";
import gallery from "./gallery.json";
import viewer from "./viewer.json";
import upload from "./upload.json";
import auth from "./auth.json";
import cart from "./cart.json";
import checkout from "./checkout.json";
import configure from "./configure.json";
import pricing from "./pricing.json";
import dashboard from "./dashboard.json";
import admin from "./admin.json";

const messages: Messages = {
  ...shared,
  home,
  gallery,
  viewer,
  upload,
  auth,
  cart,
  checkout,
  configure,
  pricing,
  dashboard,
  admin,
};

export default messages;
