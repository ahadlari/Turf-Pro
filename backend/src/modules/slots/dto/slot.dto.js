const formatSlotResponse = (slot) => {
  return {
    id: slot.id,
    turfId: slot.turfId,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    price: slot.price,
    status: slot.status,
  };
};

const formatSlotList = (slots) => {
  return slots.map(formatSlotResponse);
};

module.exports = {
  formatSlotResponse,
  formatSlotList,
};
