const express = require("express");

const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addShopToEvent,
  addFoodItemToEvent
} = require("../controllers/eventController");

const {
  getEventParticipants,
  addEventParticipant,
  removeEventParticipant,
  getMyEventShops,
  getMyEventShop,
  updateMyEventShop,
  createEventFoodItem,
  updateEventFoodItem,
  deleteEventFoodItem
} = require("../controllers/eventParticipantController");

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
  uploadSingleImage,
  uploadShopLogo
} = require("../middleware/imageUpload");

const router = express.Router();

// PUBLIC: Get all events
router.get("/", getAllEvents);

// PARTICIPANT: List my active event shops
router.get(
  "/my-shops",
  authMiddleware,
  authorizeRoles("student", "shop_owner"),
  getMyEventShops
);

// ADMIN: List participants of an event
router.get(
  "/:id/participants",
  authMiddleware,
  authorizeRoles("admin"),
  getEventParticipants
);

// ADMIN: Add a participant to an event
router.post(
  "/:id/participants",
  authMiddleware,
  authorizeRoles("admin"),
  addEventParticipant
);

// ADMIN: Remove a participant from an event
router.delete(
  "/:id/participants/:userId",
  authMiddleware,
  authorizeRoles("admin"),
  removeEventParticipant
);

// PARTICIPANT: View own shop and menu for an event
router.get(
  "/:eventId/my-shop",
  authMiddleware,
  authorizeRoles("student", "shop_owner"),
  getMyEventShop
);

// PARTICIPANT: Update own event shop and upload logo
router.put(
  "/:eventId/my-shop",
  authMiddleware,
  authorizeRoles("student", "shop_owner"),
  uploadShopLogo,
  updateMyEventShop
);

// PARTICIPANT: Create a food item with optional image
router.post(
  "/:eventId/my-shop/food-items",
  authMiddleware,
  authorizeRoles("student", "shop_owner"),
  uploadSingleImage,
  createEventFoodItem
);

// PARTICIPANT: Update own food item and optional image
router.put(
  "/:eventId/my-shop/food-items/:itemId",
  authMiddleware,
  authorizeRoles("student", "shop_owner"),
  uploadSingleImage,
  updateEventFoodItem
);

// PARTICIPANT: Delete own food item
router.delete(
  "/:eventId/my-shop/food-items/:itemId",
  authMiddleware,
  authorizeRoles("student", "shop_owner"),
  deleteEventFoodItem
);

// PUBLIC: Get event details
router.get("/:id", getEventById);

// ADMIN: Create event
router.post(
  "/",
  authMiddleware,
  authorizeRoles("admin"),
  uploadSingleImage,
  createEvent
);

// ADMIN: Update event
router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  uploadSingleImage,
  updateEvent
);

// ADMIN: Delete event
router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  deleteEvent
);

// ADMIN: Add legacy shop to event
router.post(
  "/:id/shops",
  authMiddleware,
  authorizeRoles("admin"),
  addShopToEvent
);

// ADMIN: Add legacy food item to event
router.post(
  "/:id/food-items",
  authMiddleware,
  authorizeRoles("admin"),
  addFoodItemToEvent
);

module.exports = router;
