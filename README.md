# Creating a mobile app for the game EA NHL 27

---

## The original idea

These are the notes the app started from. Some details changed while building it; [What the app does](#what-the-app-does) describes the app as it is now.

In the EA NHL game franchise mode: - You play as the GM of your team. - During the offseason you don't have access to the lines you've created and can only look at contracts - For me this is particularly frustrating as sometimes I'm unsure of what players I need to sign again to ensure my lines are about the same or who can be replaced - As well during the draft you'll have a certain amount of picks. It will tell you what pick number you have (eg. #87 3rd round) But then when you go to the 3rd round you don't know which number that is because in the round screen it relists the picks as 1 - 32/33. Which is simple enough math but just a little annoying.

I want to create an app that can handle some of these little annoyances to make my gaming experience a bit smoother.

In summary I want to create an easy way to save the lineups you've created for easy viewing and updating.
As well as math out the exact pick in the draft round that you have or want to trade for. (eg if you're looking to trade for the 116th pick which round is it in and what draft pick is it within that round (1-32/33)).

The user will have to add their players to their team and manually update it when they drop a player or add a player.

We'll typically have it so that the default will be 13 forwards, 7 defense, and 2 goalies.

We'll also have this for both an NHL team and AHL team

Optionality to add more players to any of the sections.

Players can be listed by their specific lines - For forwards 4 lines consisting of a Left Wing (LW), Center (C), and Right Wing(RW) then an extra slot for 13th forward - For defense 3 lines consisting of a Left Defense (LD), Right Defense (RD) then an extra slot for 7th defense - For goalies Starter (Strt), and Backup (Bckp)

Or Players can be grouped by their role.

3 Power play lines
5 players and players are given positions

3 Penalty kill lines
4 players and players are given positions

---

## What the app does

**Hockey Companion** is a phone app for keeping track of an EA NHL franchise outside the game. Everything is saved on the phone; there are no accounts and nothing is sent to a server.

### Franchises

- Keep as many franchises (saves) as you like, each with a team name, optional city and league size (32 teams, or 33 if you created a custom team).
- Give each franchise team colours: pick from preset colour pairs or choose your own. The franchise's header, buttons and highlights use them.
- A notes panel in each franchise's header holds anything else you want to remember, like re-signings or trade ideas.
- **Start new season** (on Lineups or Scouting) makes every player and prospect a year older, starts overall changes over, and unchecks the scouting reminders.

### Lineups

- Separate NHL and AHL teams, each viewed by **Lines** or by **Special teams**.
- Lines: 4 forward lines (LW–C–RW), 3 defense pairs (LD–RD), a starter and backup goalie, and extras under each group. New franchises start with empty slots ready to fill.
- Special teams: 2 power play units of 5 and 2 four-man power play units, plus 3 penalty kill units of 4 and 3 three-man penalty kill units, each with set spots.
- Players have a position with an optional secondary one (shown as e.g. LD/RD), an overall, an age, and a potential with how sure you are of it (Low, Med, High or Exact).
- When a player's overall changes, a ▲ or ▼ shows how much it moved this season, and their edit form lists their previous overalls.
- Tap a player for their details at a glance.
- Edit mode: tap a slot to fill it or swap players, add, edit or release players, and send players down to the AHL or call them up.

### Drafts

- A pick calculator that turns an overall pick (e.g. #87) into its round and pick in that round, and back, for 32- or 33-team leagues.
- Draft classes with your picks and the prospects you're watching. Prospects can be linked to a pick, and signing a prospect adds them to your team.
- Prospects have the same details as players, and an **All prospects** list shows every class's prospects together.

### Scouting

- Up to 20 scouts, each assigned to an area within a scouting region (for example the OHL in the CHL), with an overall grade and an A+ to D- grade for each area.
- A checklist of scouting reminders by in-game date, with the next unchecked one highlighted and a final deadline marked.

### Built with

Expo and React Native with TypeScript, Expo Router for navigation, NativeWind for styling, and SQLite on the device for storage.

---

## Installing the app (Android)

The app is called **Hockey Companion**. It isn't on the Play Store; it's installed from an APK built with EAS Build. Builds live in the owner's Expo account, so you need to be signed in to download one.

### Download the latest build

1. On your phone, sign in at [expo.dev](https://expo.dev) and open the **hockey-companion** project.
2. Go to **Builds** and open the newest Android build.
3. Tap **Install** (or scan the build's QR code from another screen) to download the `.apk`.
4. Open the downloaded file and allow installing from this source when Android asks. Android warns that the app didn't come from the Play Store; accept it to finish installing.

### Make a new build

From `NHL_App/nhl_app`:

```
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

The build runs in Expo's cloud. When it finishes, it prints a link and QR code for the new APK, and the build also appears in the project's **Builds** list.

### Updating

Install the new APK over the existing app. **Don't uninstall first**: uninstalling deletes your saved franchises. Your data is kept as long as the package ID (`com.hoangjustin98.hockeycompanion`) and the Expo signing key stay the same.

---

## License and disclaimer

Hockey Companion, including its icon, is released under the [MIT License](LICENSE): you're free to use, change and share it as long as you keep the copyright notice.

Hockey Companion is a fan-made tool. It is not affiliated with or endorsed by Electronic Arts, the NHL or the AHL. EA, NHL and the other league names are trademarks of their owners and are used only to say what the app works with.

---
