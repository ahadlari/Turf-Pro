const slotService = require('../services/slot.service');
const { formatSlotResponse, formatSlotList } = require('../dto/slot.dto');
const { sendSuccess, sendCreated } = require('../../../shared');

const generateSlots = async (req, res, next) => {
  try {
    const slots = await slotService.generateSlots(req.user.id, req.body);
    return sendCreated(res, formatSlotList(slots), `${slots.length} slots generated successfully.`);
  } catch (error) {
    next(error);
  }
};

const getSlots = async (req, res, next) => {
  try {
    const slots = await slotService.getSlots(req.query);
    return sendSuccess(res, formatSlotList(slots), 'Slots retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

const updateSlotStatus = async (req, res, next) => {
  try {
    const { slotId } = req.params;
    const { status } = req.body;
    const updatedSlot = await slotService.updateSlotStatusByOwner(req.user.id, slotId, status);
    return sendSuccess(res, formatSlotResponse(updatedSlot), `Slot status updated to ${status}.`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateSlots,
  getSlots,
  updateSlotStatus,
};
