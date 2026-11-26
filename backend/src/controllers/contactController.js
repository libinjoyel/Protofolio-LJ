import { addContactMessage, getContactMessages } from "../models/portfolioStore.js";

export const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (!name || !email || !message) {
      res.status(400).json({ error: "Name, email, and message are required" });
      return;
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address" });
      return;
    }

    const created = await addContactMessage({
      name: name.trim(),
      email: email.trim(),
      subject: (subject || "General Inquiry").trim(),
      message: message.trim(),
    });

    res.status(201).json({
      message: "Thank you! Your message has been received. Libin will get back to you shortly.",
      contact: created,
    });
  } catch (error) {
    console.error("Error submitting contact message:", error);
    res.status(500).json({ error: "Failed to submit contact message" });
  }
};

export const getMessages = async (_req, res) => {
  try {
    const messages = await getContactMessages();
    res.json(messages);
  } catch (error) {
    console.error("Error fetching contact messages:", error);
    res.status(500).json({ error: "Failed to fetch contact messages" });
  }
};
