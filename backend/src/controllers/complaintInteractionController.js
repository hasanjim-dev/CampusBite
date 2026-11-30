const pool = require("../config/db");
const { notifyUsers } = require("../services/notificationService");

// Validate positive numeric IDs
function isValidId(value) {
  return /^[1-9]\d*$/.test(String(value));
}

// Build nested comments and replies
function buildCommentTree(rows, viewerId) {
  const commentMap = new Map();
  const rootComments = [];

  for (const row of rows) {
    const isComplaintOwner =
      Number(row.user_id) === Number(row.complaint_owner_id);

    const hideIdentity =
      Number(row.is_anonymous) === 1 && isComplaintOwner;

    const comment = {
      id: row.id,
      complaint_id: row.complaint_id,
      parent_comment_id: row.parent_comment_id,

      // Never expose the numeric user ID
      user_name: hideIdentity ? "Anonymous" : row.user_name,
      user_role: row.user_role,
      is_shop_owner: row.user_role === "shop_owner",
      is_mine: Number(row.user_id) === Number(viewerId),

      body:
        row.status === "removed"
          ? "This comment was deleted."
          : row.body,

      is_edited: Boolean(row.is_edited),
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      replies: []
    };

    commentMap.set(Number(comment.id), comment);
  }

  for (const comment of commentMap.values()) {
    if (comment.parent_comment_id !== null) {
      const parent = commentMap.get(
        Number(comment.parent_comment_id)
      );

      if (parent) {
        parent.replies.push(comment);
      } else {
        rootComments.push(comment);
      }
    } else {
      rootComments.push(comment);
    }
  }

  return rootComments;
}

// Check whether a complaint is public
async function getPublicComplaint(complaintId) {
  const [complaints] = await pool.execute(
    `SELECT id, user_id, is_anonymous
     FROM complaints
     WHERE id = ?
       AND is_public = 1
     LIMIT 1`,
    [complaintId]
  );

  return complaints[0] || null;
}

// GET LIKE STATUS AND COUNT
async function getComplaintReaction(req, res) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID."
      });
    }

    const complaint = await getPublicComplaint(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Public complaint not found."
      });
    }

    const [reactions] = await pool.execute(
      `SELECT COUNT(*) AS like_count
       FROM complaint_reactions
       WHERE complaint_id = ?`,
      [id]
    );

    const [myReaction] = await pool.execute(
      `SELECT user_id
       FROM complaint_reactions
       WHERE complaint_id = ?
         AND user_id = ?
       LIMIT 1`,
      [id, req.user.id]
    );

    return res.status(200).json({
      success: true,
      is_liked: myReaction.length > 0,
      like_count: Number(reactions[0].like_count)
    });
  } catch (error) {
    console.error("Get complaint reaction error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve complaint reaction."
    });
  }
}

// TOGGLE LIKE
async function toggleComplaintReaction(req, res) {
  let connection;

  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID."
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Lock complaint row to prevent simultaneous toggle conflicts
    const [complaints] = await connection.execute(
      `SELECT id
       FROM complaints
       WHERE id = ?
         AND is_public = 1
       FOR UPDATE`,
      [id]
    );

    if (complaints.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Public complaint not found."
      });
    }

    const [existing] = await connection.execute(
      `SELECT user_id
       FROM complaint_reactions
       WHERE complaint_id = ?
         AND user_id = ?
       LIMIT 1`,
      [id, req.user.id]
    );

    let isLiked;

    if (existing.length > 0) {
      await connection.execute(
        `DELETE FROM complaint_reactions
         WHERE complaint_id = ?
           AND user_id = ?`,
        [id, req.user.id]
      );

      isLiked = false;
    } else {
      await connection.execute(
        `INSERT INTO complaint_reactions
         (user_id, complaint_id)
         VALUES (?, ?)`,
        [req.user.id, id]
      );

      isLiked = true;
    }

    const [counts] = await connection.execute(
      `SELECT COUNT(*) AS like_count
       FROM complaint_reactions
       WHERE complaint_id = ?`,
      [id]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      is_liked: isLiked,
      like_count: Number(counts[0].like_count)
    });
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Toggle complaint reaction error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update complaint reaction."
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// GET COMMENTS AND REPLIES
async function getComplaintComments(req, res) {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID."
      });
    }

    const complaint = await getPublicComplaint(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Public complaint not found."
      });
    }

    const [rows] = await pool.execute(
      `SELECT
         cc.id,
         cc.complaint_id,
         cc.user_id,
         cc.parent_comment_id,
         cc.body,
         cc.is_edited,
         cc.status,
         cc.created_at,
         cc.updated_at,
         u.name AS user_name,
         u.role AS user_role,
         c.user_id AS complaint_owner_id,
         c.is_anonymous
       FROM complaint_comments cc
       INNER JOIN users u ON u.id = cc.user_id
       INNER JOIN complaints c ON c.id = cc.complaint_id
       WHERE cc.complaint_id = ?
         AND c.is_public = 1
       ORDER BY cc.created_at ASC, cc.id ASC`,
      [id]
    );

    const comments = buildCommentTree(rows, req.user.id);

    return res.status(200).json({
      success: true,
      message: "Complaint comments retrieved successfully.",
      total: rows.filter(
        (row) => row.status === "published"
      ).length,
      comments
    });
  } catch (error) {
    console.error("Get complaint comments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve complaint comments."
    });
  }
}

