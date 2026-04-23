/**
 * room.controller.js — Room management controller
 * 
 * Handles CRUD operations for rooms, join/leave logic,
 * member approval/rejection, and room-level actions.
 */

const { Room, User, UserRoom, Category, Expense, SpendItem, SpendMember, Notification } = require('../models');
const { generateUniqueJoinCode } = require('../utils/joinCode');
const { createDefaultCategories } = require('../seeders/defaultCategories');
const { calculateNetSettlement } = require('../utils/splitCalc');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * GET /api/rooms
 * Get all rooms the logged-in user is part of
 */
const getMyRooms = async (req, res) => {
  try {
    const userRooms = await UserRoom.findAll({
      where: {
        user_id: req.user.id,
        status: { [Op.in]: ['active', 'pending'] },
      },
      include: [
        {
          model: Room,
          as: 'room',
          include: [
            {
              model: UserRoom,
              as: 'userRooms',
              where: { status: 'active' },
              required: false,
              attributes: ['id'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });

    const rooms = userRooms.map((ur) => ({
      id: ur.room.id,
      name: ur.room.name,
      city: ur.room.city,
      area: ur.room.area,
      max_members: ur.room.max_members,
      rent_per_person: ur.room.rent_per_person,
      join_code: ur.role === 'admin' ? ur.room.join_code : undefined,
      role: ur.role,
      status: ur.status,
      member_count: ur.room.userRooms ? ur.room.userRooms.length : 0,
      joined_at: ur.joined_at,
    }));

    return res.status(200).json({
      success: true,
      data: { rooms },
    });
  } catch (error) {
    console.error('Get My Rooms Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms.',
    });
  }
};

/**
 * POST /api/rooms
 * Create a new room. Auto-assign user as Admin. Auto-create default categories.
 */
const createRoom = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { name, city, area, max_members, rent_per_person } = req.body;

    // Validate required fields
    if (!name || !city || !area || !max_members) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'Name, city, area, and max_members are required',
      });
    }

    // Generate unique join code
    const join_code = await generateUniqueJoinCode();

    // Create the room
    const room = await Room.create(
      {
        name,
        city,
        area,
        max_members: parseInt(max_members),
        rent_per_person: rent_per_person ? parseFloat(rent_per_person) : null,
        join_code,
        created_by: req.user.id,
      },
      { transaction: t }
    );

    // Create the UserRoom record — creator becomes Admin
    await UserRoom.create(
      {
        user_id: req.user.id,
        room_id: room.id,
        role: 'admin',
        status: 'active',
        can_add_spends: true,
        can_create_category: true,
        can_view_all_spends: true,
        joined_at: new Date(),
      },
      { transaction: t }
    );

    await t.commit();

    // Create default categories (outside transaction for simplicity)
    await createDefaultCategories(room.id, req.user.id);

    return res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: {
        room: {
          id: room.id,
          name: room.name,
          city: room.city,
          area: room.area,
          max_members: room.max_members,
          rent_per_person: room.rent_per_person,
          join_code: room.join_code,
        },
      },
    });
  } catch (error) {
    await t.rollback();
    console.error('Create Room Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create room.',
    });
  }
};

/**
 * GET /api/rooms/:id
 * Get room details
 */
const getRoomById = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Category,
          as: 'categories',
        },
      ],
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    // Get member count
    const memberCount = await UserRoom.count({
      where: { room_id: room.id, status: 'active' },
    });

    // Get pending requests count (for admin)
    const pendingCount = await UserRoom.count({
      where: { room_id: room.id, status: 'pending' },
    });

    return res.status(200).json({
      success: true,
      data: {
        room: {
          ...room.toJSON(),
          member_count: memberCount,
          pending_count: pendingCount,
          user_role: req.userRoom.role,
          join_code: req.userRoom.role === 'admin' ? room.join_code : undefined,
        },
      },
    });
  } catch (error) {
    console.error('Get Room Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch room details.',
    });
  }
};

/**
 * PUT /api/rooms/:id
 * Edit room info (Admin only)
 */
const updateRoom = async (req, res) => {
  try {
    const { name, city, area, max_members, rent_per_person } = req.body;
    const room = await Room.findByPk(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    if (name) room.name = name;
    if (city) room.city = city;
    if (area) room.area = area;
    if (max_members) room.max_members = parseInt(max_members);
    if (rent_per_person !== undefined) {
      room.rent_per_person = rent_per_person ? parseFloat(rent_per_person) : null;
    }

    await room.save();

    return res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      data: { room },
    });
  } catch (error) {
    console.error('Update Room Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update room.',
    });
  }
};

