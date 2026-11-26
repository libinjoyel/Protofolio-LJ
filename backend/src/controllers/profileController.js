import { getProfile as fetchProfile, updateProfile as saveProfile } from "../models/portfolioStore.js";

export const getProfile = async (_req, res) => {
  try {
    const profile = await fetchProfile();
    res.json(profile);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updated = await saveProfile(req.body || {});
    res.json({
      message: "Profile updated successfully",
      profile: updated,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
};
