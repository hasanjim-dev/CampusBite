const db = require("../config/db");

// Validate positive integer IDs.
function isValidId(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

// Convert common boolean values safely.
function parseBoolean(value) {
  if (typeof value === "string") {
    value = value.trim().toLowerCase();
  }

  if (value === true || value === 1 || value === "1" || value === "true") {
    return true;
  }

  if (value === false || value === 0 || value === "0" || value === "false") {
    return false;
  }

  return null;
}

// Validate non-negative decimal values with at most two decimal places.
function parseDecimal(value, maxValue) {
  if (
    value === null ||
    value === undefined ||
    (typeof value !== "string" && typeof value !== "number")
  ) {
    return null;
  }

  const text = String(value).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null;
  }

  const parsed = Number(text);

  if (!Number.isFinite(parsed) || parsed < 0 || parsed > maxValue) {
    return null;
  }

  return parsed;
}

// Find the current user's active shop for an event.
async function getOwnedEventShop(eventId, userId) {
  const [rows] = await db.execute(
    `SELECT
       eps.id AS event_shop_id,
       eps.participant_id,
       eps.name,
       eps.logo_url,
       ep.event_id,
       ep.user_id
     FROM event_participant_shops eps
     JOIN event_participants ep ON ep.id = eps.participant_id
     WHERE ep.event_id = ?
       AND ep.user_id = ?
       AND ep.status = 'active'
       AND eps.is_active = 1
     LIMIT 1`,
    [Number(eventId), Number(userId)]
  );

  return rows[0] || null;
}

// ADMIN: List participants of an event.
async function getEventParticipants(req, res) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID."
      });
    }

    const [events] = await db.execute(
      "SELECT id FROM events WHERE id = ? LIMIT 1",
      [Number(id)]
    );

    if (events.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    const [participants] = await db.execute(
      `SELECT
         ep.id AS participant_id,
         ep.user_id,
         ep.status,
         ep.created_at,
         u.name AS user_name,
         u.email,
         u.role,
         eps.id AS event_shop_id,
         eps.name AS shop_name,
         eps.is_active AS shop_is_active
       FROM event_participants ep
       JOIN users u ON u.id = ep.user_id
       LEFT JOIN event_participant_shops eps
         ON eps.participant_id = ep.id
       WHERE ep.event_id = ?
       ORDER BY ep.created_at DESC`,
      [Number(id)]
    );

    return res.status(200).json({
      success: true,
      count: participants.length,
      participants
    });
  } catch (error) {
    console.error("Get event participants error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve event participants."
    });
  }
}