/**
 * DELETE /api/rooms/:id
 * Delete room and all related data (Admin only)
 */
const deleteRoom = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const roomId = req.params.id;

    // Delete in order: SpendMembers → SpendItems → Expenses → Categories → Notifications → UserRooms → Room
    const expenses = await Expense.findAll({ where: { room_id: roomId }, attributes: ['id'] });
    const expenseIds = expenses.map((e) => e.id);

    if (expenseIds.length > 0) {
      const spendItems = await SpendItem.findAll({
        where: { expense_id: { [Op.in]: expenseIds } },
        attributes: ['id'],
      });
      const spendItemIds = spendItems.map((si) => si.id);

      if (spendItemIds.length > 0) {
        await SpendMember.destroy({
          where: { spend_item_id: { [Op.in]: spendItemIds } },
          transaction: t,
        });
      }

      await SpendItem.destroy({
        where: { expense_id: { [Op.in]: expenseIds } },
        transaction: t,
      });
    }

    await Expense.destroy({ where: { room_id: roomId }, transaction: t });
    await Category.destroy({ where: { room_id: roomId }, transaction: t });
    await Notification.destroy({ where: { room_id: roomId }, transaction: t });
    await UserRoom.destroy({ where: { room_id: roomId }, transaction: t });
    await Room.destroy({ where: { id: roomId }, transaction: t });

    await t.commit();

    return res.status(200).json({
      success: true,
      message: 'Room and all related data deleted successfully',
    });
  } catch (error) {
    await t.rollback();
    console.error('Delete Room Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete room.',
    });
  }
};

/**
 * POST /api/rooms/join
 * Join a room with a join code. Creates UserRoom with status=pending.
 */
const joinRoom = async (req, res) => {
  try {
    const { join_code } = req.body;

    if (!join_code) {
      return res.status(400).json({
        success: false,
        message: 'Join code is required',
      });
    }

    // Find room by join code
    const room = await Room.findOne({ where: { join_code: join_code.toUpperCase() } });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Invalid join code. No room found.',
      });
    }

    // Check if user is already a member
    const existingMembership = await UserRoom.findOne({
      where: { user_id: req.user.id, room_id: room.id },
    });

    if (existingMembership) {
      if (existingMembership.status === 'active') {
        return res.status(409).json({
          success: false,
          message: 'You are already a member of this room',
        });
      }
      if (existingMembership.status === 'pending') {
        return res.status(409).json({
          success: false,
          message: 'Your join request is already pending',
        });
      }
      // If removed, allow re-join
      if (existingMembership.status === 'removed') {
        existingMembership.status = 'pending';
        existingMembership.joined_at = null;
        await existingMembership.save();

        // Notify admin
        await Notification.create({
          user_id: room.created_by,
          room_id: room.id,
          type: 'join_request',
          message: `${req.user.name} has requested to rejoin ${room.name}`,
          reference_id: req.user.id,
          reference_type: 'user',
        });

        return res.status(200).json({
          success: true,
          message: 'Join request sent. Waiting for admin approval.',
          data: { room_name: room.name },
        });
      }
    }

    // Check max members
    const activeCount = await UserRoom.count({
      where: { room_id: room.id, status: 'active' },
    });

    if (activeCount >= room.max_members) {
      return res.status(409).json({
        success: false,
        message: 'This room is full. Maximum members reached.',
      });
    }

    // Create pending membership
    await UserRoom.create({
      user_id: req.user.id,
      room_id: room.id,
      role: 'roommate',
      status: 'pending',
    });

    // Notify the admin
    await Notification.create({
      user_id: room.created_by,
      room_id: room.id,
      type: 'join_request',
      message: `${req.user.name} has requested to join ${room.name}`,
      reference_id: req.user.id,
      reference_type: 'user',
    });

    return res.status(200).json({
      success: true,
      message: 'Join request sent. Waiting for admin approval.',
      data: { room_name: room.name },
    });
  } catch (error) {
    console.error('Join Room Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to join room.',
    });
  }
};

/**
 * POST /api/rooms/:id/approve/:userId
 * Approve a join request (Admin only)
 */
