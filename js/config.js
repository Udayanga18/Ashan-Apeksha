/* ==========================================================================
   WEDDING INVITATION – EDITABLE SETTINGS
   Change the values below; you never need to touch app.js or index.html.
   ========================================================================== */

window.WEDDING = {
  /* ---------- Couple ---------- */
  bride: {
    name: "Apeksha Fernando",
    firstName: "Apeksha",
    father: "Mr. Ajith Pushpa Kumara",
    mother: "Mrs. Ramya Gangani",
    photo: "" // e.g. "assets/images/bride.jpg"  (leave "" to show a monogram)
  },
  groom: {
    name: "Ashan Perera",
    firstName: "Ashan",
    father: "Mr. Vivl Perera",
    mother: "Mrs. Shirani Mendis",
    photo: "" // e.g. "assets/images/groom.jpg"
  },

  /* ---------- Date (Sri Lanka time, +05:30) ---------- */
  date: "2027-05-20T10:00:00+05:30",     // used for the countdown & calendar
  endDate: "2027-05-20T16:00:00+05:30",  // used for the calendar entry

  /* ---------- Venues ---------- */
  venues: [
    {
      key: "church",
      label: "Holy Matrimony",
      name: "St. Michael's Church",
      area: "Koralawella",
      time: "10:00 AM",
      mapQuery: "St. Michael's Church Koralawella Moratuwa",
      link: "https://maps.app.goo.gl/29hq5wHfkvx1Fi348"
    },
    {
      key: "reception",
      label: "Wedding Reception",
      name: "Rock House",
      area: "Piliyandala",
      time: "12:30 PM onwards",
      mapQuery: "Rock House Piliyandala",
      link: "https://maps.app.goo.gl/HtsUjeXjKs6Ce22EA"
    }
  ],

  /* ---------- Schedule of Events ----------
     >>> Please update the times to match your actual programme. <<<
     icon: ring | church | camera | glass | music | dinner | heart          */
  schedule: [
    { time: "9:30 AM",  title: "Guests Arrive",            place: "St. Michael's Church, Koralawella", icon: "heart"  },
    { time: "10:00 AM", title: "Holy Matrimony",            place: "St. Michael's Church, Koralawella", icon: "church" },
    { time: "11:30 AM", title: "Blessings & Photographs",   place: "St. Michael's Church, Koralawella", icon: "camera" },
    { time: "12:30 PM", title: "Reception & Welcome Drinks", place: "Rock House, Piliyandala",          icon: "glass"  },
    { time: "1:30 PM",  title: "Grand Entrance & Toast",    place: "Rock House, Piliyandala",           icon: "ring"   },
    { time: "2:00 PM",  title: "Wedding Lunch & Celebrations", place: "Rock House, Piliyandala",        icon: "dinner" }
  ],

  /* ---------- Memories slideshow ----------
     Put your photos in assets/images/ and list them here.                 */
  memories: [
    { src: "assets/images/memory-1.jpg", caption: "Two hearts, one promise" },
    { src: "assets/images/memory-2.jpg", caption: "Where forever begins" },
    { src: "assets/images/memory-3.jpg", caption: "Hand in hand, always" }
  ],

  /* ---------- Optional background music ----------
     e.g. "assets/music/song.mp3" – leave "" for no music button.         */
  music: "",

  /* ---------- Guest Wishes Book (shared online) ----------
     Firebase web-app configuration for live shared wishes.                 */
  firebase: {
    apiKey: "AIzaSyDWVdz7E9aumgAbjmBzYswUgUenrT9NeWY",
    authDomain: "ashan-apeksha-2.firebaseapp.com",
    projectId: "ashan-apeksha-2",
    storageBucket: "ashan-apeksha-2.firebasestorage.app",
    messagingSenderId: "891315364924",
    appId: "1:891315364924:web:abcd6e9e2bb58bc2cd4f39",
    measurementId: "G-0CZLXRZB0X"
  }
};
