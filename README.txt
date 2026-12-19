KALYE AT KULTURA RADYO — SETUP GUIDE
====================================

WHAT YOU HAVE
-------------
A static multi-page site (HTML + CSS + JS) for the radio station and community:
  - Live radio player bar (simulated AutoDJ rotation, or a real Icecast/AzuraCast stream URL)
  - Weekly program schedule
  - Community feed (posts, likes, reports, announcements, groups with their
    own member discussions)
  - Gigs & events with RSVP
  - Partners page (partners.html) listing station partners, with logos, links,
    featured partners, and an admin-managed directory
  - Member profiles with avatar/cover upload, bio, links, DJ "Go live" button
  - Admin control room with analytics dashboard (members, posts, likes, RSVPs,
    14-day posting chart, engagement stats, top posts, active members, role
    breakdown, RSVP list, group sizes), stream settings, moderation queue,
    partners manager, users/roles, spam controls
  - Developer role and a system access term (in days or months). When the term
    ends the whole site and radio pause; only the developer sees the Reactivate
    button. Only admin and developer can see the remaining days.
  - Kick and ban (Control room > Users): Kick removes a user from every group and
    signs them out for 1 hour to 30 days. Ban is permanent until lifted and also
    blocks that email from signing up again. Admins can act on members and DJs;
    only the developer can act on admins/developers. Reasons are shown at login.
  - Contents page (contents.html): short films, music and events. DJs and admins
    publish items (YouTube links get a thumbnail automatically); upcoming gigs
    from the Events page also appear under the Events filter.
  - Light/dark theme and responsive mobile layout

Every page reads and writes live Supabase data. There is no demo mode or
sample accounts: without the database below, the site shows a setup page.

The site is already wired to your Supabase project in app.js:
  URL : https://ubfbyghvfhuwfyqeneof.supabase.co
  Key : sb_publishable_qXHFind85y2mTpS2XgdpKg_pIE9FE8i  (publishable/anon key - safe in the browser)
Never put a service_role key in app.js or anywhere in the browser.


NOTE: if the database already exists, run the updated schema.sql again once. It is
safe to re-run and adds kick/ban and the contents table.

STEP 1 - CREATE THE DATABASE (REQUIRED FOR LOGIN)
-------------------------------------------------
Right now the site shows a "One last step" setup page because the Supabase
tables do not exist yet. A publishable key cannot create tables, so run this
once:

  1. Open https://supabase.com/dashboard/project/ubfbyghvfhuwfyqeneof/sql/new
     (or your Supabase project > SQL Editor > New query).
  2. Open schema.sql from this folder, copy ALL of it, paste it into the editor.
  3. Press Run. It should finish with "Success".
  4. Refresh the website. The setup page should be replaced by the real site.

schema.sql is idempotent: you can run it again safely (run the UPDATED file if
you already set up an older version - it adds the developer role and access
term columns without resetting an existing expiry date, and upgrades an
older access_months column to access_amount + access_unit; it also adds the
partners table and the partners storage bucket, plus the group_posts table for
group discussions). It creates:
  - tables: profiles, posts, post_likes, post_reports, groups, group_members,
    group_posts, events, event_rsvps, partners, station
  - row-level security + grants so the publishable key can only do allowed actions
  - a trigger that creates a profile on every new sign-up, plus an
    ensure_profile() fallback for accounts created before the schema existed
  - server-side rules: 3 posts per minute rate limit, blocked words spam filter,
    no links from new members, two reports auto-hide a post, only DJs/admins/
    developer can go live, role guards, group posts only from members of that
    group with the same spam/link/rate rules (5 per minute), and all writes
    pause while the access term is expired
  - developer-only RPC set_access_term(p_amount, p_unit) that restarts the
    access term from now() for 1-60 months or 1-365 days, stored on the single
    station row
  - storage buckets "avatars" and "covers" (public read, each member uploads
    only to their own folder) and "partners" (public read, only admins and the
    developer can upload partner logos)
  - 4 starter community groups and the single station settings row