const approveJoinRequest = async (req, res) => {
  try {
    const { id: roomId, userId } = req.params;

    const userRoom = await UserRoom.findOne({
      where: { user_id: userId, room_id: roomId, status: 'pending' },
    });

    if (!userRoom) {
      return res.status(404).json({
        success: false,
        message: 'No pending join request found for this user',
      });
    }

    userRoom.status = 'active';
    userRoom.joined_at = new Date();
    await userRoom.save();

    // Get room name for notification
    const room = await Room.findByPk(roomId);

    // Notify the user
    await Notification.create({
      user_id: parseInt(userId),
      room_id: parseInt(roomId),
      type: 'join_approved',
      message: `Your request to join ${room.name} has been approved!`,
      reference_id: parseInt(roomId),
      reference_type: 'room',
    });

    return res.status(200).json({
      success: true,
      message: 'Join request approved',
    });
  } catch (error) {
    console.error('Approve Join Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to approve join request.',
    });
  }
};

/**
 * POST /api/rooms/:id/reject/:userId
 * Reject a join request (Admin only)
 */
const rejectJoinRequest = async (req, res) => {
  try {
    const { id: roomId, userId } = req.params;

    const userRoom = await UserRoom.findOne({
      where: { user_id: userId, room_id: roomId, status: 'pending' },
    });

    if (!userRoom) {
      return res.status(404).json({
        success: false,
        message: 'No pending join request found for this user',
      });
    }

    userRoom.status = 'removed';
    await userRoom.save();

    // Get room name for notification
    const room = await Room.findByPk(roomId);

    // Notify the user
    await Notification.create({
      user_id: parseInt(userId),
      room_id: parseInt(roomId),
      type: 'join_rejected',
      message: `Your request to join ${room.name} was not approved`,
      reference_id: parseInt(roomId),
      reference_type: 'room',
    });

    return res.status(200).json({
      success: true,
      message: 'Join request rejected',
    });
  } catch (error) {
    console.error('Reject Join Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reject join request.',
    });
  }
};

/**
 * POST /api/rooms/:id/remove/:userId
 * Remove an active member from the room (Admin only)
 */
const removeMember = async (req, res) => {
  try {
    const { id: roomId, userId } = req.params;

    // Can't remove yourself (admin)
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove yourself from the room',
      });
    }

    const userRoom = await UserRoom.findOne({
      where: { user_id: userId, room_id: roomId, status: 'active' },
    });

    if (!userRoom) {
      return res.status(404).json({
        success: false,
        message: 'Member not found in this room',
      });
    }

    // Can't remove another admin
    if (userRoom.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot remove an admin from the room',
      });
    }

    userRoom.status = 'removed';
    await userRoom.save();

    // Get room name for notification
    const room = await Room.findByPk(roomId);

    // Notify the removed user
    await Notification.create({
      user_id: parseInt(userId),
      room_id: parseInt(roomId),
      type: 'member_removed',
      message: `You have been removed from ${room.name}`,
      reference_id: parseInt(roomId),
      reference_type: 'room',
    });

    return res.status(200).json({
      success: true,
      message: 'Member removed from room',
    });
  } catch (error) {
    console.error('Remove Member Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove member.',
    });
  }
};

/**
 * GET /api/rooms/:id/settlement
 * Get net settlement balances between all members
 */
const getSettlement = async (req, res) => {
  try {
    const settlements = await calculateNetSettlement(req.params.id);

    return res.status(200).json({
      success: true,
      data: { settlements },
    });
  } catch (error) {
    console.error('Get Settlement Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to calculate settlement.',
    });
  }
};

/**
 * POST /api/rooms/:id/regenerate-code
 * Regenerate join code for the room (Admin only)
 */
const regenerateJoinCode = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found',
      });
    }

    room.join_code = await generateUniqueJoinCode();
    await room.save();

    return res.status(200).json({
      success: true,
      message: 'Join code regenerated',
      data: { join_code: room.join_code },
    });
  } catch (error) {
    console.error('Regenerate Code Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to regenerate join code.',
    });
  }
};

module.exports = {
  getMyRooms,
  createRoom,
  getRoomById,
  updateRoom,
  deleteRoom,
  joinRoom,
  approveJoinRequest,
  rejectJoinRequest,
  removeMember,
  getSettlement,
  regenerateJoinCode,
};