// ADMIN: Add or restore a participant and create/reactivate their event shop.
async function addEventParticipant(req, res) {
  let connection = null;
  let transactionStarted = false;

  try {
    connection = await db.getConnection();

    const { id } = req.params;
    const { user_id } = req.body;

    if (!isValidId(id) || !isValidId(user_id)) {
      return res.status(400).json({
        success: false,
        message: "Valid event ID and user_id are required."
      });
    }

    await connection.beginTransaction();
    transactionStarted = true;

    const [events] = await connection.execute(
      "SELECT id FROM events WHERE id = ? LIMIT 1",
      [Number(id)]
    );

    if (events.length === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Event not found."
      });
    }

    const [users] = await connection.execute(
      `SELECT id, name, role, status
       FROM users
       WHERE id = ?
       LIMIT 1
       FOR UPDATE`,
      [Number(user_id)]
    );

    if (
      users.length === 0 ||
      !["student", "shop_owner"].includes(users[0].role) ||
      users[0].status !== "active"
    ) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: "Select an active student or shop owner."
      });
    }

    await connection.execute(
      `INSERT INTO event_participants (event_id, user_id, status)
       VALUES (?, ?, 'active')
       ON DUPLICATE KEY UPDATE
         status = 'active',
         updated_at = CURRENT_TIMESTAMP`,
      [Number(id), Number(user_id)]
    );

    const [participants] = await connection.execute(
      `SELECT id
       FROM event_participants
       WHERE event_id = ? AND user_id = ?
       LIMIT 1
       FOR UPDATE`,
      [Number(id), Number(user_id)]
    );

    const participantId = participants[0].id;
    const defaultShopName = `${users[0].name}'s Event Shop`.slice(0, 150);

    await connection.execute(
      `INSERT INTO event_participant_shops
         (participant_id, name, is_active)
       VALUES (?, ?, 1)
       ON DUPLICATE KEY UPDATE is_active = 1`,
      [participantId, defaultShopName]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "Participant added and event shop activated successfully."
    });
  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Add participant rollback error:", rollbackError);
      }
    }

    console.error("Add event participant error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add event participant."
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// ADMIN: Remove participant without deleting their event shop or menu.
async function removeEventParticipant(req, res) {
  let connection = null;
  let transactionStarted = false;

  try {
    connection = await db.getConnection();

    const { id, userId } = req.params;

    if (!isValidId(id) || !isValidId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or user ID."
      });
    }

    await connection.beginTransaction();
    transactionStarted = true;

    const [result] = await connection.execute(
      `UPDATE event_participants
       SET status = 'removed'
       WHERE event_id = ? AND user_id = ? AND status = 'active'`,
      [Number(id), Number(userId)]
    );

    if (result.affectedRows === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: "Active event participant not found."
      });
    }

    await connection.execute(
      `UPDATE event_participant_shops eps
       JOIN event_participants ep ON ep.id = eps.participant_id
       SET eps.is_active = 0
       WHERE ep.event_id = ? AND ep.user_id = ?`,
      [Number(id), Number(userId)]
    );

    await connection.commit();
    transactionStarted = false;

    return res.status(200).json({
      success: true,
      message: "Participant removed from the event."
    });
  } catch (error) {
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Remove participant rollback error:", rollbackError);
      }
    }

    console.error("Remove event participant error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove event participant."
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// PARTICIPANT: List their active event shops.
async function getMyEventShops(req, res) {
  try {
    const [shops] = await db.execute(
      `SELECT
         ep.event_id,
         e.name AS event_name,
         e.event_date,
         eps.id AS event_shop_id,
         eps.name AS shop_name,
         eps.logo_url,
         eps.location,
         eps.is_active
       FROM event_participants ep
       JOIN events e ON e.id = ep.event_id
       JOIN event_participant_shops eps
         ON eps.participant_id = ep.id
       WHERE ep.user_id = ?
         AND ep.status = 'active'
         AND eps.is_active = 1
       ORDER BY e.event_date ASC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      count: shops.length,
      shops
    });
  } catch (error) {
    console.error("Get my event shops error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your event shops."
    });
  }
}

// PARTICIPANT: View their shop and its menu.
async function getMyEventShop(req, res) {
  try {
    const { eventId } = req.params;

    if (!isValidId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID."
      });
    }

    const shop = await getOwnedEventShop(eventId, req.user.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "You do not have an active shop for this event."
      });
    }

    const [items] = await db.execute(
      `SELECT *
       FROM event_participant_food_items
       WHERE event_shop_id = ?
       ORDER BY created_at DESC`,
      [shop.event_shop_id]
    );

    return res.status(200).json({
      success: true,
      shop,
      food_items: items
    });
  } catch (error) {
    console.error("Get my event shop error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your event shop."
    });
  }
}

// PARTICIPANT: Update only their own event shop.
async function updateMyEventShop(req, res) {
  try {
    const { eventId } = req.params;

    if (!isValidId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID."
      });
    }

    const shop = await getOwnedEventShop(eventId, req.user.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Your active event shop was not found."
      });
    }

    const fields = {
      name: 150,
      description: null,
      logo_url: 500,
      location: 255,
      contact_phone: 30,
      contact_email: 150,
      opening_hours: 255
    };

    const updates = [];
    const values = [];

    for (const [field, maxLength] of Object.entries(fields)) {
      if (req.body[field] === undefined) continue;

      const value = req.body[field];

      if (field === "name") {
        if (typeof value !== "string" || !value.trim()) {
          return res.status(400).json({
            success: false,
            message: "Shop name is required."
          });
        }

        if (value.trim().length > maxLength) {
          return res.status(400).json({
            success: false,
            message: "Shop name cannot exceed 150 characters."
          });
        }

        updates.push(`${field} = ?`);
        values.push(value.trim());
        continue;
      }

      if (value !== null && typeof value !== "string") {
        return res.status(400).json({
          success: false,
          message: `Invalid ${field}.`
        });
      }

      if (value !== null && maxLength && value.length > maxLength) {
        return res.status(400).json({
          success: false,
          message: `${field} exceeds its maximum length.`
        });
      }

      updates.push(`${field} = ?`);
      values.push(value === "" ? null : value);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid shop information was provided."
      });
    }

    values.push(shop.event_shop_id);

    await db.execute(
      `UPDATE event_participant_shops
       SET ${updates.join(", ")}
       WHERE id = ?`,
      values
    );

    return res.status(200).json({
      success: true,
      message: "Event shop updated successfully."
    });
  } catch (error) {
    console.error("Update event shop error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update event shop."
    });
  }
}

// PARTICIPANT: Add a menu item to their own event shop.
async function createEventFoodItem(req, res) {
  try {
    const { eventId } = req.params;
    const {
      name,
      description = null,
      image_url = null,
      price,
      discount_percent = 0,
      is_available = true
    } = req.body;

    if (!isValidId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID."
      });
    }

    if (typeof name !== "string" || !name.trim() || name.trim().length > 150) {
      return res.status(400).json({
        success: false,
        message: "A valid food item name is required."
      });
    }

    const parsedPrice = parseDecimal(price, 99999999.99);
    const parsedDiscount = parseDecimal(discount_percent, 100);
    const available = parseBoolean(is_available);

    if (parsedPrice === null) {
      return res.status(400).json({
        success: false,
        message: "Price must be between 0 and 99999999.99 with at most two decimal places."
      });
    }

    if (parsedDiscount === null) {
      return res.status(400).json({
        success: false,
        message: "Discount must be between 0 and 100 with at most two decimal places."
      });
    }

    if (available === null) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability value."
      });
    }

    if (
      description !== null &&
      (typeof description !== "string" || description.length > 5000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid description."
      });
    }

    if (image_url !== null &&
        (typeof image_url !== "string" || image_url.length > 500)) {
      return res.status(400).json({
        success: false,
        message: "Invalid food image URL."
      });
    }

    const shop = await getOwnedEventShop(eventId, req.user.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Your active event shop was not found."
      });
    }

    const [result] = await db.execute(
      `INSERT INTO event_participant_food_items
         (event_shop_id, name, description, image_url,
          price, discount_percent, is_available)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        shop.event_shop_id,
        name.trim(),
        description,
        image_url,
        parsedPrice,
        parsedDiscount,
        available ? 1 : 0
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Event food item created successfully.",
      item_id: result.insertId
    });
  } catch (error) {
    console.error("Create event food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create event food item."
    });
  }
}