// CREATE COMMENT OR REPLY
async function createComplaintComment(req, res) {
  try {
    const { id } = req.params;
    const { parent_comment_id, body } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID."
      });
    }

    if (typeof body !== "string" || !body.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment body is required."
      });
    }

    if (body.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 5000 characters."
      });
    }

    const complaint = await getPublicComplaint(id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Public complaint not found."
      });
    }

    let parentId = null;
    let parentOwnerId = null;

    if (
      parent_comment_id !== undefined &&
      parent_comment_id !== null &&
      parent_comment_id !== ""
    ) {
      if (!isValidId(parent_comment_id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid parent_comment_id."
        });
      }

      parentId = Number(parent_comment_id);

      const [parents] = await pool.execute(
        `SELECT id, user_id
         FROM complaint_comments
         WHERE id = ?
           AND complaint_id = ?
           AND status = 'published'
         LIMIT 1`,
        [parentId, id]
      );

      if (parents.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Parent comment does not exist in this complaint."
        });
      }

      parentOwnerId = parents[0].user_id;
    }

    const [result] = await pool.execute(
      `INSERT INTO complaint_comments
       (complaint_id, user_id, parent_comment_id, body)
       VALUES (?, ?, ?, ?)`,
      [id, req.user.id, parentId, body.trim()]
    );

    const [newRows] = await pool.execute(
      `SELECT
         cc.id,
         cc.complaint_id,
         cc.user_id,
         cc.parent_comment_id,
         cc.body,
         cc.is_edited,
         cc.status,
         cc.created_at,
         cc.updated_at,
         u.name AS user_name,
         u.role AS user_role,
         c.user_id AS complaint_owner_id,
         c.is_anonymous
       FROM complaint_comments cc
       INNER JOIN users u ON u.id = cc.user_id
       INNER JOIN complaints c ON c.id = cc.complaint_id
       WHERE cc.id = ?`,
      [result.insertId]
    );

    // Notify the parent comment author or complaint owner
    const recipientId = parentId
      ? parentOwnerId
      : complaint.user_id;

    if (Number(recipientId) !== Number(req.user.id)) {
      await notifyUsers(
        [recipientId],
        {
          type: "reply",
          message: parentId
            ? "Someone replied to your complaint comment."
            : "Someone commented on your complaint.",
          relatedType: "complaint",
          relatedId: Number(id)
        }
      );
    }

    const comment = buildCommentTree(
      newRows,
      req.user.id
    )[0];

    return res.status(201).json({
      success: true,
      message: parentId
        ? "Reply created successfully."
        : "Comment created successfully.",
      comment
    });
  } catch (error) {
    console.error("Create complaint comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create complaint comment."
    });
  }
}

// UPDATE OWN COMMENT
async function updateComplaintComment(req, res) {
  try {
    const { commentId } = req.params;
    const { body } = req.body;

    if (!isValidId(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID."
      });
    }

    if (typeof body !== "string" || !body.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment body is required."
      });
    }

    if (body.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 5000 characters."
      });
    }

    const [result] = await pool.execute(
      `UPDATE complaint_comments cc
       INNER JOIN complaints c
         ON c.id = cc.complaint_id
       SET cc.body = ?,
           cc.is_edited = 1
       WHERE cc.id = ?
         AND cc.user_id = ?
         AND cc.status = 'published'
         AND c.is_public = 1`,
      [body.trim(), commentId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not allowed to edit it."
      });
    }

    const [rows] = await pool.execute(
      `SELECT
         cc.id,
         cc.complaint_id,
         cc.user_id,
         cc.parent_comment_id,
         cc.body,
         cc.is_edited,
         cc.status,
         cc.created_at,
         cc.updated_at,
         u.name AS user_name,
         u.role AS user_role,
         c.user_id AS complaint_owner_id,
         c.is_anonymous
       FROM complaint_comments cc
       INNER JOIN users u ON u.id = cc.user_id
       INNER JOIN complaints c ON c.id = cc.complaint_id
       WHERE cc.id = ?`,
      [commentId]
    );

    const comment = buildCommentTree(
      rows,
      req.user.id
    )[0];

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      comment
    });
  } catch (error) {
    console.error("Update complaint comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update complaint comment."
    });
  }
}

// DELETE OWN COMMENT (SOFT DELETE)
async function deleteComplaintComment(req, res) {
  try {
    const { commentId } = req.params;

    if (!isValidId(commentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID."
      });
    }

    const [result] = await pool.execute(
      `UPDATE complaint_comments cc
       INNER JOIN complaints c
         ON c.id = cc.complaint_id
       SET cc.status = 'removed'
       WHERE cc.id = ?
         AND cc.user_id = ?
         AND cc.status = 'published'
         AND c.is_public = 1`,
      [commentId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not allowed to delete it."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully."
    });
  } catch (error) {
    console.error("Delete complaint comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete complaint comment."
    });
  }
}

module.exports = {
  getComplaintReaction,
  toggleComplaintReaction,
  getComplaintComments,
  createComplaintComment,
  updateComplaintComment,
  deleteComplaintComment
};