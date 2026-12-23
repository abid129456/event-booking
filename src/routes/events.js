const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

const router = express.Router();

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

router.post('/', async (req, res) => {
  const { title, date, totalSeats } = req.body;
  const parsedDate = new Date(date);

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ message: 'title must be a non-empty string' });
  }
  if (date === undefined || date === null || date === '' || Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ message: 'date must be a valid date' });
  }
  if (!Number.isInteger(totalSeats) || totalSeats < 1) {
    return res.status(400).json({ message: 'totalSeats must be an integer greater than or equal to 1' });
  }

  try {
    const event = await Event.create({ title: title.trim(), date: parsedDate, totalSeats });
    return res.status(201).json({ event });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create event' });
  }
});

router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    return res.status(200).json({ events });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to retrieve events' });
  }
});

router.post('/:id/book', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: 'Event not found' });
  }

  const { name, email } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ message: 'name must be a non-empty string' });
  }
  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    return res.status(400).json({ message: 'email must be valid' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  try {
    const existingBooking = await Booking.findOne({ event: id, email: normalizedEmail });
    if (existingBooking) {
      return res.status(409).json({ message: 'This email has already booked this event' });
    }

    const event = await Event.findOneAndUpdate(
      { _id: id, $expr: { $lt: ['$bookedSeats', '$totalSeats'] } },
      { $inc: { bookedSeats: 1 } },
      { new: true }
    );

    if (!event) {
      const exists = await Event.exists({ _id: id });
      if (!exists) return res.status(404).json({ message: 'Event not found' });
      return res.status(409).json({ message: 'This event is full' });
    }

    try {
      const booking = await Booking.create({ event: event._id, name: name.trim(), email: normalizedEmail });
      return res.status(201).json({
        booking,
        remainingSeats: event.totalSeats - event.bookedSeats,
      });
    } catch (error) {
      if (error && error.code === 11000) {
        await Event.updateOne({ _id: event._id, bookedSeats: { $gt: 0 } }, { $inc: { bookedSeats: -1 } });
        return res.status(409).json({ message: 'This email has already booked this event' });
      }
      await Event.updateOne({ _id: event._id, bookedSeats: { $gt: 0 } }, { $inc: { bookedSeats: -1 } });
      return res.status(500).json({ message: 'Failed to create booking' });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Failed to book event' });
  }
});

module.exports = router;