// PARTICIPANT: Update a menu item belonging to their own event shop.
async function updateEventFoodItem(req, res) {
  try {
    const { eventId, itemId } = req.params;

    if (!isValidId(eventId) || !isValidId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or food item ID."
      });
    }

    const shop = await getOwnedEventShop(eventId, req.user.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Your active event shop was not found."
      });
    }

    const [items] = await db.execute(
      `SELECT id
       FROM event_participant_food_items
       WHERE id = ? AND event_shop_id = ?
       LIMIT 1`,
      [Number(itemId), shop.event_shop_id]
    );

    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Food item not found in your event shop."
      });
    }

    const fields = [
      "name",
      "description",
      "image_url",
      "price",
      "discount_percent",
      "is_available"
    ];

    const updates = [];
    const values = [];

    for (const field of fields) {
      if (req.body[field] === undefined) continue;

      let value = req.body[field];

      if (field === "name") {
        if (typeof value !== "string" || !value.trim() || value.trim().length > 150) {
          return res.status(400).json({
            success: false,
            message: "Food item name is required and cannot exceed 150 characters."
          });
        }

        value = value.trim();
      }

      if (field === "price") {
        value = parseDecimal(value, 99999999.99);

        if (value === null) {
          return res.status(400).json({
            success: false,
            message: "Price must be between 0 and 99999999.99 with at most two decimal places."
          });
        }
      }

      if (field === "discount_percent") {
        value = parseDecimal(value, 100);

        if (value === null) {
          return res.status(400).json({
            success: false,
            message: "Discount must be between 0 and 100 with at most two decimal places."
          });
        }
      }

      if (field === "is_available") {
        value = parseBoolean(value);

        if (value === null) {
          return res.status(400).json({
            success: false,
            message: "Invalid availability value."
          });
        }

        value = value ? 1 : 0;
      }

      if (
        field === "description" &&
        value !== null &&
        (typeof value !== "string" || value.length > 5000)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid description."
        });
      }

      if (field === "image_url" &&
          value !== null &&
          (typeof value !== "string" || value.length > 500)) {
        return res.status(400).json({
          success: false,
          message: "Invalid food image URL."
        });
      }

      updates.push(`${field} = ?`);
      values.push(value);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No food item changes were provided."
      });
    }

    values.push(Number(itemId), shop.event_shop_id);

    await db.execute(
      `UPDATE event_participant_food_items
       SET ${updates.join(", ")}
       WHERE id = ? AND event_shop_id = ?`,
      values
    );

    return res.status(200).json({
      success: true,
      message: "Event food item updated successfully."
    });
  } catch (error) {
    console.error("Update event food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update event food item."
    });
  }
}

// PARTICIPANT: Delete a menu item from their own event shop.
async function deleteEventFoodItem(req, res) {
  try {
    const { eventId, itemId } = req.params;

    if (!isValidId(eventId) || !isValidId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID or food item ID."
      });
    }

    const shop = await getOwnedEventShop(eventId, req.user.id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: "Your active event shop was not found."
      });
    }

    const [result] = await db.execute(
      `DELETE FROM event_participant_food_items
       WHERE id = ? AND event_shop_id = ?`,
      [Number(itemId), shop.event_shop_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Food item not found in your event shop."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event food item deleted successfully."
    });
  } catch (error) {
    console.error("Delete event food item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete event food item."
    });
  }
}

module.exports = {
  getEventParticipants,
  addEventParticipant,
  removeEventParticipant,
  getMyEventShops,
  getMyEventShop,
  updateMyEventShop,
  createEventFoodItem,
  updateEventFoodItem,
  deleteEventFoodItem
};
