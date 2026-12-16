// Whose listings count as "My listings": the name on Adnan's MLS® member profile.
// Set MY_AGENT_NAMES (comma-separated) to change it, e.g. if a co-listing partner should be included.
export function myAgentNames() {
  return (process.env.MY_AGENT_NAMES?.trim() || "Adnan Shaben")
    .split(",")
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);
}