STEP 2 - TURN OFF EMAIL CONFIRMATION, SIGN UP, AND MAKE YOURSELF ADMIN
----------------------------------------------------------------------
  1. Turn OFF email confirmation in Supabase BEFORE signing up:
     Supabase Dashboard > Authentication > Sign In / Providers > Email >
     turn OFF "Confirm email" and click Save.
     Direct link:
     https://supabase.com/dashboard/project/ubfbyghvfhuwfyqeneof/auth/providers
     This is a dashboard-only setting; the site has no "check your inbox"
     step. With it OFF, sign-up logs the member in immediately. Supabase
     turns it ON by default, so do this once. If it is still ON, sign-up
     shows "Your account was created, but email confirmation is still
     turned on in Supabase..." and login for an unconfirmed account shows
     "Email confirmation is still turned on in Supabase...".

  2. Open the site and click Join, then create your account.
     You are logged in right away and taken to profile editing.

  3. In Supabase > SQL Editor, run this with YOUR email:

       update public.profiles set role = 'admin'
       where id = (select id from auth.users where email = 'you@example.com');

     Make a DJ the same way, replacing 'admin' with 'dj'.
     After that you can also change roles from Admin > Users.

  4. Create the developer account (recommended with a separate email you keep
     private). Sign up with it on the site, then run:

       update public.profiles set role = 'developer'
       where id = (select id from auth.users where email = 'dev@example.com');

     Only the developer can assign the developer role or edit developer
     accounts. Admins (and the developer) can change other roles from
     Admin > Users; nobody can change their own role.

  Note: If new sign-ups fail with "Database error saving new user", the
  schema.sql step has not been run yet. Run it, then try again.

  For password reset links to land on the right page, add your site to
  Authentication > URL Configuration:
      Site URL      : https://your-site.example.com/
      Redirect URLs : https://your-site.example.com/index.html
                      http://localhost:4173/index.html   (for local testing)


