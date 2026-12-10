const siteConfig = {
  // restaurant info
  name: "Veni Vidi Vici",
  // the live site's address (no trailing slash), for search engines and
  // link previews; change it here when the domain changes
  url: "https://veni-vidi-vici-restaurant.vercel.app",
  slogan: "Modern Italian. Timeless taste.",
  // used by the footer and by the search-engine data (StructuredData)
  address: { street: "27 Via Roma", city: "Tel Aviv", country: "IL" },

  // opening hours; "label" is shown in the footer, "days" go to search engines
  hours: [
    {
      label: "Sun-Thu",
      days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "12:00",
      closes: "23:00",
    },
    { label: "Fri-Sat", days: ["Friday", "Saturday"], opens: "12:00", closes: "00:00" },
  ],

  // creator of this site (footer credit)
  creator: {
    name: "Ben Kedem",
    url: "https://www.benkedem.co/",
  },
};

export default siteConfig;
