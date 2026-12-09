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
  date: "2027-05-20T15:00:00+05:30",     // used for the countdown & calendar
  endDate: "2027-05-20T23:45:00+05:30",  // used for the calendar entry

  /* ---------- Venues ---------- */
  venues: [
    {
      key: "church",
      label: "Holy Matrimony",
      name: "St. Michael's Church",
      area: "Koralawella",
      time: "3.00 p.m",
      mapQuery: "St. Michael's Church Koralawella Moratuwa",
      link: "https://maps.app.goo.gl/29hq5wHfkvx1Fi348"
    },
    {
      key: "reception",
      label: "Wedding Reception",
      name: "Rock House",
      area: "Piliyandala",
      time: "5.30 p.m onwards",
      mapQuery: "Rock House Piliyandala",
      link: "https://maps.app.goo.gl/HtsUjeXjKs6Ce22EA"
    }
  ],

  /* ---------- Schedule of Events ----------
     icon: ring | church | camera | glass | music | dinner | heart          */
  schedule: [
    { time: "2.45 p.m",  title: "Guests Arrive",              place: "St. Michael's Church, Koralawella",              icon: "heart"  },
    { time: "3.00 p.m",  title: "Holy Matrimony",             place: "St. Michael's Church, Koralawella",              icon: "church" },
    { time: "5.30 p.m",  title: "Reception & Welcome Drinks", place: "Rock House, Piliyandala",                      icon: "glass"  },
    { time: "6.00 p.m",  title: "Grand Entrance & Toast",     place: "Rock House, Piliyandala",                      icon: "ring"   },
    { time: "8.30 p.m",  title: "Opening Of Dinner Buffet",   place: "Rock House, Piliyandala",                      icon: "dinner" },
    { time: "9.00 p.m",  title: "Dancing Floor Opening",      place: "Rock House, Piliyandala",                      icon: "music"  },
    { time: "11.45 p.m", title: "Newlyweds’ Exit",            place: "Rock House, Piliyandala to their new Beginning", icon: "heart"  }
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
