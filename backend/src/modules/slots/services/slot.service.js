const { FirestoreRepository, getFirestore } = require('../../../infrastructure/database');
const { NotFoundError, AuthorizationError, BusinessRuleError, COLLECTIONS, SLOT_STATUS } = require('../../../shared');
const { createModuleLogger } = require('../../../infrastructure/logger');

const logger = createModuleLogger('SlotService');
const slotRepository = new FirestoreRepository(COLLECTIONS.SLOTS);
const turfRepository = new FirestoreRepository(COLLECTIONS.TURFS);

class SlotService {
  async _verifyTurfOwnership(ownerId, turfId) {
    const turf = await turfRepository.findById(turfId);
    if (!turf) throw new NotFoundError('Turf not found');
    if (turf.ownerId !== ownerId) {
      throw new AuthorizationError('You do not have permission to manage slots for this turf.');
    }
    return turf;
  }

  // Generates 1-hour slots by default.
  // This is a simplified slot generator. In a real application, you'd handle edge cases 
  // around overlapping slots, existing slots, timezones, etc.
  async generateSlots(ownerId, { turfId, startDate, endDate, startTime, endTime, durationMinutes, priceMultiplier }) {
    const db = getFirestore();
    const turf = await this._verifyTurfOwnership(ownerId, turfId);
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) throw new BusinessRuleError('End date must be after or equal to start date');

    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const basePrice = turf.basePricePerHour;
    const finalPrice = Math.round(basePrice * priceMultiplier * (durationMinutes / 60));

    const generatedSlots = [];
    const batch = getFirestore().batch();

    // Find and delete existing AVAILABLE slots in this date range to prevent duplicates
    const existingSlots = await slotRepository.findMany([
      { field: 'turfId', operator: '==', value: turfId },
      { field: 'date', operator: '>=', value: startDate },
      { field: 'date', operator: '<=', value: endDate }
    ]);

    existingSlots.forEach(slot => {
      if (slot.status === SLOT_STATUS.AVAILABLE) {
        batch.delete(getFirestore().collection(COLLECTIONS.SLOTS).doc(slot.id));
      }
    });
    
    // Iterate through dates
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateString = d.toISOString().split('T')[0];
      
      // Iterate through times in the day
      let currentMin = startHour * 60 + startMin;
      const endTotalMin = endHour * 60 + endMin;

      while (currentMin + durationMinutes <= endTotalMin) {
        const sHour = Math.floor(currentMin / 60).toString().padStart(2, '0');
        const sMin = (currentMin % 60).toString().padStart(2, '0');
        
        const nextMin = currentMin + durationMinutes;
        const eHour = Math.floor(nextMin / 60).toString().padStart(2, '0');
        const eMin = (nextMin % 60).toString().padStart(2, '0');

        const slotTimeStart = `${sHour}:${sMin}`;
        const slotTimeEnd = `${eHour}:${eMin}`;

        // Create document reference
        const slotRef = getFirestore().collection(COLLECTIONS.SLOTS).doc();
        
        const slotData = {
          id: slotRef.id,
          turfId,
          date: dateString,
          startTime: slotTimeStart,
          endTime: slotTimeEnd,
          price: finalPrice,
          status: SLOT_STATUS.AVAILABLE,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        batch.set(slotRef, slotData);
        generatedSlots.push(slotData);

        currentMin += durationMinutes;
      }
    }

    // Commit the batch
    if (generatedSlots.length > 0) {
      await batch.commit();
      logger.info(`Generated ${generatedSlots.length} slots for turf ${turfId}`);
    }

    return generatedSlots;
  }

  async getSlots(filters) {
    const { turfId, date, startDate, endDate, status } = filters;
    
    const conditions = [['turfId', '==', turfId]];
    
    if (date) {
      conditions.push(['date', '==', date]);
    } else if (startDate && endDate) {
      // Note: Firestore can only do range filters on one field.
      // So if we query range on date, we can't do inequality on anything else easily.
      conditions.push(['date', '>=', startDate]);
      conditions.push(['date', '<=', endDate]);
    }
    
    if (status) {
      conditions.push(['status', '==', status]);
    }

    // We don't paginate slots because typically a UI requests a specific week/day
    // which results in a bounded number of slots (< 100).
    const slots = await slotRepository.findMany(conditions);
    
    // Sort by date and startTime
    return slots.sort((a, b) => {
      if (a.date === b.date) {
        return a.startTime.localeCompare(b.startTime);
      }
      return a.date.localeCompare(b.date);
    });
  }

  async updateSlotStatusByOwner(ownerId, slotId, status) {
    const slot = await slotRepository.findById(slotId);
    if (!slot) throw new NotFoundError('Slot not found');
    
    await this._verifyTurfOwnership(ownerId, slot.turfId);
    
    if (slot.status === SLOT_STATUS.BOOKED) {
      throw new BusinessRuleError('Cannot modify a booked slot.');
    }

    const updatedSlot = await slotRepository.update(slotId, { status });
    logger.info(`Slot ${slotId} status updated to ${status} by owner ${ownerId}`);
    return updatedSlot;
  }

  // Used by Booking engine to temporarily hold a slot during payment
  async holdSlotForBooking(slotId, customerId) {
    const db = getFirestore();
    // This requires a Firestore transaction in a real implementation
    // to prevent race conditions when two users click book at exact same time.
    return await getFirestore().runTransaction(async (transaction) => {
      const slotRef = getFirestore().collection(COLLECTIONS.SLOTS).doc(slotId);
      const slotDoc = await transaction.get(slotRef);
      
      if (!slotDoc.exists) throw new NotFoundError('Slot not found');
      
      const slot = slotDoc.data();
      if (slot.status !== SLOT_STATUS.AVAILABLE) {
        throw new BusinessRuleError(`Slot is not available. Current status: ${slot.status}`);
      }

      transaction.update(slotRef, {
        status: SLOT_STATUS.HELD,
        heldBy: customerId,
        heldAt: new Date(),
        updatedAt: new Date(),
      });

      return { ...slot, status: SLOT_STATUS.HELD, heldBy: customerId };
    });
  }
}

module.exports = new SlotService();