STEP 3 - STREAM URL (OPTIONAL)
------------------------------
By default the player shows a simulated AutoDJ rotation. To play a real stream:
  1. Log in as an admin, open Admin > Radio stream.
  2. Enter your Icecast/AzuraCast mount URL (for example
     https://stream.yourstation.com/live.mp3) and Save stream settings.
  3. Press play anywhere. A URL containing "example." is treated as a placeholder
     and keeps the simulated player.
The "Now playing" titles remain simulated until you connect the station's real
Now Playing API.


STEP 4 - PUBLISH
----------------
Upload this folder to any static host: Netlify, Vercel, Cloudflare Pages,
GitHub Pages, or ordinary shared hosting. No build step is needed.
Keep all of these together in the same folder:
  index.html, schedule.html, community.html, events.html, partners.html,
  about.html, profile.html, admin.html, styles.css, app.js
Also keep schema.sql if you want the "Download schema.sql" button on the setup
page to work (it contains no secrets). README.txt is optional in production.
For local testing, run any static file server in this folder and open
http://localhost:PORT/index.html


ACCESS TERM, DEVELOPER, AND ANALYTICS
-------------------------------------
- Admin analytics: log in as admin or developer and open Admin (admin.html).
  The Analytics tab is the default and shows members, posts, likes, RSVPs,
  upcoming events, groups, a 14-day posting bar chart, engagement stats
  (average likes/RSVPs, posts per active member, report rate, moderation
  queue), members by role, top posts by likes, most active members, RSVPs by
  event, and group sizes. Counts are computed from the loaded Supabase data.
- System access panel: shown at the top of the control room to admins and the
  developer. It shows the term length, days left, expiry date, and last update.
  A new install starts with access_expires_at = now() + 3 months when
  schema.sql is first run.
- Developer controls: only the developer account sees the amount input, the
  Days / Months unit selector, and the "Reactivate system" / "Restart access
  term" button. Days accepts 1-365; Months accepts 1-60. Pressing the button
  sets access_expires_at = now() + that many days or months through the
  developer-only RPC set_access_term(p_amount, p_unit). The chosen amount and
  unit are saved on the station row and shown as "Term length". A developer also
  gets a Developer tab in the control room with setup notes and their
  promotion SQL.
- When the term ends: non-developer visitors see a "Station paused" page (no
  remaining days are shown to guests or members). The radio player will not
  start and writes are rejected by Supabase RLS. A signed-in admin sees "0
  days" and the expiry date on the paused page and must sign out so the
  developer can log in. The developer is not locked out: they see the normal
  site under a red "System paused" banner with an "Open Developer panel"
  button that jumps to the system access panel, where pressing Reactivate
  unlocks the site for everyone. If the expiry passes while a page is open, it
  re-renders to the paused state within a second.
- Remaining days: the header shows a "Nd left" pill and the control room
  shows a Days left card only for admin and developer accounts. Members and
  guests never receive that text in the page.
- To test expiry in Supabase: run this in the SQL Editor, then reload the site:

      update public.station set access_expires_at = now() - interval '1 minute'
      where id = 1;

  Non-developers are locked out. Log in as the developer and press Reactivate
  system in the control room to restore the term.
- Make sure you have run the UPDATED schema.sql: without the access_amount,
  access_unit, and access_expires_at columns (and the 2-argument
  set_access_term), the developer panel cannot save a term. Check with:
      select access_amount, access_unit, access_expires_at from public.station;
  If the save fails with "The station database needs the updated schema.sql",
  run the new schema.sql once in the SQL Editor; your current expiry date is
  kept.


PARTNERS PAGE
-------------
- The public page is partners.html (linked from the top navigation and the
  footer of every page). It shows the partners stored in the Supabase
  "partners" table, featured partners first. Each card shows the logo (or
  initials when there is no logo), partner type, description, and a link to
  their website. No partner content is hardcoded: the page starts empty until
  an admin adds partners.
- Admins and the developer manage partners in Admin > Partners
  (admin.html?tab=partners): add a partner (name, type, optional website,
  optional description, optional logo, featured toggle), edit any entry,
  and delete entries. Partner types are Community partner, Media partner,
  Venue partner, Sponsor, and Program partner.
- Partner logos must be PNG, JPG, WebP, or GIF and 1 MB or smaller. They are
  uploaded to the public "partners" storage bucket; only admins and the
  developer can upload there.
- If the admin tab says "The partners table is not ready", run the updated
  schema.sql once in the Supabase SQL Editor. It adds the partners table and
  the partners storage bucket without touching existing data. Until then the
  rest of the site keeps working and the public partners page shows its
  empty state.


GROUP DISCUSSIONS
-----------------
- Every group has its own discussion room. Open it from a group's
  "Discussion" button on the home page, or from the group name in the
  Community page sidebar; the address is community.html?group=<group id>.
- Anyone, even guests, can read a group's posts and see its member list.
  Posting requires an account and membership in that group: logged-in
  non-members see a "Join group" card, and once they join, the composer
  appears (up to 500 characters per message). Leaving the group removes the
  composer but keeps your older posts.
- Members can delete their own group posts. Admins and the developer can
  delete any group post. Posts cannot be edited (there is no update policy),
  and group posts have no likes or reports.
- Server-side rules in schema.sql enforce the same limits as the community
  feed: only joined members can post (author must match the signed-in
  account), a trigger trims whitespace and requires at least 1 character,
  limits each member to 5 group posts per minute, applies the blocked-word
  spam filter and the new-member link rule (members need 3 combined community
  and group posts before links are allowed), and pauses writes while the
  access term is expired. Admins, DJs, and the developer skip the spam and
  link filters; they still need to join a group to post in it. The developer
  is not locked out when the term expires.
- Deleting a group (from the SQL Editor) also deletes its posts and
  memberships.
- If the Admin notice says group discussions are not ready, or the room says
  "Group discussions are almost ready", run the updated schema.sql once in
  the Supabase SQL Editor. It adds the group_posts table and its rules
  without touching existing data. Until then the rest of the site keeps
  working and the group room shows a friendly notice instead of the feed.
  Check with:
      select count(*) from public.group_posts;


HOW IT WORKS / TROUBLESHOOTING
------------------------------
- "The station database is not set up yet" page: run schema.sql (Step 1), then
  refresh. The setup page also has an "Open SQL Editor" button and a
  "Download schema.sql" button.
- "Email or password is incorrect": check the account exists; the account must
  be created through the site's Join form (not only in Supabase).
- "Email confirmation is still turned on in Supabase" or "Your account was
  created, but email confirmation is still turned on in Supabase": the site
  has no confirmation step. Turn OFF "Confirm email" in Supabase Dashboard >
  Authentication > Sign In / Providers > Email and Save, then log in or sign
  up again. For an account that was already created but not confirmed, log in
  after turning it off.
- "Could not reach the server": check your internet connection and that the
  Supabase project is not paused.
- Group discussions show a "not ready" notice, or posting says the feature
  needs the updated schema.sql: run the updated schema.sql once in the SQL
  Editor (it adds the group_posts table). Your existing data is kept.
- Forgot password: "Forgot password?" emails a recovery link (redirecting to
  index.html). Opening it shows a "Choose a new password" modal.
- The publishable key is safe to expose. The service_role key bypasses all
  security rules and must never be placed in front-end code.
- For extra bot protection on sign-up, enable Supabase's CAPTCHA protection in
  Authentication settings. The site's quick math question is only a light check.
- Photos are resized in the browser before upload (avatars max 320px, covers
  max 1200px) to keep the storage buckets small and pages fast.

FILES
-----
  index.html, schedule.html, community.html, events.html, partners.html,
  about.html, profile.html, admin.html
                            - page shells (shared header, footer, player bar)
  styles.css                - the complete design system, dark/light themes,
                              animations, and responsive layout
  app.js                    - all app logic: routing, rendering,
                              Supabase auth/profiles/posts/events/admin actions
  schema.sql                - run once in Supabase SQL Editor (safe to re-run)
  README.txt                - this guide
