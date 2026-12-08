# Apeksha & Ashan – Interactive Wedding Invitation

A single-page, mobile-friendly wedding invitation with:

| Section | What it does |
|---|---|
| Opening envelope | Guests tap the gold seal to open the invitation. Falling petals follow. |
| Save the Date | Names, date, live countdown, **Add to Google Calendar** and Apple/Outlook (.ics) buttons |
| Bride & Groom | Names and parents (add photos if you like) |
| Schedule of Events | Animated timeline |
| Memories | Auto-playing slideshow (swipe, arrows, dots, keyboard) |
| Venue Information | Church and reception cards with embedded maps, "View on Map" and "Directions" |
| Guest's Wishes Book | Guests post wishes that **everyone** can see, updated live |

---

## 1. Edit the details

Everything you'd normally change is in **`js/config.js`**:

- **Schedule times**: the times there are placeholders. Please change them to your real programme.
- **Photos**: copy your photos into `assets/images/` and list them under `memories`.
  To show photos of the bride and groom, set `bride.photo` / `groom.photo`.
- **Music** (optional): add an mp3 to `assets/music/` and set `music: "assets/music/your-song.mp3"`.
  A small music button will appear, and the song starts when the envelope is opened.

## 2. Preview locally with a shared Guest's Wishes Book

On Windows, run the included local server (no extra software needed):

```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```

It opens `http://localhost:8080/` and saves wishes to `data/wishes.json` so different browsers and tabs share the **Guest's Wishes Book** live.

## 3. Turn on the online Guest's Wishes Book for all guests (free, ~10 minutes)

When deployed to a static host without a backend, the guest book defaults to **preview mode** (wishes stored on the visitor's own device). To let **every guest worldwide** see every wish, connect a free Firebase project:

1. Go to <https://console.firebase.google.com> → **Add project** (Google Analytics is optional).
2. In the project, open **Build → Firestore Database → Create database**,
   pick a location (e.g. `asia-south1`) and start in **production mode**.
3. Open the **Rules** tab, replace everything with the contents of [`firestore.rules`](firestore.rules), and click **Publish**.
4. Go to **Project settings (⚙) → General → Your apps → Web (`</>`)**, register an app
   (any nickname, no hosting needed) and copy the `firebaseConfig` values.
5. Paste them into the `firebase: { ... }` block in `js/config.js`.

That's it. Wishes now sync live for all guests.
To **remove an unwanted wish**, open Firestore in the Firebase Console → `wishes` collection → delete the document.

## 4. Publish the invitation online (free)

Pick any static host and upload `index.html`, `css/`, `js/`, and `assets/`:

- **Netlify Drop**: <https://app.netlify.com/drop> – drag and drop the folder.
- **Firebase Hosting**: `npm i -g firebase-tools`, then `firebase init hosting` and `firebase deploy`.
- **GitHub Pages**, **Cloudflare Pages**, **Vercel**, etc.

### Personalised links
Add `?to=Name` to the link to greet a guest by name on the envelope, e.g.

```
https://your-site.netlify.app/?to=Uncle%20Sunil%20%26%20Family
```

## File structure

```
index.html          page markup
css/style.css       design and animations
js/config.js        ← all editable details
js/app.js           behaviour (countdown, slideshow, wishes, ...)
firestore.rules     security rules for the wishes book
assets/images/      artwork and photos
```
